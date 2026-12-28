import { once } from "node:events";
import { localMongo } from "../scripts/local-mongo.js";
import { connectDatabase } from "../server/database.js";
import { createApp } from "../server/app.js";

// Each suite receives a real mongod with a disposable data directory.
export async function fixture() {
  const mongo = await localMongo();
  const { db, client } = await connectDatabase(
    mongo.getUri(),
    "fieldwork_test",
  );
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  return {
    db,
    base,
    send(path, method = "GET", data) {
      return fetch(base + "/api" + path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    },
    async close() {
      await new Promise((resolve) => server.close(resolve));
      await client.close();
      await mongo.stop();
    },
  };
}
