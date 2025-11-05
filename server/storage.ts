import type {
  User, InsertUser,
  Profile, InsertProfile,
  Interview, InsertInterview,
  Preferences, InsertPreferences,
  Match, InsertMatch,
  Payment, InsertPayment,
  Conversation, InsertConversation,
  Message, InsertMessage
} from "@shared/schema";

// Mock data for UI preview - will be replaced with real database operations later
export interface IStorage {
  // Users
  getUser(id: number): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User | null>;
  
  // Profiles
  getProfile(userId: number): Promise<Profile | null>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: number, profile: Partial<Profile>): Promise<Profile | null>;
  
  // Interviews
  getInterview(userId: number): Promise<Interview | null>;
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(userId: number, interview: Partial<Interview>): Promise<Interview | null>;
  
  // Preferences
  getPreferences(userId: number): Promise<Preferences | null>;
  createPreferences(preferences: InsertPreferences): Promise<Preferences>;
  updatePreferences(userId: number, preferences: Partial<Preferences>): Promise<Preferences | null>;
  
  // Matches
  getMatches(userId: number, status?: string): Promise<Match[]>;
  getMatch(id: number): Promise<Match | null>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: number, match: Partial<Match>): Promise<Match | null>;
  
  // Payments
  getPayments(userId: number): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, payment: Partial<Payment>): Promise<Payment | null>;
  
  // Conversations
  getConversations(userId: number): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | null>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  
  // Messages
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

// In-memory storage for UI preview
export class MemStorage implements IStorage {
  private users: User[] = [];
  private profiles: Profile[] = [];
  private interviews: Interview[] = [];
  private preferences: Preferences[] = [];
  private matches: Match[] = [];
  private payments: Payment[] = [];
  private conversations: Conversation[] = [];
  private messages: Message[] = [];
  
  private nextId = {
    user: 1,
    profile: 1,
    interview: 1,
    preferences: 1,
    match: 1,
    payment: 1,
    conversation: 1,
    message: 1
  };
  
  constructor() {
    this.seedMockData();
  }
  
  private seedMockData() {
    // Create mock users for demo
    const mockUser1: User = {
      id: 1,
      email: "ahmed@example.com",
      name: "أحمد محمد",
      gender: "male",
      phone: "+966501234567",
      profileCompleted: true,
      interviewCompleted: true,
      createdAt: new Date("2024-01-15"),
    };
    
    const mockUser2: User = {
      id: 2,
      email: "sara@example.com",
      name: "سارة أحمد",
      gender: "female",
      phone: "+966507654321",
      profileCompleted: true,
      interviewCompleted: true,
      createdAt: new Date("2024-01-20"),
    };
    
    this.users = [mockUser1, mockUser2];
    this.nextId.user = 3;
    
    // Create mock profile for user 1
    this.profiles = [{
      id: 1,
      userId: 1,
      age: 29,
      city: "الرياض",
      nationality: "سعودي",
      maritalStatus: "أعزب",
      height: 178,
      bodyType: "رياضي",
      educationLevel: "بكالوريوس",
      occupation: "مهندس برمجيات",
      income: "15000-25000",
      religiosity: "ملتزم",
      prayer: "دائماً في المسجد",
      hijab: null,
      beard: "نعم",
      sect: "سني",
      familyStatus: "عائلة محافظة",
      children: 0,
      wantChildren: true,
      smoking: "لا",
      relocate: true,
      bio: "شخص متدين يبحث عن شريكة حياة ملتزمة وطموحة",
      interests: ["القراءة", "الرياضة", "السفر", "التقنية"],
      languages: ["العربية", "الإنجليزية"],
      personalityTraits: { openness: 8, conscientiousness: 9, extraversion: 6, agreeableness: 8, neuroticism: 3 },
      values: ["الدين", "العائلة", "الأمانة", "الطموح"],
      dealBreakers: ["التدخين", "عدم الالتزام الديني"],
      updatedAt: new Date(),
    }];
    this.nextId.profile = 2;
    
    // Create mock matches
    this.matches = [
      {
        id: 1,
        userId: 1,
        matchedUserId: 2,
        compatibilityScore: 92,
        aiReasoning: "تطابق ممتاز في القيم الدينية والحياتية. كلاكما يبحث عن شريك ملتزم وطموح مع رغبة في بناء أسرة مستقرة",
        aiInsight: "توافق عالي في الأولويات والقيم المشتركة",
        status: "pending",
        userAction: null,
        matchedUserAction: null,
        contactUnlocked: false,
        unlockedBy: null,
        unlockedAt: null,
        frozenAt: null,
        frozenBy: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        userId: 1,
        matchedUserId: 3,
        compatibilityScore: 85,
        aiReasoning: "تشابه في الاهتمامات والأهداف المهنية، مع قيم عائلية متوافقة",
        aiInsight: "شخصيات متكاملة مع اهتمامات مشتركة",
        status: "pending",
        userAction: null,
        matchedUserAction: null,
        contactUnlocked: false,
        unlockedBy: null,
        unlockedAt: null,
        frozenAt: null,
        frozenBy: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    this.nextId.match = 3;
  }
  
  // User operations
  async getUser(id: number): Promise<User | null> {
    return this.users.find(u => u.id === id) || null;
  }
  
  async getUserByEmail(email: string): Promise<User | null> {
    return this.users.find(u => u.email === email) || null;
  }
  
  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = { 
      ...user, 
      id: this.nextId.user++, 
      createdAt: new Date(),
      phone: user.phone || null,
      profileCompleted: user.profileCompleted || false,
      interviewCompleted: user.interviewCompleted || false
    };
    this.users.push(newUser);
    return newUser;
  }
  
  async updateUser(id: number, updates: Partial<User>): Promise<User | null> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    this.users[index] = { ...this.users[index], ...updates };
    return this.users[index];
  }
  
