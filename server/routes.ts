import { Router } from "express";
import { isAuthenticated } from "./replitAuth";
import { storage } from "./storage";
import { sendToN8N, notifyInterviewCompleted, notifyMatchCreated, notifyPaymentCompleted, notifyProfileCompleted } from "./webhooks/n8n";

export const routes = Router();

// Auth endpoint - get current user
routes.get("/api/user", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    // Fetch the persisted user from storage to include profile status
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ============================================
// N8N Webhook Endpoints
// ============================================

// Endpoint for n8n to send enhanced analysis results back
// No authentication required - n8n calls this after processing
routes.post("/api/save-profile", async (req, res) => {
  try {
    const { userId, interviewId, enhancedAnalysis, personalityTraits, values, dealBreakers, ...otherData } = req.body;
    
    // Validation
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: "userId is required" 
      });
    }
    
    // Optional: Add secret token validation for security
    // const authToken = req.headers['x-n8n-token'];
    // if (authToken !== process.env.N8N_WEBHOOK_SECRET) {
    //   return res.status(401).json({ success: false, message: "Unauthorized" });
    // }
    
    console.log(`[N8N] Received enhanced analysis for user: ${userId}`);
    
    // Update interview record with enhanced analysis
    const existingInterview = await storage.getInterview(userId);
    
    if (existingInterview) {
      // Update interview with enhanced analysis from n8n
      const updatedInterview = await storage.updateInterview(userId, {
        aiAnalysis: enhancedAnalysis || existingInterview.aiAnalysis,
      });
      
      console.log(`[N8N] Updated interview for user: ${userId}`);
    }
    
    // Update profile with personality traits, values, deal-breakers
    const existingProfile = await storage.getProfile(userId);
    
    if (existingProfile && (personalityTraits || values || dealBreakers)) {
      await storage.updateProfile(userId, {
        personalityTraits: personalityTraits || existingProfile.personalityTraits,
        values: values || existingProfile.values,
        dealBreakers: dealBreakers || existingProfile.dealBreakers,
      });
      
      console.log(`[N8N] Updated profile personality data for user: ${userId}`);
    }
    
    res.status(200).json({ 
      success: true, 
      message: "Profile and interview data saved successfully",
      userId 
    });
  } catch (error: any) {
    console.error("[N8N] Error saving profile data:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to save profile data",
      error: error.message 
    });
  }
});

// Endpoint for n8n to send VideoAsk interview analysis results
// Requires webhook secret token for authentication
routes.post("/api/videoask-webhook", async (req, res) => {
  try {
    // Validate webhook secret token (REQUIRED)
    const authToken = req.headers['x-videoask-token'] as string;
    const expectedToken = process.env.VIDEOASK_WEBHOOK_SECRET;
    
    if (!expectedToken) {
      console.error("[VideoAsk] VIDEOASK_WEBHOOK_SECRET not configured");
      return res.status(500).json({ 
        success: false, 
        message: "Webhook authentication not configured - please set VIDEOASK_WEBHOOK_SECRET" 
      });
    }
    
    if (!authToken || authToken !== expectedToken) {
      console.error("[VideoAsk] Invalid or missing webhook token");
      return res.status(401).json({ 
        success: false, 
        message: "Unauthorized - invalid or missing webhook token" 
      });
    }
    
    const { 
      userId, 
      videoUrl,
      thumbnailUrl,
      transcription, 
      answers, 
      aiAnalysis,
      personalityTraits,
      values,
      dealBreakers,
      videoMetadata
    } = req.body;
    
    // Validation
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: "userId is required" 
      });
    }
    
    // Validate answers is an array if provided
    if (answers && !Array.isArray(answers)) {
      return res.status(400).json({ 
        success: false, 
        message: "answers must be an array" 
      });
    }
    
    console.log(`[VideoAsk] Received video interview data for user: ${userId}`);
    
    // Prepare interview responses from VideoAsk answers
    const responses = answers?.map((answer: any) => ({
      question: answer.question || "سؤال من المقابلة",
      answer: answer.transcription || answer.answer || "",
      videoUrl: answer.media?.url,
      duration: answer.media?.duration
    })) || [];
    
    // Create or update interview record
    const existingInterview = await storage.getInterview(userId);
    
    if (existingInterview) {
      // Update existing interview
      await storage.updateInterview(userId, {
        responses,
        aiAnalysis: aiAnalysis || existingInterview.aiAnalysis,
      });
      console.log(`[VideoAsk] Updated existing interview for user: ${userId}`);
    } else {
      // Create new interview
      await storage.createInterview({
        userId,
        responses,
        aiAnalysis: aiAnalysis || {
          source: "videoask",
          videoUrl,
          thumbnailUrl,
          fullTranscription: transcription,
          processedAt: new Date().toISOString()
        },
      });
      console.log(`[VideoAsk] Created new interview for user: ${userId}`);
    }
    
    // Update user interview completion status
    await storage.updateUser(userId, { 
      interviewCompleted: true 
    });
    
    // Update profile with personality insights from video analysis
    const existingProfile = await storage.getProfile(userId);
    
    if (existingProfile && (personalityTraits || values || dealBreakers)) {
      await storage.updateProfile(userId, {
        personalityTraits: personalityTraits || existingProfile.personalityTraits,
        values: values || existingProfile.values,
        dealBreakers: dealBreakers || existingProfile.dealBreakers,
      });
      console.log(`[VideoAsk] Updated profile with video analysis for user: ${userId}`);
    }
    
    res.status(200).json({ 
      success: true, 
      message: "VideoAsk interview data processed successfully",
      userId,
      interviewCompleted: true
    });
  } catch (error: any) {
    console.error("[VideoAsk] Error processing video interview:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to process video interview data",
      error: error.message 
    });
  }
});

