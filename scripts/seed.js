import { connectDatabase } from "../server/database.js";
import { seedSamples } from "../server/samples.js";

const { db, client } = await connectDatabase(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  process.env.MONGODB_DB || "fieldwork",
);
try {
  await seedSamples(db);
} finally {
  await client.close();
}
