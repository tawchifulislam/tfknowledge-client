import { createAuthClient } from 'better-auth/react';

// Proxy mode (see lib/api.js): with no baseURL the client talks to this
// website's own /api/auth, which Next.js forwards to the server.
const PROXY = process.env.NEXT_PUBLIC_API_PROXY === '1';

export const authClient = createAuthClient(
  PROXY ? {} : { baseURL: process.env.NEXT_PUBLIC_SERVER_URL },
);

export const { signIn, signOut, useSession } = authClient;
