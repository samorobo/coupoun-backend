import express from "express";
import cors from "cors";
import helmet from "helmet";
import { PORT } from "./config/env";
import { register, login, verifyOtp } from "./controllers/authController";
// import { authLimiter, apiLimiter } from './middleware/rateLimit';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "./controllers/userController";
import { checkAuth } from "./middleware/auth";
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post("/api/register", register);
app.post("/api/login", login);
app.post("/api/verify-otp", verifyOtp);

app.get("/api/users", getUsers);
app.get("/api/users/:id", getUserById);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  }
);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
