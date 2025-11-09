/**
 * Intelligent Matching Algorithm
 * Uses OpenAI to analyze compatibility between profiles
 */

import OpenAI from "openai";
import { storage } from "../storage";
import type { Profile, Interview, VoiceInterview, Preferences } from "../../shared/schema";

// Initialize OpenAI with safety checks
if (!process.env.OPENAI_API_KEY) {
  console.warn("[Matching] OpenAI API key not configured - AI matching will use fallback scores");
}

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

interface MatchCandidate {
  userId: string;
  profile: Profile;
  interview: Interview | VoiceInterview | null;
  compatibility: number;
  reasoning: string;
  insight: string;
}

/**
 * Generate matches for a user using AI analysis
 */
export async function generateMatches(
  userId: string,
  limit: number = 10
): Promise<MatchCandidate[]> {
  // Get user's profile, interview, and preferences
  const userProfile = await storage.getProfile(userId);
  if (!userProfile) {
    throw new Error("User profile not found");
  }

  const userInterview = await storage.getInterview(userId);
  const userPreferences = await storage.getPreferences(userId);

  // Get all potential candidates (opposite gender, not already matched)
  const candidates = await getCandidates(userId, userProfile.userId);

  if (candidates.length === 0) {
    return [];
  }

  // Limit candidates to process (cost control)
  const candidatesToAnalyze = candidates.slice(0, Math.min(candidates.length, limit));

  // Analyze candidates in batch with AI (instead of individual calls)
  const results = await analyzeCandidatesBatch(
    {
      profile: userProfile,
      interview: userInterview,
      preferences: userPreferences,
    },
    candidatesToAnalyze
  );

  // Sort by compatibility score and return top matches
  return results
    .sort((a, b) => b.compatibility - a.compatibility)
    .slice(0, limit);
}

/**
 * Get potential candidates for matching
 */
async function getCandidates(currentUserId: string, profileUserId: string) {
  // Get current user's gender from profile
  const currentUser = await storage.getUser(profileUserId);
  if (!currentUser || !currentUser.gender) {
    return [];
  }

  // Get opposite gender
  const targetGender = currentUser.gender === "male" ? "female" : "male";

  // Get existing matches to exclude
  const existingMatches = await storage.getMatches(currentUserId);
  const matchedUserIds = [
    ...existingMatches.map(m => m.matchedUserId),
    currentUserId, // Exclude self
  ];

  // Use optimized storage query
  const results = await storage.listProfilesForMatching({
    gender: targetGender,
    profileCompleted: true,
    interviewCompleted: true,
    excludeUserIds: matchedUserIds,
    limit: 50, // Get top 50 candidates
  });

  return results.map(r => ({
    userId: r.user.id,
    profile: r.profile,
    interview: r.interview,
  }));
}

/**
 * Analyze multiple candidates in batch (more efficient than individual calls)
 */
async function analyzeCandidatesBatch(
  user: {
    profile: Profile;
    interview: Interview | VoiceInterview | null;
    preferences: Preferences | null;
  },
  candidates: Array<{
    userId: string;
    profile: Profile;
    interview: Interview | null;
  }>
): Promise<MatchCandidate[]> {
  // If OpenAI is not available, use rule-based scoring
  if (!openai) {
    return candidates.map(c => ({
      userId: c.userId,
      profile: c.profile,
      interview: c.interview,
      compatibility: calculateBasicCompatibility(user.profile, c.profile),
      reasoning: "تم التقييم بناءً على معايير أساسية (الموقع، التعليم، القيم)",
      insight: "توافق محتمل",
    }));
  }

  // Analyze each candidate
  const results: MatchCandidate[] = [];
  
  for (const candidate of candidates) {
    try {
      const analysis = await analyzeCompatibility(user, candidate);
      results.push({
        userId: candidate.userId,
        profile: candidate.profile,
        interview: candidate.interview,
        compatibility: analysis.score,
        reasoning: analysis.reasoning,
        insight: analysis.insight,
      });
    } catch (error) {
      console.error(`Failed to analyze candidate ${candidate.userId}:`, error);
      // Fallback to basic compatibility
      results.push({
        userId: candidate.userId,
        profile: candidate.profile,
        interview: candidate.interview,
        compatibility: calculateBasicCompatibility(user.profile, candidate.profile),
        reasoning: "التحليل الذكي غير متوفر. تم استخدام معايير أساسية.",
        insight: "توافق محتمل",
      });
    }
  }

  return results;
}

/**
 * Calculate basic compatibility without AI (fallback)
 */
function calculateBasicCompatibility(profile1: Profile, profile2: Profile): number {
  let score = 50; // Base score

  // Same city: +20
  if (profile1.city === profile2.city) score += 20;

  // Similar religiosity: +15
  if (profile1.religiosity === profile2.religiosity) score += 15;

  // Similar education: +10
  if (profile1.educationLevel === profile2.educationLevel) score += 10;

  // Non-smoker if other is non-smoker: +5
  if (profile1.smoking === "لا" && profile2.smoking === "لا") score += 5;

  return Math.min(100, score);
}

