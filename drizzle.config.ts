import type { Config } from "drizzle-kit";

export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://user:pass@localhost:5432/db",
  },
} satisfies Config;

// New Command	Purpose
// npx drizzle-kit generate	Generate migrations
// npx drizzle-kit push	Apply migrations to DB
// npx drizzle-kit check	Check for differences
// npx drizzle-kit studio	GUI interface

// npm install drizzle-orm @neondatabase/serverless bcryptjs jsonwebtoken
// npm install drizzle-kit --save-dev
