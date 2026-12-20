import "./lib/error-capture";

import { resolveClerkProxyUrl, resolveClerkSecretKey } from "./lib/clerk-env.server";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

async function handleClerkProxyRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/__clerk" && !url.pathname.startsWith("/__clerk/")) {
    return null;
  }

  const secretKey = resolveClerkSecretKey();
  if (!secretKey) {
    return Response.json(
      { error: "CLERK_SECRET_KEY is not configured for Clerk Frontend API proxy." },
      { status: 503 },
    );
  }

  const upstreamPath = url.pathname.replace(/^\/__clerk/, "") || "/";
  const upstreamUrl = `https://frontend-api.clerk.dev${upstreamPath}${url.search}`;
  const proxyUrl = resolveClerkProxyUrl() || `${url.origin}/__clerk`;

  const reqHeaders = new Headers();
  for (const [key, value] of request.headers.entries()) {
    const lower = key.toLowerCase();
    if (
      lower === "host" ||
      lower === "connection" ||
      lower === "content-length" ||
      lower === "accept-encoding"
    ) {
      continue;
    }
    reqHeaders.set(key, value);
  }
  reqHeaders.set("Clerk-Proxy-Url", proxyUrl);
  reqHeaders.set("Clerk-Secret-Key", secretKey);
  if (!reqHeaders.has("x-forwarded-for")) {
    reqHeaders.set("X-Forwarded-For", request.headers.get("x-real-ip") || "127.0.0.1");
  }

  const method = request.method.toUpperCase();
  const isNpmAsset = upstreamPath.startsWith("/npm/") && (method === "GET" || method === "HEAD");
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  if (isNpmAsset) {
    reqHeaders.delete("cookie");
  }

  const upstream = await fetch(upstreamUrl, {
    method,
    headers: reqHeaders,
    redirect: isNpmAsset ? "follow" : "manual",
    ...(body !== undefined ? { body } : {}),
  });

  const resHeaders = new Headers();
  for (const [key, value] of upstream.headers.entries()) {
    const lower = key.toLowerCase();
    if (
      lower === "content-encoding" ||
      lower === "content-length" ||
      lower === "transfer-encoding" ||
      lower === "set-cookie" ||
      (isNpmAsset &&
        (lower === "cache-control" || lower === "pragma" || lower === "expires" || lower === "age"))
    ) {
      continue;
    }
    resHeaders.append(key, value);
  }

  if (isNpmAsset && upstream.ok) {
    resHeaders.set(
      "cache-control",
      "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    );
  } else {
    const setCookies =
      typeof upstream.headers.getSetCookie === "function" ? upstream.headers.getSetCookie() : [];
    for (const cookie of setCookies) {
      resHeaders.append("set-cookie", cookie);
    }
    if (setCookies.length === 0) {
      const single = upstream.headers.get("set-cookie");
      if (single) resHeaders.append("set-cookie", single);
    }
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: resHeaders,
  });
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const proxied = await handleClerkProxyRequest(request);
      if (proxied) return proxied;

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
