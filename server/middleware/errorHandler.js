export function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === "ValidationError")
    return res
      .status(400)
      .json({ message: "Invalid data", details: err.message });
  if (err.code === "LIMIT_FILE_SIZE")
    return res.status(413).json({ message: "File exceeds the 10 MB limit." });
  if (err.name === "MulterError")
    return res.status(400).json({ message: err.message });
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal server error" });
}
