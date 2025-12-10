CREATE TABLE "otps" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"email" varchar(255) NOT NULL,
	"otp" varchar(6) NOT NULL,
	"attempts" integer DEFAULT 0,
	"is_valid" boolean DEFAULT true,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"company_name" varchar(255),
	"manager_name" varchar(255),
	"phone" varchar(20),
	"business_category" varchar(100),
	"logo" text DEFAULT '',
	"cover_image" text DEFAULT '',
	"full_address" text,
	"country" varchar(100),
	"supporting_documents" jsonb DEFAULT '[]'::jsonb,
	"operating_hours" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
