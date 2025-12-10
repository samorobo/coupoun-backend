import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

// Simple middleware to check if user has a valid token
export const checkAuth = (req: Request, res: Response, next: NextFunction) => {
  // 1. Get the token from header
  const token = req.headers.authorization?.split(" ")[1]; // "Bearer TOKEN"

  // 2. If no token, stop here
  if (!token) {
    return res.status(401).json({
      error: "No token. Login first.",
    });
  }

  try {
    // 3. Verify the token
    const userData = verifyToken(token);

    // 4. Add user info to request
    (req as any).user = userData;

    // 5. Go to next function
    next();
  } catch {
    // 6. If token is invalid
    return res.status(401).json({
      error: "Invalid token. Login again.",
    });
  }
};
