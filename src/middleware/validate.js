import ApiError from "../utils/ApiError.js";

export default (schema) => (req, _res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) {
    const details = r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    return next(new ApiError(400, "Validation failed", details));
  }
  req.body = r.data;
  next();
};
