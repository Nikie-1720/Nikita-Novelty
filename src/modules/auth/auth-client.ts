import { createAuthClient } from "better-auth/react";

const clientBaseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL ?? "");

export const authClient = createAuthClient({
  baseURL: clientBaseURL,
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
