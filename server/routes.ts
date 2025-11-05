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
// N8N Webhook Test Endpoint
// ============================================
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
// Placeholder endpoints - will be implemented with database in task 2
// Webhooks will be integrated when these are implemented
// ============================================

routes.get("/api/profiles/:userId", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/profiles", async (req, res) => {
  // TODO: When implemented, call notifyProfileCompleted() after successful profile creation
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/matches", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/matches/:id", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/interviews/:userId", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/interviews", async (req, res) => {
  // TODO: When implemented, call notifyInterviewCompleted() after successful interview submission
  // Example:
  // const interview = await storage.createInterview(data);
  // await notifyInterviewCompleted(userId, interview);
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/conversations", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/conversations", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/messages/:conversationId", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/messages", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/payments", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/payments", async (req, res) => {
  // TODO: When implemented, call notifyPaymentCompleted() after successful payment
  // Example:
  // const payment = await storage.createPayment(data);
  // await notifyPaymentCompleted(userId, payment);
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.get("/api/preferences/:userId", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});

routes.post("/api/preferences", async (req, res) => {
  res.status(501).json({ message: "Not implemented yet - database integration pending" });
});
