import {
  pgTable,
  serial,
  varchar,
  text,
  jsonb,
  timestamp,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  companyName: varchar("company_name", { length: 255 }),
  managerName: varchar("manager_name", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  businessCategory: varchar("business_category", { length: 100 }),
  logo: text("logo").default(""),
  coverImage: text("cover_image").default(""),
  fullAddress: text("full_address"),
  country: varchar("country", { length: 100 }),
  supportingDocuments: jsonb("supporting_documents").default([]),
  operatingHours: jsonb("operating_hours").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OTPs table
export const otps = pgTable("otps", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  email: varchar("email", { length: 255 }).notNull(),
  otp: varchar("otp", { length: 6 }).notNull(),
  attempts: integer("attempts").default(0),
  isValid: boolean("is_valid").default(true),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
