import { ApiError } from "../lib/ApiError.js";
import { validateToken } from "../utils/generateToken.js";
const extractedToken = (req) => {
  return (
    req.cookies?.token ||
    req.header("Authorization")?.replace("Bearer ", "").trim()
  );
};

const verifyUserJWT = async (req, res, next) => {
  try {
    const token = extractedToken(req);
    // console.log("Extracted token:", token);
    if (!token) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    const decodeToken = validateToken(token);

    req.user = decodeToken;
    next();
  } catch (error) {
    console.log("User JWT verification error:", error?.message);
    throw new ApiError(401, error?.message || "Invalid user acccess token");
  }
};
const verifyTeamJWT = async (req, res, next) => {
  try {
    const token = extractedToken(req);
    // console.log("Extracted token:", token);
    if (!token) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    const decodeToken = validateToken(token);

    req.team = decodeToken;
    next();
  } catch (error) {
    console.log("Team JWT verification error:", error?.message);
    throw new ApiError(401, error?.message || "Invalid team acccess token");
  }
};

export { verifyUserJWT,verifyTeamJWT };
