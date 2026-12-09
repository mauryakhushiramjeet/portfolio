import ApiError from "../utils/ApiError.js";

export const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } });
  }
  if (err.name === "MulterError") {
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    return res.status(tooBig ? 413 : 400).json({ error: { message: tooBig ? "Image must be 2MB or smaller" : err.message } });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: { message: "Invalid JSON" } });
  if (err.code === "P2025") return res.status(404).json({ error: { message: "Not found" } });
  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } });
};
