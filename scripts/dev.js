import { createServer } from "vite";
import { localMongo } from "./local-mongo.js";
import { connectDatabase } from "../server/database.js";
import { seedSamples } from "../server/samples.js";
import { serve } from "../server/index.js";

const dashboard = "http://127.0.0.1:5173";
async function dashboardIsRunning() {
  try {
    const response = await fetch(dashboard, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(1500),
    });
    return response.ok && response.headers.get("X-Fieldwork-Server") === "development";
  } catch {
    return false;
  }
}

if (await dashboardIsRunning()) {
  console.log("Fieldwork is already running. Open " + dashboard);
  process.exit(0);
}

const cleanup = [];
async function stop() {
  for (const close of cleanup.splice(0).reverse()) await close();
}
try {
  const mongo = process.env.MONGODB_URI ? null : await localMongo(true);
  if (mongo) cleanup.push(() => mongo.stop({ doCleanup: false }));
  const uri = process.env.MONGODB_URI || mongo.getUri();
  const name = process.env.MONGODB_DB || "fieldwork";
  if (mongo) {
    const { db, client } = await connectDatabase(uri, name);
    try {
      await seedSamples(db);
    } finally {
      await client.close();
    }
  }
  cleanup.push(await serve(uri, name, Number(process.env.PORT || 3001)));
  const vite = await createServer();
  cleanup.push(() => vite.close());
  await vite.listen();
  vite.printUrls();
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, stop);
} catch (error) {
  await stop();
  console.error(error.message);
  process.exitCode = 1;
}
