import { clerkMiddleware } from "@clerk/tanstack-react-start/server";
import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";
import {
  resolveClerkProxyUrl,
  resolveClerkPublishableKey,
  resolveClerkSecretKey,
} from "./lib/clerk-env.server";
import { renderErrorPage } from "./lib/error-page";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

const rawClerkMiddleware = clerkMiddleware(() => {
  const proxyUrl = resolveClerkProxyUrl();
  return {
    publishableKey: resolveClerkPublishableKey(),
    secretKey: resolveClerkSecretKey(),
    signInUrl: "/login",
    signUpUrl: "/login",
    ...(proxyUrl ? { proxyUrl } : {}),
  };
});

const safeClerkMiddleware = createMiddleware().server(async (ctx) => {
  if (!resolveClerkPublishableKey() || !resolveClerkSecretKey()) {
    return ctx.next();
  }
  const serverHandler = (
    rawClerkMiddleware as unknown as {
      options?: { server?: (arg: typeof ctx) => Promise<Awaited<ReturnType<typeof ctx.next>>> };
    }
  ).options?.server;
  if (!serverHandler) {
    return ctx.next();
  }
  try {
    return await serverHandler(ctx);
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    console.error("[CLERK MIDDLEWARE ERROR]", error);
    return ctx.next();
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware, safeClerkMiddleware],
}));
