// controllers/offerController.ts
import { Request, Response } from "express";
import { eq, and, or, like, desc, asc, gte, lte, count } from "drizzle-orm";
import { db } from "../db/connection";
import { offers, users } from "../db/schema";

// Create a new offer
export const createOffer = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      title,
      couponCode,
      couponCategory,
      about,
      termsAndConditions,
      address,
      country,
      startDate,
      endDate,
      status = "submitted",
    } = req.body;

    // Validate required fields
    if (
      !userId ||
      !title ||
      !couponCode ||
      !couponCategory ||
      !about ||
      !termsAndConditions ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Check if coupon code already exists
    const [existingOffer] = await db
      .select()
      .from(offers)
      .where(eq(offers.couponCode, couponCode))
      .limit(1);

    if (existingOffer) {
      return res.status(400).json({
        success: false,
        error: "Coupon code already exists",
      });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      return res.status(400).json({
        success: false,
        error: "End date must be after start date",
      });
    }

    // Create offer
    const [newOffer] = await db
      .insert(offers)
      .values({
        userId,
        title,
        couponCode,
        couponCategory,
        about,
        termsAndConditions,
        address: address || null,
        country: country || null,
        startDate: start,
        endDate: end,
        status,
        isActive: true,
      })
      .returning();

    res.status(201).json({
      success: true,
      message: "Offer created successfully",
      data: newOffer,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Get all offers
export const getAllOffers = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      status,
      category,
      country,
      activeOnly = "true",
      page = "1",
      limit = "10",
      search,
    } = req.query;

    // Build where conditions
    const conditions = [];

    if (userId) {
      conditions.push(eq(offers.userId, parseInt(userId as string)));
    }

    if (status) {
      conditions.push(eq(offers.status, status as string));
    }

    if (category) {
      conditions.push(eq(offers.couponCategory, category as string));
    }

    if (country) {
      conditions.push(eq(offers.country, country as string));
    }

    if (activeOnly === "true") {
      conditions.push(eq(offers.isActive, true));
    }

    if (search) {
      conditions.push(
        or(
          like(offers.title, `%${search}%`),
          like(offers.couponCode, `%${search}%`),
          like(offers.about, `%${search}%`)
        )
      );
    }

    // Only show offers that haven't expired
    conditions.push(gte(offers.endDate, new Date()));

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Get total count
    const [countResult] = await db
      .select({ count: count() })
      .from(offers)
      .where(and(...conditions));

    // Get offers with user details
    const allOffers = await db
      .select({
        id: offers.id,
        title: offers.title,
        couponCode: offers.couponCode,
        couponCategory: offers.couponCategory,
        about: offers.about,
        termsAndConditions: offers.termsAndConditions,
        address: offers.address,
        country: offers.country,
        startDate: offers.startDate,
        endDate: offers.endDate,
        status: offers.status,
        isActive: offers.isActive,
        createdAt: offers.createdAt,
        updatedAt: offers.updatedAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          companyName: users.companyName,
          logo: users.logo,
        },
      })
      .from(offers)
      .leftJoin(users, eq(offers.userId, users.id))
      .where(and(...conditions))
      .orderBy(desc(offers.createdAt))
      .limit(limitNum)
      .offset(offset);

    res.status(200).json({
      success: true,
      data: allOffers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: Number(countResult.count),
        totalPages: Math.ceil(Number(countResult.count) / limitNum),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Get single offer by ID
export const getOfferById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [offer] = await db
      .select({
        id: offers.id,
        title: offers.title,
        couponCode: offers.couponCode,
        couponCategory: offers.couponCategory,
        about: offers.about,
        termsAndConditions: offers.termsAndConditions,
        address: offers.address,
        country: offers.country,
        startDate: offers.startDate,
        endDate: offers.endDate,
        status: offers.status,
        isActive: offers.isActive,
        createdAt: offers.createdAt,
        updatedAt: offers.updatedAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          companyName: users.companyName,
          managerName: users.managerName,
          phone: users.phone,
          businessCategory: users.businessCategory,
          logo: users.logo,
          coverImage: users.coverImage,
          fullAddress: users.fullAddress,
          country: users.country,
        },
      })
      .from(offers)
      .leftJoin(users, eq(offers.userId, users.id))
      .where(eq(offers.id, parseInt(id)))
      .limit(1);

    if (!offer) {
      return res.status(404).json({
        success: false,
        error: "Offer not found",
      });
    }

    res.status(200).json({
      success: true,
      data: offer,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Get offers by user ID
export const getOffersByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { status, activeOnly = "true" } = req.query;

    const conditions = [eq(offers.userId, parseInt(userId))];

    if (status) {
      conditions.push(eq(offers.status, status as string));
    }

    if (activeOnly === "true") {
      conditions.push(eq(offers.isActive, true));
    }

    const userOffers = await db
      .select()
      .from(offers)
      .where(and(...conditions))
      .orderBy(desc(offers.createdAt));

    res.status(200).json({
      success: true,
      data: userOffers,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Update offer
export const updateOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      couponCode,
      couponCategory,
      about,
      termsAndConditions,
      address,
      country,
      startDate,
      endDate,
      status,
      isActive,
    } = req.body;

    // Check if offer exists
    const [existingOffer] = await db
      .select()
      .from(offers)
      .where(eq(offers.id, parseInt(id)))
      .limit(1);

    if (!existingOffer) {
      return res.status(404).json({
        success: false,
        error: "Offer not found",
      });
    }

    // Check if new coupon code already exists (if being updated)
    if (couponCode && couponCode !== existingOffer.couponCode) {
      const [offerWithCode] = await db
        .select()
        .from(offers)
        .where(eq(offers.couponCode, couponCode))
        .limit(1);

      if (offerWithCode) {
        return res.status(400).json({
          success: false,
          error: "Coupon code already exists",
        });
      }
    }

    // Validate dates if being updated
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : existingOffer.startDate;
      const end = endDate ? new Date(endDate) : existingOffer.endDate;

      if (end <= start) {
        return res.status(400).json({
          success: false,
          error: "End date must be after start date",
        });
      }
    }

    // Update offer
    const [updatedOffer] = await db
      .update(offers)
      .set({
        title: title || existingOffer.title,
        couponCode: couponCode || existingOffer.couponCode,
        couponCategory: couponCategory || existingOffer.couponCategory,
        about: about || existingOffer.about,
        termsAndConditions:
          termsAndConditions || existingOffer.termsAndConditions,
        address: address !== undefined ? address : existingOffer.address,
        country: country !== undefined ? country : existingOffer.country,
        startDate: startDate ? new Date(startDate) : existingOffer.startDate,
        endDate: endDate ? new Date(endDate) : existingOffer.endDate,
        status: status || existingOffer.status,
        isActive: isActive !== undefined ? isActive : existingOffer.isActive,
        updatedAt: new Date(),
      })
      .where(eq(offers.id, parseInt(id)))
      .returning();

    res.status(200).json({
      success: true,
      message: "Offer updated successfully",
      data: updatedOffer,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Delete offer
export const deleteOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if offer exists
    const [existingOffer] = await db
      .select()
      .from(offers)
      .where(eq(offers.id, parseInt(id)))
      .limit(1);

    if (!existingOffer) {
      return res.status(404).json({
        success: false,
        error: "Offer not found",
      });
    }

    // Delete offer
    await db.delete(offers).where(eq(offers.id, parseInt(id)));

    res.status(200).json({
      success: true,
      message: "Offer deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Update offer status (for admin approval)
export const updateOfferStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["submitted", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status. Must be 'submitted', 'accepted', or 'rejected'",
      });
    }

    // Check if offer exists
    const [existingOffer] = await db
      .select()
      .from(offers)
      .where(eq(offers.id, parseInt(id)))
      .limit(1);

    if (!existingOffer) {
      return res.status(404).json({
        success: false,
        error: "Offer not found",
      });
    }

    // Update status
    const [updatedOffer] = await db
      .update(offers)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(offers.id, parseInt(id)))
      .returning();

    res.status(200).json({
      success: true,
      message: `Offer status updated to ${status}`,
      data: updatedOffer,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
