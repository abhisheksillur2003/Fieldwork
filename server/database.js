import { MongoClient } from "mongodb";

export async function connectDatabase(uri, name) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(name);
    await db.collection("orders").createIndex({ number: 1 }, { unique: true });
    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}

export async function insertOrder(db, data) {
  const sequence = await db
    .collection("counters")
    .findOneAndUpdate(
      { _id: "orders" },
      { $inc: { value: 1 } },
      { upsert: true, returnDocument: "after" },
    );
  const now = new Date();
  const order = {
    ...data,
    number: sequence.value,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
  const { insertedId } = await db.collection("orders").insertOne(order);
  return { ...order, _id: insertedId };
}
