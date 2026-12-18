export function resolveClerkPublishableKey(): string {
  const candidates = [
    process.env["VITE_CLERK_PUBLISHABLE_KEY"]?.trim(),
    process.env["CLERK_PUBLISHABLE_KEY"]?.trim(),
    process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"]?.trim(),
  ];
  for (const val of candidates) {
    if (val && (val.startsWith("pk_test_") || val.startsWith("pk_live_"))) {
      return val;
    }
  }
  return "";
}

export function resolveClerkSecretKey(): string {
  const val = process.env["CLERK_SECRET_KEY"]?.trim() || "";
  if (val.startsWith("sk_test_") || val.startsWith("sk_live_")) {
    return val;
  }
  return "";
}

export function diagnoseClerkEnv(): {
  publishableKeySet: boolean;
  publishableKeyValid: boolean;
  secretKeySet: boolean;
  secretKeyValid: boolean;
  envMismatch: boolean;
} {
  const rawPub =
    process.env["VITE_CLERK_PUBLISHABLE_KEY"]?.trim() ||
    process.env["CLERK_PUBLISHABLE_KEY"]?.trim() ||
    process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"]?.trim() ||
    "";
  const rawSec = process.env["CLERK_SECRET_KEY"]?.trim() || "";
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
    envMismatch,
  };
}
