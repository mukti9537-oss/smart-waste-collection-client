import dns from "dns";
import { MongoClient } from "mongodb";

// Custom DNS is only needed on the local network.
// On Vercel (production) it breaks MongoDB Atlas SRV lookup.
if (process.env.NODE_ENV !== "production") {
  const dnsServers = ["8.8.4.4", "8.8.8.8"];
  dns.setServers(dnsServers);
  dns.promises.setServers(dnsServers);
}

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("Missing required environment variable: MONGO_URI");
}

declare global {
  var _mongoClient: MongoClient | undefined;
}

// Cache the client in every environment so serverless
// invocations reuse one connection instead of creating new ones.
export const mongoClient = global._mongoClient ?? new MongoClient(mongoUri);
global._mongoClient = mongoClient;

export const mongoDb = mongoClient.db();