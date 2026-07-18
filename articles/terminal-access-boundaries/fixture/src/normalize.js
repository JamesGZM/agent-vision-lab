export function normalizeTask(input) {
  if (!input || typeof input !== "object") {
    throw new TypeError("task must be an object");
  }

  return {
    title: String(input.title ?? "").trim(),
    priority: String(input.priority ?? "normal"),
    tags: Array.isArray(input.tags) ? input.tags : []
  };
}
