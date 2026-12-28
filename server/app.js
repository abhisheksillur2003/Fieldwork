import express from "express";
import { ObjectId } from "mongodb";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { insertOrder } from "./database.js";
import { RequestError, validateOrder } from "./validation.js";

export function createApp(db) {
  const app = express();
  const orders = db.collection("orders");
  app.disable("x-powered-by");
  app.use("/api", express.json({ limit: "16kb" }), (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/orders", async (_req, res) => {
    res.json(await orders.find().sort({ number: -1 }).toArray());
  });
  app.post("/api/orders", async (req, res) => {
    const order = await insertOrder(db, validateOrder(req.body));
    res.status(201).json(order);
  });
  app.put("/api/orders/:id", async (req, res) => {
    if (!ObjectId.isValid(req.params.id))
      throw new RequestError(400, "Invalid work order ID.");
    const order = validateOrder(req.body, true);
    const _id = new ObjectId(req.params.id);
    const updated = await orders.findOneAndUpdate(
      { _id, version: req.body.version },
      { $set: { ...order, updatedAt: new Date() }, $inc: { version: 1 } },
      { returnDocument: "after" },
    );
    if (updated) return res.json(updated);
    if (await orders.findOne({ _id }, { projection: { _id: 1 } })) {
      throw new RequestError(
        409,
        "Someone updated this order. Close and reopen it to see the latest changes.",
      );
    }
    throw new RequestError(404, "This work order could not be found.");
  });
  app.use("/api", (_req, _res, next) =>
    next(new RequestError(404, "API endpoint not found.")),
  );
  const dist = resolve("dist");
  if (existsSync(resolve(dist, "index.html"))) {
    app.use(express.static(dist));
    app.get("/", (_req, res) => res.sendFile(resolve(dist, "index.html")));
  }
  app.use((error, _req, res, _next) => {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    const message =
      error instanceof RequestError
        ? error.message
        : status === 400
          ? "The request contains invalid JSON."
          : status === 413
            ? "The request is too large."
            : "Unable to complete the request. Please try again.";
    res.status(status).json({ message, fields: error.fields });
  });
  return app;
}