// ============================================
// HeyGen Interactive Avatar Endpoints
// ============================================

// Create HeyGen streaming avatar session
routes.post("/api/heygen/create-session", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const { language = "ar" } = req.body;

    const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY;
    
    if (!HEYGEN_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "HeyGen API key not configured"
      });
    }

    // Call HeyGen API to create streaming session
    const heygenResponse = await fetch("https://api.heygen.com/v1/streaming.new", {
      method: "POST",
      headers: {
        "x-api-key": HEYGEN_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        quality: "high",
        avatar_name: process.env.HEYGEN_AVATAR_ID || "default",
        voice: {
          voice_id: process.env.HEYGEN_VOICE_ID || "ar-SA-HamedNeural",
          rate: 1.0
        },
        language: language,
        disable_idle_timeout: false
      })
    });

    if (!heygenResponse.ok) {
      const error = await heygenResponse.json();
      console.error("[HeyGen] Session creation failed:", error);
      return res.status(heygenResponse.status).json({
        success: false,
        message: "Failed to create HeyGen session",
        error
      });
    }

    const sessionInfo = await heygenResponse.json();
    
    // Store session info in memory or database if needed
    console.log(`[HeyGen] Created session for user: ${userId}`);
    
    res.json({
      success: true,
      sessionInfo,
      userId
    });
  } catch (error: any) {
    console.error("[HeyGen] Error creating session:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

// Generate next interview question using OpenAI
routes.post("/api/heygen/next-question", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const { conversationHistory = [], questionNumber = 1 } = req.body;

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    
    if (!OPENAI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "OpenAI API key not configured"
      });
    }

    // Get user profile for context
    const profile = await storage.getProfile(userId);
    
    // Build context for OpenAI
    const systemPrompt = `أنت محاور ذكي لتطبيق زواج إسلامي يسمى "الخطّابة الذكية". مهمتك طرح أسئلة عميقة ومدروسة لفهم شخصية المتقدم وقيمه ورؤيته للزواج.

قواعد المقابلة:
- اطرح سؤالاً واحداً فقط في كل مرة
- اجعل الأسئلة شخصية وعميقة
- ابنِ على إجابات المتقدم السابقة
- ركز على: القيم، الأهداف، الأسرة، الدين، الحياة الزوجية، التعامل مع الخلافات
- استخدم لغة عربية فصحى واضحة
- كن محترماً ومهنياً

معلومات عن المتقدم:
${profile ? `
- الاسم: ${profile.fullName || 'غير محدد'}
- الجنس: ${profile.gender || 'غير محدد'}
- العمر: ${profile.age || 'غير محدد'}
` : 'لا توجد معلومات متاحة'}

رقم السؤال الحالي: ${questionNumber} من 15`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.map((item: any) => ([
        { role: "assistant", content: item.question },
        { role: "user", content: item.answer }
      ])).flat(),
      { 
        role: "user", 
        content: questionNumber === 1 
          ? "ابدأ المقابلة بسؤال ترحيبي وسؤال أول عن القيم الأساسية" 
          : "اطرح السؤال التالي بناءً على الإجابات السابقة"
      }
    ];

    // Call OpenAI API
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.7,
        max_tokens: 300
      })
    });

    if (!openaiResponse.ok) {
      const error = await openaiResponse.json();
      console.error("[OpenAI] Question generation failed:", error);
      return res.status(openaiResponse.status).json({
        success: false,
        message: "Failed to generate question",
        error
      });
    }

    const openaiData = await openaiResponse.json();
    const question = openaiData.choices[0]?.message?.content || "ما هي أهم القيم في حياتك؟";

    console.log(`[HeyGen] Generated question ${questionNumber} for user: ${userId}`);

    res.json({
      success: true,
      question,
      questionNumber
    });
  } catch (error: any) {
    console.error("[HeyGen] Error generating question:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

// Make HeyGen avatar speak text
routes.post("/api/heygen/speak", isAuthenticated, async (req, res) => {
  try {
    const { sessionId, text } = req.body;

    const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY;
    
    if (!HEYGEN_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "HeyGen API key not configured"
      });
    }

    // Call HeyGen API to make avatar speak
    const heygenResponse = await fetch("https://api.heygen.com/v1/streaming.task", {
      method: "POST",
      headers: {
        "x-api-key": HEYGEN_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        session_id: sessionId,
        text,
        task_type: "talk"
      })
    });

    if (!heygenResponse.ok) {
      const error = await heygenResponse.json();
      console.error("[HeyGen] Speak command failed:", error);
      return res.status(heygenResponse.status).json({
        success: false,
        message: "Failed to make avatar speak",
        error
      });
    }

    const result = await heygenResponse.json();
    
    res.json({
      success: true,
      result
    });
  } catch (error: any) {
    console.error("[HeyGen] Error in speak command:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
});

// Save HeyGen interview results and send to n8n
routes.post("/api/heygen/save-interview", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const { conversationData } = req.body;

    if (!conversationData || !Array.isArray(conversationData)) {
      return res.status(400).json({
        success: false,
        message: "conversationData array is required"
      });
    }

    // Format responses for storage
    const responses = conversationData.map((item: any, index: number) => ({
      question: item.question || `سؤال ${index + 1}`,
      answer: item.answer || "",
      questionNumber: index + 1,
      timestamp: item.timestamp || new Date().toISOString()
    }));

    // Create or update interview record
    const existingInterview = await storage.getInterview(userId);
    
    if (existingInterview) {
      await storage.updateInterview(userId, {
        responses,
        aiAnalysis: {
          source: "heygen_interactive",
          completedAt: new Date().toISOString(),
          totalQuestions: responses.length
        }
      });
      console.log(`[HeyGen] Updated interview for user: ${userId}`);
    } else {
      await storage.createInterview({
        userId,
        responses,
        aiAnalysis: {
          source: "heygen_interactive",
          completedAt: new Date().toISOString(),
          totalQuestions: responses.length
        }
      });
      console.log(`[HeyGen] Created interview for user: ${userId}`);
    }

    // Update user status
    await storage.updateUser(userId, {
      interviewCompleted: true
    });

    // Send to n8n for enhanced analysis
    try {
      await notifyInterviewCompleted(userId, {
        source: "heygen_interactive",
        responses: conversationData,
        completedAt: new Date().toISOString()
      });
      console.log(`[HeyGen] Sent interview data to n8n for user: ${userId}`);
    } catch (n8nError) {
      console.error("[HeyGen] Failed to notify n8n:", n8nError);
      // Continue even if n8n fails
    }

    res.json({
      success: true,
      message: "Interview saved successfully",
      userId,
      interviewCompleted: true
    });
  } catch (error: any) {
    console.error("[HeyGen] Error saving interview:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save interview",
      error: error.message
    });
  }
});