  // Profile operations
  async getProfile(userId: number): Promise<Profile | null> {
    return this.profiles.find(p => p.userId === userId) || null;
  }
  
  async createProfile(profile: InsertProfile): Promise<Profile> {
    const newProfile: Profile = { 
      ...profile, 
      id: this.nextId.profile++, 
      updatedAt: new Date(),
      height: profile.height || null,
      bodyType: profile.bodyType || null,
      income: profile.income || null,
      hijab: profile.hijab || null,
      beard: profile.beard || null,
      sect: profile.sect || null,
      familyStatus: profile.familyStatus || null,
      children: profile.children || null,
      wantChildren: profile.wantChildren || null,
      relocate: profile.relocate || null,
      bio: profile.bio || null,
      interests: profile.interests || null,
      languages: profile.languages || null,
      personalityTraits: profile.personalityTraits || null,
      values: profile.values || null,
      dealBreakers: profile.dealBreakers || null
    };
    this.profiles.push(newProfile);
    return newProfile;
  }
  
  async updateProfile(userId: number, updates: Partial<Profile>): Promise<Profile | null> {
    const index = this.profiles.findIndex(p => p.userId === userId);
    if (index === -1) return null;
    this.profiles[index] = { ...this.profiles[index], ...updates, updatedAt: new Date() };
    return this.profiles[index];
  }
  
  // Interview operations
  async getInterview(userId: number): Promise<Interview | null> {
    return this.interviews.find(i => i.userId === userId) || null;
  }
  
  async createInterview(interview: InsertInterview): Promise<Interview> {
    const newInterview: Interview = { 
      ...interview, 
      id: this.nextId.interview++, 
      completedAt: null,
      aiAnalysis: interview.aiAnalysis || null
    };
    this.interviews.push(newInterview);
    return newInterview;
  }
  
  async updateInterview(userId: number, updates: Partial<Interview>): Promise<Interview | null> {
    const index = this.interviews.findIndex(i => i.userId === userId);
    if (index === -1) return null;
    this.interviews[index] = { ...this.interviews[index], ...updates };
    return this.interviews[index];
  }
  
  // Preferences operations
  async getPreferences(userId: number): Promise<Preferences | null> {
    return this.preferences.find(p => p.userId === userId) || null;
  }
  
