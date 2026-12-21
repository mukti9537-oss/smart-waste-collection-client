import dns from "dns";
import { MongoClient } from "mongodb";

const dnsServers = ["8.8.4.4", "8.8.8.8"];
dns.setServers(dnsServers);
dns.promises.setServers(dnsServers);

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