import { createAuthClient } from "better-auth/react";
import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import type { auth } from "@/lib/auth";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const ac = createAccessControl(defaultStatements);

const ADMIN = ac.newRole({
  ...adminAc.statements,
});
const OPERATOR = ac.newRole({
  ...userAc.statements,
});
const CUSTOMER = ac.newRole({
  ...userAc.statements,
});

export const authClient = createAuthClient({
  baseURL: appUrl,
  plugins: [
    adminClient({
      ac,
      roles: {
        ADMIN,
        OPERATOR,
        CUSTOMER,
      },
    }),
    jwtClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});

export type AuthClient = typeof authClient;