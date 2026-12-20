import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin, bearer } from "better-auth/plugins";
import { client } from "./mongodb";

const dbName = process.env.MONGODB_DB || process.env.DB_NAME;
const db = dbName ? client.db(dbName) : client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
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
    admin({
      adminRoles: ["admin"],
      defaultRole: "user",
    }),
    bearer(),
  ],

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 0,
    disableSessionRefresh: true,
  },
});
