import { serve } from "./index.js";

const close = await serve(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  process.env.MONGODB_DB || "fieldwork",
  Number(process.env.PORT || 3001),
);
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, close);
