
import dns from "node:dns";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

let db;

export const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await client.connect();

    console.log("MongoDB Client Connected!");

    db = client.db("travel_agency");

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export const getDB = () => db;

export const closeDB = async () => {
  await client.close();
};
