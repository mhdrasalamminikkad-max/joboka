function cleanEnv(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/^['"]|['"]$/g, "");
}

export function resolveClerkPublishableKey(): string {
  const candidates = [
    cleanEnv(process.env["VITE_CLERK_PUBLISHABLE_KEY"]),
    cleanEnv(process.env["CLERK_PUBLISHABLE_KEY"]),
    cleanEnv(process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"]),
  ];
  for (const val of candidates) {
    if (val && (val.startsWith("pk_test_") || val.startsWith("pk_live_"))) {
      return val;
    }
  }
  return "";
}

export function resolveClerkSecretKey(): string {
  const val = cleanEnv(process.env["CLERK_SECRET_KEY"]);
  if (val.startsWith("sk_test_") || val.startsWith("sk_live_")) {
    return val;
  }
  return "";
}

export function resolveClerkProxyUrl(): string {
  return (
    cleanEnv(process.env["VITE_CLERK_PROXY_URL"]) ||
    cleanEnv(process.env["CLERK_PROXY_URL"]) ||
    cleanEnv(process.env["NEXT_PUBLIC_CLERK_PROXY_URL"]) ||
    ""
  );
}

export function diagnoseClerkEnv(): {
  publishableKeySet: boolean;
  publishableKeyValid: boolean;
  secretKeySet: boolean;
  secretKeyValid: boolean;
  proxyUrlSet: boolean;
  envMismatch: boolean;
} {
  const rawPub =
    cleanEnv(process.env["VITE_CLERK_PUBLISHABLE_KEY"]) ||
    cleanEnv(process.env["CLERK_PUBLISHABLE_KEY"]) ||
    cleanEnv(process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"]);
  const rawSec = cleanEnv(process.env["CLERK_SECRET_KEY"]);
  const pubValid = rawPub.startsWith("pk_test_") || rawPub.startsWith("pk_live_");
  const secValid = rawSec.startsWith("sk_test_") || rawSec.startsWith("sk_live_");
  const envMismatch =
    pubValid &&
    secValid &&
    ((rawPub.startsWith("pk_live_") && rawSec.startsWith("sk_test_")) ||
      (rawPub.startsWith("pk_test_") && rawSec.startsWith("sk_live_")));

  return {
    publishableKeySet: Boolean(rawPub),
    publishableKeyValid: pubValid,
    secretKeySet: Boolean(rawSec),
    secretKeyValid: secValid,
    proxyUrlSet: Boolean(resolveClerkProxyUrl()),
    envMismatch,
  };
}
