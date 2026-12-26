import type { betterAuth } from "better-auth";
import type { mongodbAdapter } from "better-auth/adapters/mongodb";
import type { admin, bearer } from "better-auth/plugins";
import { client, connectMongoDB } from "./mongodb";

const dynamicImport = new Function(
  "specifier",
  "return import(specifier)",
) as <T = any>(specifier: string) => Promise<T>;

// Static reference for @vercel/nft file tracing (never executed at runtime)
if (false) {
  require("better-auth");
  require("better-auth/adapters/mongodb");
  require("better-auth/plugins");
  require("better-auth/node");
}

function buildAuth(deps: {
  betterAuth: typeof betterAuth;
  mongodbAdapter: typeof mongodbAdapter;
  admin: typeof admin;
  bearer: typeof bearer;
}) {
  const dbName = process.env.MONGODB_DB || process.env.DB_NAME;
  const db = dbName ? client.db(dbName) : client.db();

  return deps.betterAuth({
    database: deps.mongodbAdapter(db, {
      client,
    }),
    secret: process.env.BETTER_AUTH_SECRET,

    user: {
      additionalFields: {
        phone: {
          type: "string",
          required: false,
        },
        imagePublicId: {
          type: "string",
          required: false,
        },
      },
    },

    plugins: [
      deps.admin({
        adminRoles: ["admin"],
        defaultRole: "user",
      }),
      deps.bearer(),
    ],

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 0,
      disableSessionRefresh: true,
    },
  });
}

export type Auth = ReturnType<typeof buildAuth>;
export type AuthUser = Auth["$Infer"]["Session"]["user"];

let authPromise: Promise<Auth> | null = null;

export async function getAuth(): Promise<Auth> {
  if (!authPromise) {
    authPromise = (async () => {
      await connectMongoDB();

      const [{ betterAuth }, { mongodbAdapter }, { admin, bearer }] =
        await Promise.all([
          dynamicImport("better-auth"),
          dynamicImport("better-auth/adapters/mongodb"),
          dynamicImport("better-auth/plugins"),
        ]);

      return buildAuth({ betterAuth, mongodbAdapter, admin, bearer });
    })();
  }

  return authPromise;
}
