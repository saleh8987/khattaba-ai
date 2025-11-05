import type {
  User, UpsertUser,
} from "@shared/schema";

// Storage interface - minimal for now, will be replaced with database
export interface IStorage {
  getUser(id: string): Promise<User | null>;
  upsertUser(user: UpsertUser): Promise<User>;
}

// Temporary in-memory storage - will be replaced with database in task 2
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  
  async getUser(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }
  
  async upsertUser(user: UpsertUser): Promise<User> {
    const existingUser = this.users.get(user.id!);
    const now = new Date();
    
    const updatedUser: User = {
      ...existingUser,
      ...user,
      id: user.id || existingUser?.id || crypto.randomUUID(),
      createdAt: existingUser?.createdAt || now,
      updatedAt: now,
      gender: user.gender || existingUser?.gender || null,
      phone: user.phone || existingUser?.phone || null,
      profileCompleted: user.profileCompleted ?? existingUser?.profileCompleted ?? false,
      interviewCompleted: user.interviewCompleted ?? existingUser?.interviewCompleted ?? false,
    };
    
    this.users.set(updatedUser.id, updatedUser);
    return updatedUser;
  }
}

export const storage = new MemStorage();
