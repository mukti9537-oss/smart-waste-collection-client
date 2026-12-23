import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { admin, jwt } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import { mongoClient, mongoDb } from "@/lib/db";

const appUrl = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const jwtIssuer = process.env.BETTER_AUTH_JWT_ISSUER || appUrl;
const jwtAudience = process.env.BETTER_AUTH_JWT_AUDIENCE || appUrl;
const useMongoTransactions = process.env.MONGO_USE_TRANSACTIONS !== "false";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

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

export const auth = betterAuth({
  appName: "Smart Waste Collection & Recycling Platform",
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appUrl],
  database: useMongoTransactions
    ? mongodbAdapter(mongoDb, { client: mongoClient })
    : mongodbAdapter(mongoDb),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: false,
      },
    },
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  plugins: [
    admin({
      ac,
      roles: {
        ADMIN,
        OPERATOR,
        CUSTOMER,
      },
      defaultRole: "CUSTOMER",
      adminRoles: ["ADMIN"],
    }),
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "CUSTOMER",
        }),
      },
    }),
    nextCookies(),
  ],
});