import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { seedSamples } from "../server/samples.js";

let app;
before(async () => {
  app = await fixture();
});
after(async () => {
  await app?.close();
});
const draft = {
  title: "Check the projector",
  description: "",
  location: "Meeting rooms",
  owner: "",
  status: "Open",
  priority: "Medium",
  category: "Technology",
};

test("seeding twice preserves eight samples and subsequent user edits", async () => {
  await seedSamples(app.db);
  await app.db
    .collection("orders")
    .updateOne({ number: 1 }, { $set: { title: "Custom title" } });
  await seedSamples(app.db);
  assert.equal(await app.db.collection("orders").countDocuments(), 8);
  assert.equal(
    (await app.db.collection("orders").findOne({ number: 1 })).title,
    "Custom title",
  );
});

test("create, assign, resolve, and read back the order", async () => {
  const response = await app.send("/orders", "POST", {
    ...draft,
    title: "  Check the projector  ",
  });
  assert.equal(response.status, 201);
  let order = await response.json();
  assert.equal(order.title, draft.title);
  assert.equal(order.number, 9);
  for (const status of ["In progress", "Resolved"]) {
    const update = await app.send("/orders/" + order._id, "PUT", {
      ...order,
      status,
      owner: "Jamie Chen",
    });
    assert.equal(update.status, 200);
    order = await update.json();
  }
  const list = await (await app.send("/orders")).json();
  assert.deepEqual(list[0], order);
  assert.equal(order.version, 3);
  assert.equal(order.status, "Resolved");
  assert.equal(order.owner, "Jamie Chen");
});

test("reject invalid fields, JSON, IDs, missing records, and oversized input", async () => {
  const invalid = {
    title: "   ",
    description: "x".repeat(1501),
    location: {},
    owner: "Unknown",
    status: "Lost",
    priority: null,
    category: [],
  };
  const response = await app.send("/orders", "POST", invalid);
  assert.equal(response.status, 422);
  assert.deepEqual(
    Object.keys((await response.json()).fields).sort(),
    Object.keys(invalid).sort(),
  );
  assert.equal((await app.send("/orders/bad", "PUT", draft)).status, 400);
  assert.equal(
    (
      await app.send("/orders/000000000000000000000000", "PUT", {
        ...draft,
        version: 1,
      })
    ).status,
    404,
  );
  assert.equal(
    (
      await app.send("/orders", "POST", {
        ...draft,
        description: "z".repeat(20000),
      })
    ).status,
    413,
  );
  const malformed = await fetch(app.base + "/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  assert.equal(malformed.status, 400);
});

test("concurrent creates get unique numbers and stale updates return a conflict", async () => {
  const responses = await Promise.all(
    Array.from({ length: 6 }, () => app.send("/orders", "POST", draft)),
  );
  const orders = await Promise.all(responses.map((r) => r.json()));
  assert.equal(new Set(orders.map((o) => o.number)).size, 6);
  const original = orders[0];
  const updates = await Promise.all(
    ["High", "Low"].map((priority) =>
      app.send("/orders/" + original._id, "PUT", { ...original, priority }),
    ),
  );
  assert.deepEqual(updates.map((r) => r.status).sort(), [200, 409]);
  const winner = await updates.find((r) => r.status === 200).json();
  const current = (await (await app.send("/orders")).json()).find(
    (o) => o._id === original._id,
  );
  assert.equal(current.priority, winner.priority);
  assert.equal(current.version, 2);
});
