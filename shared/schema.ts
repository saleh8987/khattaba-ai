import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal, varchar, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - authentication and basic info (Replit Auth compatible)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Additional fields for matchmaking
  gender: text("gender"), // male, female
  phone: text("phone"),
  profileCompleted: boolean("profile_completed").default(false),
  interviewCompleted: boolean("interview_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Detailed profiles - extensive user information
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  
  // Basic info
  age: integer("age").notNull(),
  city: text("city").notNull(),
  nationality: text("nationality").notNull(),
  maritalStatus: text("marital_status").notNull(),
  
  // Physical attributes
  height: integer("height"), // in cm
  bodyType: text("body_type"),
  
  // Education & Career
  educationLevel: text("education_level").notNull(),
  occupation: text("occupation").notNull(),
  income: text("income"),
  
  // Religious & Cultural
  religiosity: text("religiosity").notNull(),
  prayer: text("prayer").notNull(),
  hijab: text("hijab"), // for females
  beard: text("beard"), // for males
  sect: text("sect"),
  
  // Family
  familyStatus: text("family_status"),
  children: integer("children").default(0),
  wantChildren: boolean("want_children"),
  
  // Lifestyle
  smoking: text("smoking").notNull(),
  relocate: boolean("relocate"),
  
  // Preferences
  bio: text("bio"),
  interests: text("interests").array(),
  languages: text("languages").array(),
  
  // AI-generated insights from interview
  personalityTraits: jsonb("personality_traits"),
  values: text("values").array(),
  dealBreakers: text("deal_breakers").array(),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Interview responses (text-based)
export const interviews = pgTable("interviews", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  responses: jsonb("responses").notNull(), // Array of {question, answer}
  aiAnalysis: jsonb("ai_analysis"), // AI-generated personality analysis
  completedAt: timestamp("completed_at"),
});

// Voice Interview responses (with video recording)
export const voiceInterviews = pgTable("voice_interviews", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  
  // Conversation data
  questions: text("questions").array().notNull(), // Array of questions asked
  answers: text("answers").array().notNull(), // Array of text answers (from STT)
  conversationData: jsonb("conversation_data"), // Full conversation with timestamps
  
  // Media files
  videoUrl: text("video_url"), // URL to uploaded video file
  audioUrl: text("audio_url"), // URL to audio-only file (optional)
  
  // Processing status
  status: text("status").notNull().default("in_progress"), // in_progress, completed, failed
  transcriptionCompleted: boolean("transcription_completed").default(false),
  
  // AI Analysis
  aiAnalysis: jsonb("ai_analysis"), // AI-generated personality analysis from voice/video
  
  // Metadata
  duration: integer("duration"), // Total interview duration in seconds
  questionCount: integer("question_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Match preferences
export const preferences = pgTable("preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  
  ageMin: integer("age_min").notNull(),
  ageMax: integer("age_max").notNull(),
  cities: text("cities").array(),
  nationalities: text("nationalities").array(),
  educationLevels: text("education_levels").array(),
  maritalStatuses: text("marital_statuses").array(),
  religiosity: text("religiosity").array(),
  
  heightMin: integer("height_min"),
  heightMax: integer("height_max"),
  
  acceptsChildren: boolean("accepts_children"),
  wantChildren: boolean("want_children"),
  willingToRelocate: boolean("willing_to_relocate"),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Matches - AI-generated potential matches
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  matchedUserId: varchar("matched_user_id").references(() => users.id).notNull(),
  
  compatibilityScore: integer("compatibility_score").notNull(), // 0-100
  aiReasoning: text("ai_reasoning").notNull(), // Why they match
  aiInsight: text("ai_insight").notNull(), // Short insight snippet
  
  status: text("status").notNull().default("pending"), // pending, accepted, rejected, mutual, frozen
  userAction: text("user_action"), // accept, reject, null
  matchedUserAction: text("matched_user_action"), // accept, reject, null
  
  contactUnlocked: boolean("contact_unlocked").default(false),
  unlockedBy: varchar("unlocked_by").references(() => users.id),
  unlockedAt: timestamp("unlocked_at"),
  
  frozenAt: timestamp("frozen_at"),
  frozenBy: varchar("frozen_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payments - Stripe payment records
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  matchId: integer("match_id").references(() => matches.id).notNull(),
  
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // 49.00 SAR
  currency: text("currency").notNull().default("SAR"),
  
  stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
  stripeSessionId: text("stripe_session_id"),
  
  status: text("status").notNull(), // pending, succeeded, failed, refunded
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Conversations - AI matchmaker chat threads
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  matchId: integer("match_id").references(() => matches.id),
  
  type: text("type").notNull(), // interview, post_match, general
  status: text("status").notNull().default("active"), // active, archived
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages - Chat messages with AI
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").references(() => conversations.id).notNull(),
  
  role: text("role").notNull(), // user, assistant
  content: text("content").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas (server-side, includes userId)
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const upsertUserSchema = createInsertSchema(users).omit({ createdAt: true, updatedAt: true });
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, updatedAt: true });
export const insertInterviewSchema = createInsertSchema(interviews).omit({ id: true, completedAt: true });
export const insertVoiceInterviewSchema = createInsertSchema(voiceInterviews).omit({ id: true, createdAt: true, completedAt: true });
export const insertPreferencesSchema = createInsertSchema(preferences).omit({ id: true, updatedAt: true });
export const insertMatchSchema = createInsertSchema(matches).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true, completedAt: true });
export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });

// Client-side schemas (omit userId - server will inject it)
export const clientProfileSchema = insertProfileSchema.omit({ userId: true });
export const clientInterviewSchema = insertInterviewSchema.omit({ userId: true });
export const clientVoiceInterviewSchema = insertVoiceInterviewSchema.omit({ userId: true });
export const clientPreferencesSchema = insertPreferencesSchema.omit({ userId: true });
export const clientMatchSchema = insertMatchSchema.omit({ userId: true });
export const clientPaymentSchema = insertPaymentSchema.omit({ userId: true });
export const clientConversationSchema = insertConversationSchema.omit({ userId: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = z.infer<typeof insertInterviewSchema>;

export type VoiceInterview = typeof voiceInterviews.$inferSelect;
export type InsertVoiceInterview = z.infer<typeof insertVoiceInterviewSchema>;

export type Preferences = typeof preferences.$inferSelect;
export type InsertPreferences = z.infer<typeof insertPreferencesSchema>;

export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
