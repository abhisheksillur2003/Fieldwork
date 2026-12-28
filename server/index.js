import { connectDatabase } from "./database.js";
import { createApp } from "./app.js";

export async function serve(uri, name, port) {
  const { client, db } = await connectDatabase(uri, name);
  const server = createApp(db).listen(port, "127.0.0.1");
  try {
    await new Promise((resolve, reject) =>
      server.once("listening", resolve).once("error", reject),
    );
  } catch (error) {
    await client.close();
    throw error;
  }
  console.log(
    "Fieldwork API listening on http://127.0.0.1:" + server.address().port,
  );
  return async () => {
    await new Promise((resolve) => server.close(resolve));
    await client.close();
  };
}
