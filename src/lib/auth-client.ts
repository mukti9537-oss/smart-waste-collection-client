import { createAuthClient } from "better-auth/react";
import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL: appUrl,
  plugins: [adminClient(), jwtClient(), inferAdditionalFields<typeof auth>()],
});

export type AuthClient = typeof authClient;
