import "dotenv/config";
import { MongoClient, MongoClientOptions } from "mongodb";

const uri = process.env.DB_URI || process.env.MONGO_URI || process.env.MONGODB_URI;
const username = process.env.DB_USER || process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;

if (!uri) {
  throw new Error("DB_URI, MONGO_URI, or MONGODB_URI is not defined");
}

const options: MongoClientOptions = {};

if (username && password) {
  options.auth = {
    username,
    password,
  };
}

export const client = new MongoClient(uri, options);

export const connectMongoDB = async () => {
  await client.connect();

  return client;
};
