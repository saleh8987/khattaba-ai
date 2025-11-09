import { eq, and, or, notInArray } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  profiles,
  interviews,
  preferences,
  matches,
  payments,
  conversations,
  messages,
  type User,
  type UpsertUser,
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Interview,
  type InsertInterview,
  type Preferences,
  type InsertPreferences,
  type Match,
  type InsertMatch,
  type Payment,
  type InsertPayment,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
} from "@shared/schema";
import type { IStorage } from "./storage";

export class DbStorage implements IStorage {
  // ============================================
  // Users
  // ============================================
  
  async getUser(id: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || null;
  }
  
  async getUserByEmail(email: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] || null;
  }
  
  async upsertUser(user: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(user)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
          gender: user.gender,
          phone: user.phone,
          profileCompleted: user.profileCompleted,
          interviewCompleted: user.interviewCompleted,
          updatedAt: new Date(),
        },
      })
      .returning();
    
    return result[0];
  }
  
  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }
  
  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const result = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    return result[0] || null;
  }
  
  // ============================================
  // Profiles
  // ============================================
  
  async getProfile(userId: string): Promise<Profile | null> {
    const result = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
    return result[0] || null;
  }
  
  async createProfile(profile: InsertProfile): Promise<Profile> {
    const result = await db.insert(profiles).values(profile).returning();
    return result[0];
  }
  
  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
    const result = await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
      .returning();
    
    return result[0] || null;
  }
  
  // ============================================
  // Interviews
  // ============================================
  
  async getInterview(userId: string): Promise<Interview | null> {
    const result = await db.select().from(interviews).where(eq(interviews.userId, userId)).limit(1);
    return result[0] || null;
  }
  
  async createInterview(interview: InsertInterview): Promise<Interview> {
    const result = await db.insert(interviews).values(interview).returning();
    return result[0];
  }
  
  async updateInterview(userId: string, updates: Partial<Interview>): Promise<Interview | null> {
    const result = await db
      .update(interviews)
      .set(updates)
      .where(eq(interviews.userId, userId))
      .returning();
    
    return result[0] || null;
  }
  
  // ============================================
  // Preferences
  // ============================================
  
  async getPreferences(userId: string): Promise<Preferences | null> {
    const result = await db.select().from(preferences).where(eq(preferences.userId, userId)).limit(1);
    return result[0] || null;
  }
  
  async createPreferences(prefs: InsertPreferences): Promise<Preferences> {
    const result = await db.insert(preferences).values(prefs).returning();
    return result[0];
  }
  
  async updatePreferences(userId: string, updates: Partial<Preferences>): Promise<Preferences | null> {
    const result = await db
      .update(preferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(preferences.userId, userId))
      .returning();
    
    return result[0] || null;
  }
  
  // ============================================
  // Matches
  // ============================================
  
  async getMatches(userId: string, status?: string): Promise<Match[]> {
    if (status) {
      return await db
        .select()
        .from(matches)
        .where(and(eq(matches.userId, userId), eq(matches.status, status)));
    }
    
    return await db.select().from(matches).where(eq(matches.userId, userId));
  }
  
  async getMatch(id: number): Promise<Match | null> {
    const result = await db.select().from(matches).where(eq(matches.id, id)).limit(1);
    return result[0] || null;
  }
  
  async createMatch(match: InsertMatch): Promise<Match> {
    const result = await db.insert(matches).values(match).returning();
    return result[0];
  }
  
  async updateMatch(id: number, updates: Partial<Match>): Promise<Match | null> {
    const result = await db
      .update(matches)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(matches.id, id))
      .returning();
    
    return result[0] || null;
  }
  
  async listProfilesForMatching(filters: {
    gender?: string;
    profileCompleted?: boolean;
    interviewCompleted?: boolean;
    excludeUserIds?: string[];
    limit?: number;
  }): Promise<Array<{ user: User; profile: Profile; interview: Interview | null }>> {
    const conditions = [];
    
    if (filters.gender) {
      conditions.push(eq(users.gender, filters.gender));
    }
    if (filters.profileCompleted !== undefined) {
      conditions.push(eq(users.profileCompleted, filters.profileCompleted));
    }
    if (filters.interviewCompleted !== undefined) {
      conditions.push(eq(users.interviewCompleted, filters.interviewCompleted));
    }
    // Apply exclusions in SQL WHERE clause (not post-query)
    if (filters.excludeUserIds && filters.excludeUserIds.length > 0) {
      conditions.push(notInArray(users.id, filters.excludeUserIds));
    }
    
    let query = db
      .select({
        user: users,
        profile: profiles,
        interview: interviews
      })
      .from(users)
      .innerJoin(profiles, eq(users.id, profiles.userId)) // innerJoin ensures profile exists
      .leftJoin(interviews, eq(users.id, interviews.userId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    // Apply limit after all filters
    if (filters.limit) {
      query = query.limit(filters.limit) as any;
    }
    
    const results = await query;
    
    // No need for post-query filtering - profile is guaranteed by innerJoin
    return results.map((r) => ({
      user: r.user,
      profile: r.profile,
      interview: r.interview,
    }));
  }
  
  // ============================================
  // Payments
  // ============================================
  
  async getPayments(userId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.userId, userId));
  }
  
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(payment).returning();
    return result[0];
  }
  
  async updatePayment(id: number, updates: Partial<Payment>): Promise<Payment | null> {
    const result = await db
      .update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    
    return result[0] || null;
  }
  
  // ============================================
  // Conversations
  // ============================================
  
  async getConversations(userId: string): Promise<Conversation[]> {
    return await db.select().from(conversations).where(eq(conversations.userId, userId));
  }
  
  async getConversation(id: number): Promise<Conversation | null> {
    const result = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    return result[0] || null;
  }
  
  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const result = await db.insert(conversations).values(conversation).returning();
    return result[0];
  }
  
  // ============================================
  // Messages
  // ============================================
  
  async getMessages(conversationId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.conversationId, conversationId));
  }
  
  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(message).returning();
    return result[0];
  }
}
