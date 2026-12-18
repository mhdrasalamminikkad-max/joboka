export function resolveClerkPublishableKey(): string {
  return (
    process.env["VITE_CLERK_PUBLISHABLE_KEY"]?.trim() ||
    process.env["CLERK_PUBLISHABLE_KEY"]?.trim() ||
    process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"]?.trim() ||
    ""
  );
}

export function resolveClerkSecretKey(): string {
  return process.env["CLERK_SECRET_KEY"]?.trim() || "";
}
