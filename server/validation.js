import {
  statuses,
  priorities,
  categories,
  locations,
  team,
} from "../shared/workspace.js";

export class RequestError extends Error {
  constructor(status, message, fields) {
    super(message);
    Object.assign(this, { status, fields });
  }
}

export function validateOrder(body, editing = false) {
  if (!body || Array.isArray(body) || typeof body !== "object") {
    throw new RequestError(400, "Please send a work order as a JSON object.");
  }
  const fields = {};
  const order = {};
  for (const [key, min, max] of [
    ["title", 3, 100],
    ["description", 0, 1500],
  ]) {
    const value = body[key] ?? (key === "description" ? "" : null);
    if (
      typeof value !== "string" ||
      value.trim().length < min ||
      value.trim().length > max
    ) {
      fields[key] =
        key === "title"
          ? "Use a title between 3 and 100 characters."
          : "Use up to 1,500 characters.";
    } else {
      order[key] = value.trim();
    }
  }
  const options = {
    status: statuses,
    priority: priorities,
    category: categories,
    location: locations,
    owner: ["", ...team.map((member) => member.name)],
  };
  for (const [key, allowed] of Object.entries(options)) {
    if (!allowed.includes(body[key]))
      fields[key] = "Choose a valid " + key + ".";
    else order[key] = body[key];
  }
  if (editing && (!Number.isInteger(body.version) || body.version < 1))
    fields.version = "Reload this order before saving.";
  if (Object.keys(fields).length)
    throw new RequestError(422, "Check the highlighted fields.", fields);
  return order;
}
