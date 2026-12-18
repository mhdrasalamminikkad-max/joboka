import { createContext, useContext } from "react";

export const ClerkConfiguredContext = createContext(false);

export function useClerkConfigured(): boolean {
  return useContext(ClerkConfiguredContext);
}