  async createPreferences(preferences: InsertPreferences): Promise<Preferences> {
    const newPreferences: Preferences = { 
      ...preferences, 
      id: this.nextId.preferences++, 
      updatedAt: new Date(),
      cities: preferences.cities || null,
      nationalities: preferences.nationalities || null,
      educationLevels: preferences.educationLevels || null,
      maritalStatuses: preferences.maritalStatuses || null,
      religiosity: preferences.religiosity || null,
      heightMin: preferences.heightMin || null,
      heightMax: preferences.heightMax || null,
      acceptsChildren: preferences.acceptsChildren || null,
      wantChildren: preferences.wantChildren || null,
      willingToRelocate: preferences.willingToRelocate || null
    };
    this.preferences.push(newPreferences);
    return newPreferences;
  }
  
  async updatePreferences(userId: number, updates: Partial<Preferences>): Promise<Preferences | null> {
    const index = this.preferences.findIndex(p => p.userId === userId);
    if (index === -1) return null;
    this.preferences[index] = { ...this.preferences[index], ...updates, updatedAt: new Date() };
    return this.preferences[index];
  }
  
  // Match operations
  async getMatches(userId: number, status?: string): Promise<Match[]> {
    let filtered = this.matches.filter(m => m.userId === userId || m.matchedUserId === userId);
    if (status) {
      filtered = filtered.filter(m => m.status === status);
    }
    return filtered;
  }
  
  async getMatch(id: number): Promise<Match | null> {
    return this.matches.find(m => m.id === id) || null;
  }
  
  async createMatch(match: InsertMatch): Promise<Match> {
    const newMatch: Match = { 
      ...match, 
      id: this.nextId.match++, 
      createdAt: new Date(), 
      updatedAt: new Date(),
      status: match.status || "pending",
      userAction: match.userAction || null,
      matchedUserAction: match.matchedUserAction || null,
      contactUnlocked: match.contactUnlocked || false,
      unlockedBy: match.unlockedBy || null,
      unlockedAt: match.unlockedAt || null,
      frozenAt: match.frozenAt || null,
      frozenBy: match.frozenBy || null
    };
    this.matches.push(newMatch);
    return newMatch;
  }
  
  async updateMatch(id: number, updates: Partial<Match>): Promise<Match | null> {
    const index = this.matches.findIndex(m => m.id === id);
    if (index === -1) return null;
    this.matches[index] = { ...this.matches[index], ...updates, updatedAt: new Date() };
    return this.matches[index];
  }
  
  // Payment operations
  async getPayments(userId: number): Promise<Payment[]> {
    return this.payments.filter(p => p.userId === userId);
  }
  
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const newPayment: Payment = { 
      ...payment, 
      id: this.nextId.payment++, 
      createdAt: new Date(), 
      completedAt: null,
      currency: payment.currency || "SAR",
      stripePaymentIntentId: payment.stripePaymentIntentId || null,
      stripeSessionId: payment.stripeSessionId || null
    };
    this.payments.push(newPayment);
    return newPayment;
  }
  
  async updatePayment(id: number, updates: Partial<Payment>): Promise<Payment | null> {
    const index = this.payments.findIndex(p => p.id === id);
    if (index === -1) return null;
    this.payments[index] = { ...this.payments[index], ...updates };
    return this.payments[index];
  }
  
  // Conversation operations
  async getConversations(userId: number): Promise<Conversation[]> {
    return this.conversations.filter(c => c.userId === userId);
  }
  
  async getConversation(id: number): Promise<Conversation | null> {
    return this.conversations.find(c => c.id === id) || null;
  }
  
  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const newConversation: Conversation = { 
      ...conversation, 
      id: this.nextId.conversation++, 
      createdAt: new Date(), 
      updatedAt: new Date(),
      status: conversation.status || "active",
      matchId: conversation.matchId || null
    };
    this.conversations.push(newConversation);
    return newConversation;
  }
  
  // Message operations
  async getMessages(conversationId: number): Promise<Message[]> {
    return this.messages.filter(m => m.conversationId === conversationId);
  }
  
  async createMessage(message: InsertMessage): Promise<Message> {
    const newMessage: Message = { ...message, id: this.nextId.message++, createdAt: new Date() };
    this.messages.push(newMessage);
    return newMessage;
  }
}

export const storage = new MemStorage();
