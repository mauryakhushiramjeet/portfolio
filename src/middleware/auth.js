import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";

export default (req, _res, next) => {
  const h = req.headers.authorization || "";
  const [scheme, token] = h.split(" ");
  if (scheme !== "Bearer" || !token) return next(new ApiError(401, "Missing bearer token"));
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};
