# N8N Webhook Integration - الخطّابة الذكية

## Overview
The application automatically sends events to N8N workflow automation to trigger downstream tasks like notifications, Google Sheets updates, Slack messages, CRM updates, etc.

## Webhook Endpoint
```
https://sakeh.app.n8n.cloud/webhook-test/interview-webhook
```

## Testing the Integration

### Manual Test Endpoint
You can test the N8N webhook at any time using:

**Endpoint:** `POST /api/webhooks/test-n8n`  
**Authentication:** Required (Replit Auth)

**Example Request:**
```bash
curl -X POST https://your-app.replit.app/api/webhooks/test-n8n \
  -H "Content-Type: application/json" \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" \
  -d '{
    "customField": "test value",
    "additionalData": "any data you want"
  }'
```

**Example Response:**
```json
{
  "success": true,
  "message": "Webhook sent to N8N successfully",
  "webhookUrl": "https://sakeh.app.n8n.cloud/webhook-test/interview-webhook"
}
```

## Event Payload Structure

All events sent to N8N follow this standard format:

```typescript
{
  event: "interview_completed" | "match_created" | "payment_completed" | "profile_completed",
  timestamp: "2024-11-05T12:00:00.000Z",
  userId: "user-uuid",
  data: {
    // Event-specific data
  }
}
```

## Supported Events

### 1. Interview Completed
**Trigger:** When a user completes the AI interview
```typescript
{
  event: "interview_completed",
  timestamp: "2024-11-05T12:00:00.000Z",
  userId: "abc-123",
  data: {
    responses: [...],        // Array of Q&A pairs
    aiAnalysis: {...},       // AI personality analysis
    completedAt: "2024-11-05T12:00:00.000Z"
  }
}
```

### 2. Match Created
**Trigger:** When the AI generates a new match for a user
```typescript
{
  event: "match_created",
  timestamp: "2024-11-05T12:00:00.000Z",
  userId: "abc-123",
  data: {
    matchId: 42,
    matchedUserId: "xyz-789",
    compatibilityScore: 92,
    aiReasoning: "توافق ممتاز في القيم..."
  }
}
```

### 3. Payment Completed
**Trigger:** When a user successfully pays to unlock contact info (49 SAR)
```typescript
{
  event: "payment_completed",
  timestamp: "2024-11-05T12:00:00.000Z",
  userId: "abc-123",
  data: {
    paymentId: 5,
    amount: "49.00",
    currency: "SAR",
    matchId: 42
  }
}
```

### 4. Profile Completed
**Trigger:** When a user finishes setting up their profile
```typescript
{
  event: "profile_completed",
  timestamp: "2024-11-05T12:00:00.000Z",
  userId: "abc-123",
  data: {
    age: 29,
    city: "الرياض",
    occupation: "مهندس برمجيات",
    religiosity: "ملتزم"
  }
}
```

## Implementation Details

### Backend Integration
Located in: `server/webhooks/n8n.ts`

The webhook service provides:
- `sendToN8N(payload)` - Generic function to send any event
- `notifyInterviewCompleted(userId, data)` - Interview event helper
- `notifyMatchCreated(userId, data)` - Match event helper
- `notifyPaymentCompleted(userId, data)` - Payment event helper
- `notifyProfileCompleted(userId, data)` - Profile event helper

### Error Handling
- Webhook failures are logged but **do not break** the main application flow
- Failed webhooks are logged to console with `[N8N]` prefix
- Network timeouts or N8N downtime won't affect user experience

### When Webhooks Are Triggered

The webhooks are automatically called when:

1. **Profile Completed** → `POST /api/profiles`
2. **Interview Completed** → `POST /api/interviews`
3. **Match Created** → AI matching algorithm runs
4. **Payment Completed** → Stripe webhook confirms payment

## Setting Up N8N Workflows

In your N8N workflow:

1. **Webhook Trigger Node**
   - Method: POST
   - Path: `/webhook-test/interview-webhook`
   - Response Code: 200

2. **Parse Incoming Data**
   ```javascript
   const event = $json.event;
   const userId = $json.userId;
   const data = $json.data;
   ```

3. **Switch Node** (Route based on event type)
   - Route 1: `event === "interview_completed"`
   - Route 2: `event === "match_created"`
   - Route 3: `event === "payment_completed"`
   - Route 4: `event === "profile_completed"`

4. **Add Your Actions**
   - Send Slack notification
   - Update Google Sheets
   - Send email via Gmail
   - Update CRM
   - Send WhatsApp message
   - etc.

## Example N8N Workflows

### Example 1: Notify Admin on New Interview
```
Webhook → Filter (event=interview_completed) → Slack Message
```

### Example 2: Log Match to Google Sheets
```
Webhook → Filter (event=match_created) → Google Sheets (Append Row)
```

### Example 3: Send Email on Payment
```
Webhook → Filter (event=payment_completed) → Gmail (Send Email)
```

## Security Notes

- The webhook URL is public but only your app knows it
- Consider adding a secret token header in production
- All events include `userId` for tracking
- Sensitive data (passwords, tokens) is never sent

## Monitoring

Check your application logs for webhook activity:
```
[N8N] Event sent successfully: interview_completed for user abc-123
[N8N] Webhook error: Network timeout
```

## Future Enhancements

Consider adding:
- Webhook signature verification (HMAC)
- Retry logic for failed webhooks
- Webhook queue for reliability
- Multiple webhook endpoints for different events
- Webhook delivery logs in database

---

**Ready to use!** The N8N integration is live and will automatically trigger when users complete profiles, interviews, get matched, or make payments.
