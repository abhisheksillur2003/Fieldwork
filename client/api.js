export async function request(path, options) {
  let response;
  try {
    response = await fetch("/api" + path, options);
  } catch {
    throw new Error(
      "Could not reach the server. Check your connection and try again.",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const error = new Error(
      data?.message || "Unable to load workspace data. Please try again.",
    );
    throw Object.assign(error, {
      fields: data?.fields,
      status: response.status,
    });
  }
  return data;
}
