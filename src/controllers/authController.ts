import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/connection";
import { users } from "../db/schema";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { createOTP, verifyOTP, incrementOTPAttempts } from "../utils/otp";

export const register = async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      companyName = "",
      managerName = "",
      phone = "",
      businessCategory = "",
      fullAddress = "",
      country = "",
      operatingHours = {},
    } = req.body;

    // Check fields presence
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "firstName, lastName, email, and password are required",
      });
    }

    // Check if user exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        error: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const [user] = await db
      .insert(users)
      .values({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        companyName,
        managerName,
        phone,
        businessCategory,
        fullAddress,
        country,
        operatingHours,
      })
      .returning();

    // Generate OTP
    const otp = await createOTP(email, user.id);

    // Generate JWT
    const token = generateToken({ id: user.id, email: user.email });

    const { password: _, ...safeUser } = user;

    res.status(201).json({
      success: true,
      data: {
        user: safeUser,
        token,
        message: "OTP sent to email",
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Required fields check
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    // Find user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken({ id: user.id, email: user.email });

    const { password: _, ...safeUser } = user;

    res.json({
      success: true,
      data: {
        user: safeUser,
        token,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        error: "Email and OTP are required",
      });
    }

    const isValid = await verifyOTP(email, otp);

    if (!isValid) {
      await incrementOTPAttempts(email, otp);
      return res.status(400).json({
        success: false,
        error: "Invalid or expired OTP",
      });
    }

    res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