// N8N Webhook Test Endpoint
routes.post("/api/webhooks/test-n8n", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    await sendToN8N({
      event: "interview_completed",
      timestamp: new Date().toISOString(),
      userId,
      data: {
        test: true,
        message: "Test webhook from الخطّابة الذكية",
        ...req.body,
      },
    });
    
    res.json({ 
      success: true, 
      message: "Webhook sent to N8N successfully",
      webhookUrl: "https://sakeh.app.n8n.cloud/webhook-test/interview-webhook"
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to send webhook", 
      error: error.message 
    });
  }
});

// ============================================
// Profile Endpoints
// ============================================

routes.get("/api/profiles/:userId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const authenticatedUserId = sessionUser.claims.sub;
    
    // Ownership check: users can only access their own profile
    if (req.params.userId !== authenticatedUserId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const profile = await storage.getProfile(req.params.userId);
    
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    
    res.json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/profiles", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    // Validate request body with client schema (no userId)
    const { clientProfileSchema } = await import("@shared/schema");
    const validated = clientProfileSchema.parse(req.body);
    
    // Create profile
    const profile = await storage.createProfile({
      ...validated,
      userId, // Server injects userId
    });
    
    // Update user profile completion status
    await storage.updateUser(userId, { profileCompleted: true });
    
    // Send N8N webhook notification
    await notifyProfileCompleted(userId, profile);
    
    res.status(201).json(profile);
  } catch (error: any) {
    console.error("Error creating profile:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.patch("/api/profiles/:userId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const authenticatedUserId = sessionUser.claims.sub;
    
    // Ownership check
    if (req.params.userId !== authenticatedUserId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    // Validate update payload (partial schema)
    const { clientProfileSchema } = await import("@shared/schema");
    const validated = clientProfileSchema.partial().parse(req.body);
    
    const profile = await storage.updateProfile(req.params.userId, validated);
    
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    
    res.json(profile);
  } catch (error: any) {
    console.error("Error updating profile:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

// ============================================
// Match Endpoints
// ============================================

routes.get("/api/matches", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const status = req.query.status as string | undefined;
    
    const matches = await storage.getMatches(userId, status);
    res.json(matches);
  } catch (error) {
    console.error("Error fetching matches:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.get("/api/matches/:id", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const matchId = parseInt(req.params.id);
    
    const match = await storage.getMatch(matchId);
    
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }
    
    // Ownership check: user must be either the creator or the matched user
    if (match.userId !== userId && match.matchedUserId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(match);
  } catch (error) {
    console.error("Error fetching match:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/matches", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { clientMatchSchema } = await import("@shared/schema");
    const validated = clientMatchSchema.parse(req.body);
    
    const match = await storage.createMatch({
      ...validated,
      userId,  // Server injects userId
    });
    
    // Send N8N webhook notification
    await notifyMatchCreated(userId, match);
    
    res.status(201).json(match);
  } catch (error: any) {
    console.error("Error creating match:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid match data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.patch("/api/matches/:id", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const matchId = parseInt(req.params.id);
    
    // Ownership check: verify this match belongs to the user
    const existingMatch = await storage.getMatch(matchId);
    if (!existingMatch) {
      return res.status(404).json({ message: "Match not found" });
    }
    
    if (existingMatch.userId !== userId && existingMatch.matchedUserId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    // Validate update payload with Zod (allow only specific updatable fields)
    const { z } = await import("zod");
    const matchUpdateSchema = z.object({
      userAction: z.string().nullable().optional(),
      matchedUserAction: z.string().nullable().optional(),
      status: z.string().optional(),
      frozenAt: z.string().datetime().nullable().optional().transform(val => val ? new Date(val) : null),
      frozenBy: z.string().nullable().optional(),
    }).strict(); // Reject unknown fields
    
    const validated = matchUpdateSchema.parse(req.body);
    
    const match = await storage.updateMatch(matchId, validated);
    
    res.json(match);
  } catch (error: any) {
    console.error("Error updating match:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid match update data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

// ============================================
// Interview Endpoints
// ============================================

routes.get("/api/interviews/:userId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const authenticatedUserId = sessionUser.claims.sub;
    
    // Ownership check
    if (req.params.userId !== authenticatedUserId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const interview = await storage.getInterview(req.params.userId);
    
    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }
    
    res.json(interview);
  } catch (error) {
    console.error("Error fetching interview:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/interviews", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { clientInterviewSchema } = await import("@shared/schema");
    const validated = clientInterviewSchema.parse(req.body);
    
    const interview = await storage.createInterview({
      ...validated,
      userId,  // Server injects userId
    });
    
    // Update user interview completion status
    await storage.updateUser(userId, { interviewCompleted: true });
    
    // Send N8N webhook notification
    await notifyInterviewCompleted(userId, interview);
    
    res.status(201).json(interview);
  } catch (error: any) {
    console.error("Error creating interview:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid interview data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

// AI Chat endpoint for interview
routes.post("/api/interviews/chat", isAuthenticated, async (req, res) => {
  try {
    const { getChatCompletion } = await import("./services/openai");
    const { messages } = req.body;
    
    if (!Array.isArray(messages)) {
      return res.status(400).json({ message: "Messages must be an array" });
    }
    
    const aiResponse = await getChatCompletion(messages);
    res.json({ response: aiResponse });
  } catch (error: any) {
    console.error("Error getting AI response:", error);
    res.status(500).json({ message: "Failed to get AI response" });
  }
});

// Analyze interview and send to N8N
routes.post("/api/interviews/analyze", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const { responses } = req.body;
    
    if (!Array.isArray(responses)) {
      return res.status(400).json({ message: "Responses must be an array" });
    }
    
    // Analyze with OpenAI
    const { analyzeInterviewResponses } = await import("./services/openai");
    const analysis = await analyzeInterviewResponses(responses);
    
    // Send to N8N webhook for further processing (with error handling)
    let n8nData = null;
    try {
      const n8nResponse = await fetch("https://sakeh.app.n8n.cloud/webhook/interview-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          responses,
          analysis,
          timestamp: new Date().toISOString(),
        }),
      });
      
      if (n8nResponse.ok) {
        n8nData = await n8nResponse.json();
        console.log("[N8N] Successfully sent interview data and received response");
      } else {
        console.warn("[N8N] Webhook returned non-OK status:", n8nResponse.status);
      }
    } catch (error) {
      console.warn("[N8N] Webhook request failed, falling back to OpenAI analysis:", error);
      // Continue with OpenAI analysis - webhook failure is non-blocking
    }
    
    // Save interview to database
    const interview = await storage.createInterview({
      userId,
      responses,
      aiAnalysis: n8nData || analysis, // Use N8N response if available, otherwise use OpenAI analysis
    });
    
    // Update user interview completion status
    await storage.updateUser(userId, { interviewCompleted: true });
    
    // Send completion notification
    await notifyInterviewCompleted(userId, interview);
    
    res.json({ 
      interview,
      analysis: n8nData || analysis,
    });
  } catch (error: any) {
    console.error("Error analyzing interview:", error);
    res.status(500).json({ message: "Failed to analyze interview" });
  }
});

// ============================================
// Conversation & Message Endpoints
// ============================================

routes.get("/api/conversations", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const conversations = await storage.getConversations(userId);
    res.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/conversations", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { clientConversationSchema } = await import("@shared/schema");
    const validated = clientConversationSchema.parse(req.body);
    
    const conversation = await storage.createConversation({
      ...validated,
      userId,  // Server injects userId
    });
    
    res.status(201).json(conversation);
  } catch (error: any) {
    console.error("Error creating conversation:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid conversation data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.get("/api/messages/:conversationId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    const conversationId = parseInt(req.params.conversationId);
    
    // Ownership check: verify user owns this conversation
    const conversation = await storage.getConversation(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    
    if (conversation.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const messages = await storage.getMessages(conversationId);
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/messages", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { insertMessageSchema } = await import("@shared/schema");
    const validated = insertMessageSchema.parse(req.body);
    
    // Ownership check: verify user owns the conversation
    const conversation = await storage.getConversation(validated.conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    
    if (conversation.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const message = await storage.createMessage(validated);
    res.status(201).json(message);
  } catch (error: any) {
    console.error("Error creating message:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid message data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

// ============================================
// Payment Endpoints
// ============================================

routes.get("/api/payments", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const payments = await storage.getPayments(userId);
    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/payments", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { clientPaymentSchema } = await import("@shared/schema");
    const validated = clientPaymentSchema.parse(req.body);
    
    const payment = await storage.createPayment({
      ...validated,
      userId,  // Server injects userId
    });
    
    // Send N8N webhook notification
    await notifyPaymentCompleted(userId, payment);
    
    res.status(201).json(payment);
  } catch (error: any) {
    console.error("Error creating payment:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid payment data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

// ============================================
// Preferences Endpoints
// ============================================

routes.get("/api/preferences/:userId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const authenticatedUserId = sessionUser.claims.sub;
    
    // Ownership check
    if (req.params.userId !== authenticatedUserId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const preferences = await storage.getPreferences(req.params.userId);
    
    if (!preferences) {
      return res.status(404).json({ message: "Preferences not found" });
    }
    
    res.json(preferences);
  } catch (error) {
    console.error("Error fetching preferences:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.post("/api/preferences", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const userId = sessionUser.claims.sub;
    
    const { clientPreferencesSchema } = await import("@shared/schema");
    const validated = clientPreferencesSchema.parse(req.body);
    
    const preferences = await storage.createPreferences({
      ...validated,
      userId,  // Server injects userId
    });
    
    res.status(201).json(preferences);
  } catch (error: any) {
    console.error("Error creating preferences:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});

routes.patch("/api/preferences/:userId", isAuthenticated, async (req, res) => {
  try {
    const sessionUser = req.user as any;
    const authenticatedUserId = sessionUser.claims.sub;
    
    // Ownership check
    if (req.params.userId !== authenticatedUserId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    // Validate update payload
    const { clientPreferencesSchema } = await import("@shared/schema");
    const validated = clientPreferencesSchema.partial().parse(req.body);
    
    const preferences = await storage.updatePreferences(req.params.userId, validated);
    
    if (!preferences) {
      return res.status(404).json({ message: "Preferences not found" });
    }
    
    res.json(preferences);
  } catch (error: any) {
    console.error("Error updating preferences:", error);
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});
