import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { admin, jwt } from "better-auth/plugins";
import { mongoClient, mongoDb } from "@/lib/db";

const appUrl = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const jwtIssuer = process.env.BETTER_AUTH_JWT_ISSUER || appUrl;
const jwtAudience = process.env.BETTER_AUTH_JWT_AUDIENCE || appUrl;
const useMongoTransactions = process.env.MONGO_USE_TRANSACTIONS !== "false";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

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
    // Public sign-up is allowed for CUSTOMER self-registration only.
    // Role assignment is controlled by admin plugin/default role (not user input).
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
      // Platform roles: CUSTOMER | OPERATOR | ADMIN
      defaultRole: "CUSTOMER",
      adminRoles: ["ADMIN"],
    }),
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        // Include role in JWT claims so Express can enforce RBAC without a DB lookup.
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "CUSTOMER",
        }),
      },
    }),
    // Must be last so Better Auth can set cookies in Next.js server actions/routes.
    nextCookies(),
  ],
});