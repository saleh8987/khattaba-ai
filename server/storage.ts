import type {
  User, InsertUser, UpsertUser,
  Profile, InsertProfile,
  Interview, InsertInterview,
  Preferences, InsertPreferences,
  Match, InsertMatch,
  Payment, InsertPayment,
  Conversation, InsertConversation,
  Message, InsertMessage
} from "@shared/schema";

// Storage interface
export interface IStorage {
  // Users
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | null>;
  
  // Profiles
  getProfile(userId: string): Promise<Profile | null>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, profile: Partial<Profile>): Promise<Profile | null>;
  
  // Interviews
  getInterview(userId: string): Promise<Interview | null>;
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(userId: string, interview: Partial<Interview>): Promise<Interview | null>;
  
  // Preferences
  getPreferences(userId: string): Promise<Preferences | null>;
  createPreferences(preferences: InsertPreferences): Promise<Preferences>;
  updatePreferences(userId: string, preferences: Partial<Preferences>): Promise<Preferences | null>;
  
  // Matches
  getMatches(userId: string, status?: string): Promise<Match[]>;
  getMatch(id: number): Promise<Match | null>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: number, match: Partial<Match>): Promise<Match | null>;
  
  // Matching utilities
  listProfilesForMatching(filters: {
    gender?: string;
    profileCompleted?: boolean;
    interviewCompleted?: boolean;
    excludeUserIds?: string[];
    limit?: number;
  }): Promise<Array<{ user: User; profile: Profile; interview: Interview | null }>>;
  
  // Payments
  getPayments(userId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, payment: Partial<Payment>): Promise<Payment | null>;
  
  // Conversations
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | null>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  
  // Messages
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

// Import database storage
import { DbStorage } from "./dbStorage";

// Export database storage instance
export const storage = new DbStorage();
