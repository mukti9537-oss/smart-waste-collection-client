import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("Missing required environment variable: MONGO_URI");
}

declare global {
  var _mongoClient: MongoClient | undefined;
}

export const mongoClient = global._mongoClient ?? new MongoClient(mongoUri);

if (process.env.NODE_ENV !== "production") {
  global._mongoClient = mongoClient;
}

export const mongoDb = mongoClient.db();