/**
 * Analyze compatibility between two profiles using AI
 */
async function analyzeCompatibility(
  user1: {
    profile: Profile;
    interview: Interview | VoiceInterview | null;
    preferences: Preferences | null;
  },
  user2: {
    profile: Profile;
    interview: Interview | VoiceInterview | null;
  }
): Promise<{ score: number; reasoning: string; insight: string }> {
  const prompt = `أنت خبير في التوفيق الزواجي. قم بتحليل التوافق بين شخصين بناءً على معلوماتهم.

**الشخص الأول:**
- العمر: ${user1.profile.age}
- المدينة: ${user1.profile.city}
- الجنسية: ${user1.profile.nationality}
- الحالة الاجتماعية: ${user1.profile.maritalStatus}
- التعليم: ${user1.profile.educationLevel}
- المهنة: ${user1.profile.occupation}
- الدخل: ${user1.profile.income || "غير محدد"}
- التدين: ${user1.profile.religiosity}
- الصلاة: ${user1.profile.prayer}
- التدخين: ${user1.profile.smoking}
- الاستعداد للانتقال: ${user1.profile.relocate ? "نعم" : "لا"}
- نبذة شخصية: ${user1.profile.bio || "لا توجد"}
${user1.profile.values && user1.profile.values.length > 0 ? `- القيم: ${user1.profile.values.join(", ")}` : ""}
${user1.profile.dealBreakers && user1.profile.dealBreakers.length > 0 ? `- الخطوط الحمراء: ${user1.profile.dealBreakers.join(", ")}` : ""}
${user1.interview?.aiAnalysis ? `- تحليل المقابلة: ${JSON.stringify(user1.interview.aiAnalysis)}` : ""}

**الشخص الثاني:**
- العمر: ${user2.profile.age}
- المدينة: ${user2.profile.city}
- الجنسية: ${user2.profile.nationality}
- الحالة الاجتماعية: ${user2.profile.maritalStatus}
- التعليم: ${user2.profile.educationLevel}
- المهنة: ${user2.profile.occupation}
- الدخل: ${user2.profile.income || "غير محدد"}
- التدين: ${user2.profile.religiosity}
- الصلاة: ${user2.profile.prayer}
- التدخين: ${user2.profile.smoking}
- الاستعداد للانتقال: ${user2.profile.relocate ? "نعم" : "لا"}
- نبذة شخصية: ${user2.profile.bio || "لا توجد"}
${user2.profile.values && user2.profile.values.length > 0 ? `- القيم: ${user2.profile.values.join(", ")}` : ""}
${user2.profile.dealBreakers && user2.profile.dealBreakers.length > 0 ? `- الخطوط الحمراء: ${user2.profile.dealBreakers.join(", ")}` : ""}
${user2.interview?.aiAnalysis ? `- تحليل المقابلة: ${JSON.stringify(user2.interview.aiAnalysis)}` : ""}

قم بتقييم التوافق بينهما وأجب بصيغة JSON فقط:
{
  "score": عدد من 0 إلى 100,
  "reasoning": "تفسير مفصل للتوافق (3-4 جمل) يشمل نقاط القوة والضعف",
  "insight": "جملة واحدة قصيرة تلخص سبب التوافق"
}

ركز على:
1. التوافق الديني والقيمي
2. التوافق في أسلوب الحياة والأهداف
3. عدم وجود تعارض مع الخطوط الحمراء
4. التوافق الجغرافي والعملي
5. التوافق الشخصي والنفسي من المقابلة`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "أنت خبير في التوفيق الزواجي وتحليل التوافق النفسي والقيمي. أجب بصيغة JSON فقط.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");
    
    return {
      score: Math.min(100, Math.max(0, result.score || 50)),
      reasoning: result.reasoning || "تحليل غير متوفر",
      insight: result.insight || "يوجد توافق محتمل",
    };
  } catch (error) {
    console.error("OpenAI matching analysis failed:", error);
    // Fallback to basic compatibility
    return {
      score: 50,
      reasoning: "التحليل الذكي غير متوفر حالياً. يوجد توافق أساسي في المعايير الديموغرافية.",
      insight: "توافق محتمل",
    };
  }
}

/**
 * Save matches to database
 */
export async function saveMatches(
  userId: string,
  matches: MatchCandidate[]
): Promise<void> {
  for (const match of matches) {
    try {
      await storage.createMatch({
        userId,
        matchedUserId: match.userId,
        compatibilityScore: match.compatibility,
        aiReasoning: match.reasoning,
        aiInsight: match.insight,
        status: "pending",
      });
    } catch (error) {
      console.error(`Failed to save match ${match.userId}:`, error);
    }
  }
}
