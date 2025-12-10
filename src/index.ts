import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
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
import {
  createOffer,
  deleteOffer,
  getAllOffers,
  getOfferById,
  getOffersByUserId,
  updateOffer,
  updateOfferStatus,
} from "./controllers/offersController";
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
app.post("/api/users", register);
app.get("/api/users/:id", getUserById);

app.post("/api/offers", createOffer);
app.get("/api/offers", getAllOffers);
app.get("/api/offers/:id", getOfferById);
app.get("/api/offers/user/:userId", getOffersByUserId);
app.put("/api/offers/:id", updateOffer);
app.delete("/api/offers/:id", deleteOffer);
app.patch("/api/offers/:id/status", updateOfferStatus);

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

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});
