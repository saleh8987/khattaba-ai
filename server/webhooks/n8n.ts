/**
 * N8N Webhook Integration
 * Sends events to N8N workflow automation
 */

const N8N_WEBHOOK_URL = "https://sakeh.app.n8n.cloud/webhook-test/interview-webhook";

export interface N8NEventPayload {
  event: "interview_completed" | "match_created" | "payment_completed" | "profile_completed";
  timestamp: string;
  userId: string;
  data: Record<string, any>;
}

export async function sendToN8N(payload: N8NEventPayload): Promise<void> {
  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`N8N webhook failed: ${response.statusText}`);
    }

    console.log(`[N8N] Event sent successfully: ${payload.event} for user ${payload.userId}`);
  } catch (error) {
    // Log error but don't throw - webhook failures shouldn't break the main flow
    console.error("[N8N] Webhook error:", error);
  }
}

/**
 * Helper functions for specific events
 */

export async function notifyInterviewCompleted(userId: string, interviewData: any) {
  await sendToN8N({
    event: "interview_completed",
    timestamp: new Date().toISOString(),
    userId,
    data: {
      responses: interviewData.responses,
      aiAnalysis: interviewData.aiAnalysis,
      completedAt: interviewData.completedAt,
    },
  });
}

export async function notifyMatchCreated(userId: string, matchData: any) {
  await sendToN8N({
    event: "match_created",
    timestamp: new Date().toISOString(),
    userId,
    data: {
      matchId: matchData.id,
      matchedUserId: matchData.matchedUserId,
      compatibilityScore: matchData.compatibilityScore,
      aiReasoning: matchData.aiReasoning,
    },
  });
}

export async function notifyPaymentCompleted(userId: string, paymentData: any) {
  await sendToN8N({
    event: "payment_completed",
    timestamp: new Date().toISOString(),
    userId,
    data: {
      paymentId: paymentData.id,
      amount: paymentData.amount,
      currency: paymentData.currency,
      matchId: paymentData.matchId,
    },
  });
}

export async function notifyProfileCompleted(userId: string, profileData: any) {
  await sendToN8N({
    event: "profile_completed",
    timestamp: new Date().toISOString(),
    userId,
    data: {
      age: profileData.age,
      city: profileData.city,
      occupation: profileData.occupation,
      religiosity: profileData.religiosity,
    },
  });
}
