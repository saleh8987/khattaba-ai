# 🎥 VideoAsk Integration Guide

## Overview

الخطّابة الذكية تستخدم VideoAsk لإجراء مقابلات فيديو تفاعلية مع المستخدمين. هذا يوفر تحليلاً أعمق للشخصية من خلال:
- تحليل نبرة الصوت
- تحليل لغة الجسد
- تحليل تعبيرات الوجه
- استخراج النص من الفيديو (Transcription)

---

## 🔄 Workflow Architecture

```
┌──────────────────┐
│  1. User         │
│  completes       │ → Redirected to /video-interview
│  profile         │
└──────────────────┘
         ↓
┌──────────────────┐
│  2. VideoAsk     │
│  Interview       │ → User records video answers
│  Page            │   (embedded or external link)
└──────────────────┘
         ↓
┌──────────────────┐
│  3. VideoAsk     │
│  processes       │ → Transcription + metadata
│  video           │
└──────────────────┘
         ↓
┌──────────────────┐
│  4. VideoAsk     │
│  sends webhook   │ → POST to n8n webhook
│  to n8n          │   https://sakeh.app.n8n.cloud/webhook/videoask-interview
└──────────────────┘
         ↓
┌──────────────────┐
│  5. n8n          │
│  processes       │ → OpenAI GPT-4 Vision analysis
│  video data      │   OpenAI Whisper transcription
│                  │   Personality extraction
└──────────────────┘
         ↓
┌──────────────────┐
│  6. n8n sends    │
│  results to      │ → POST to Replit endpoint
│  Replit          │   https://your-repl.replit.app/api/videoask-webhook
└──────────────────┘
         ↓
┌──────────────────┐
│  7. Replit       │
│  saves to        │ → interviews table + profiles table
│  PostgreSQL      │   user.interviewCompleted = true
└──────────────────┘
```

---

## 🛠 Setup Instructions

### 1. VideoAsk Configuration

#### Create VideoAsk Account
1. Go to https://www.videoask.com
2. Sign up or log in
3. Create a new VideoAsk

#### Design Interview Questions
Create questions in Arabic that explore:
- **القيم والمبادئ**: ما هي أهم القيم في حياتك؟
- **الأهداف المستقبلية**: كيف ترى نفسك بعد 5 سنوات؟
- **العلاقات الأسرية**: ما أهمية الأسرة بالنسبة لك؟
- **الصفات المطلوبة**: ما الصفات التي تبحث عنها في شريك الحياة؟
- **التعامل مع التحديات**: كيف تتعامل مع الخلافات؟

#### Get VideoAsk ID
1. In VideoAsk dashboard, open your interview
2. Copy the VideoAsk ID from the URL: `https://www.videoask.com/YOUR_VIDEOASK_ID`
3. Update in code: `client/src/pages/VideoInterview.tsx`
   ```typescript
   const videoAskId = "YOUR_VIDEOASK_ID";
   ```

#### Configure Webhook in VideoAsk
1. Go to **Connect** tab → **Webhooks**
2. Add webhook URL: `https://sakeh.app.n8n.cloud/webhook/videoask-interview`
3. Select event: **form_response_transcribed**
4. Click **Send test response** to verify

---

### 2. n8n Workflow Setup

#### Create n8n Workflow

1. **Webhook Trigger Node**:
   - URL: `https://sakeh.app.n8n.cloud/webhook/videoask-interview`
   - Method: POST
   - Response Mode: On Last Node

2. **Extract Data Node** (Set Node):
   - Extract userId from `{{ $json.data.metadata.userId }}`
   - Extract answers from `{{ $json.data.answers }}`
   - Extract video URLs
   - Extract transcriptions

3. **OpenAI Whisper Node** (HTTP Request):
   - URL: `https://api.openai.com/v1/audio/transcriptions`
   - Method: POST
   - Download video audio first
   - Send to Whisper for enhanced transcription

4. **GPT-4 Vision Analysis Node** (HTTP Request):
   - Analyze video frames for body language
   - Extract emotional cues
   - Evaluate confidence level

5. **GPT-4 Text Analysis Node** (HTTP Request):
   - Analyze transcription text
   - Extract personality traits
   - Identify values and deal-breakers

6. **Send to Replit Node** (HTTP Request):
   - URL: `https://your-repl.replit.app/api/videoask-webhook`
   - Method: POST
   - Headers:
     - `Content-Type: application/json`
     - `x-videoask-token: YOUR_SECRET_TOKEN` (required for authentication)
   - Body (use "JSON" mode in n8n):
   ```json
   {
     "userId": {{ $json.userId }},
     "videoUrl": {{ $json.videoUrl }},
     "thumbnailUrl": {{ $json.thumbnailUrl }},
     "transcription": {{ $json.enhancedTranscription }},
     "answers": {{ $json.answers }},
     "aiAnalysis": {{ $json.aiAnalysis }},
     "personalityTraits": {{ $json.traits }},
     "values": {{ $json.values }},
     "dealBreakers": {{ $json.dealBreakers }}
   }
   ```
   
   **Important**: 
   - Do NOT wrap field values in quotes (use JSON mode, not Expression mode)
   - `answers` must be an array of objects
   - All fields except `userId` are optional

---

### 3. Replit Endpoint

The endpoint `/api/videoask-webhook` is already implemented in `server/routes.ts`.

#### Endpoint Details:
- **URL**: `POST /api/videoask-webhook`
- **Authentication**: Required via `x-videoask-token` header
- **Required Headers**: 
  - `Content-Type: application/json`
  - `x-videoask-token: <secret_token>` (must match VIDEOASK_WEBHOOK_SECRET)
- **Required Fields**: `userId`
- **Optional Fields**: All other analysis data

#### Expected Payload:
```typescript
{
  userId: string;              // Required - user identifier
  videoUrl?: string;           // URL to video file
  thumbnailUrl?: string;       // URL to thumbnail
  transcription?: string;      // Full transcription text
  answers?: Array<{            // Individual Q&A pairs
    question: string;
    answer: string;
    transcription: string;
    media?: {
      url: string;
      duration: number;
    };
  }>;
  aiAnalysis?: object;         // Any AI analysis results
  personalityTraits?: object;  // Personality scores
  values?: string[];           // Extracted values
  dealBreakers?: string[];     // Extracted deal-breakers
}
```

#### Response:
```json
{
  "success": true,
  "message": "VideoAsk interview data processed successfully",
  "userId": "user-123",
  "interviewCompleted": true
}
```

---

## 📊 Data Flow Examples

### VideoAsk Webhook to n8n:
```json
{
  "event": "form_response_transcribed",
  "data": {
    "contact": {
      "id": "contact-abc123",
      "email": "user@example.com"
    },
    "answers": [
      {
        "question": "ما هي أهم القيم في حياتك؟",
        "answer": "video_url_here",
        "transcription": "أهم القيم عندي هي الأسرة والدين والاحترام...",
        "media": {
          "type": "video",
          "url": "https://cdn.videoask.com/...",
          "thumbnail": "https://cdn.videoask.com/.../thumb.jpg",
          "duration": 45
        }
      }
    ],
    "metadata": {
      "userId": "user-123",
      "email": "user@example.com"
    }
  }
}
```

### n8n to Replit:
```json
{
  "userId": "user-123",
  "videoUrl": "https://cdn.videoask.com/...",
  "thumbnailUrl": "https://cdn.videoask.com/.../thumb.jpg",
  "transcription": "Enhanced transcription with better accuracy...",
  "answers": [
    {
      "question": "ما هي أهم القيم في حياتك؟",
      "answer": "أهم القيم عندي هي الأسرة والدين والاحترام...",
      "videoUrl": "https://cdn.videoask.com/...",
      "duration": 45
    }
  ],
  "aiAnalysis": {
    "personalityType": "ISFJ",
    "emotionalIntelligence": 0.85,
    "communicationStyle": "thoughtful and measured",
    "bodyLanguageAnalysis": {
      "confidence": 0.8,
      "openness": 0.7,
      "engagement": 0.9
    }
  },
  "personalityTraits": {
    "openness": 0.7,
    "conscientiousness": 0.9,
    "extraversion": 0.5,
    "agreeableness": 0.8,
    "neuroticism": 0.3
  },
  "values": [
    "الأسرة",
    "الدين",
    "الاحترام",
    "الصدق",
    "التواصل"
  ],
  "dealBreakers": [
    "التدخين",
    "عدم الالتزام الديني",
    "الكذب"
  ]
}
```

---

## 🔒 Security Considerations

### Required: Webhook Secret Token
The webhook endpoint requires authentication using a secret token:

1. **Add to Replit Secrets** (REQUIRED):
   - Go to Replit Secrets panel
   - Key: `VIDEOASK_WEBHOOK_SECRET`
   - Value: Generate a random strong token (e.g., `openssl rand -hex 32`)

2. **Endpoint validates token automatically**:
   - Already implemented in `/api/videoask-webhook`
   - Returns 401 Unauthorized if token is missing or invalid
   - Prevents unauthorized POST requests

3. **Configure in n8n** (REQUIRED):
   - In HTTP Request node to Replit
   - Add header:
     - Name: `x-videoask-token`
     - Value: `YOUR_SECRET_TOKEN` (same as in Replit Secrets)

---

## 🧪 Testing

### Test VideoAsk Webhook:
```bash
curl -X POST http://localhost:5000/api/videoask-webhook \
  -H "Content-Type: application/json" \
  -H "x-videoask-token: YOUR_SECRET_TOKEN" \
  -d '{
    "userId": "test-user-123",
    "videoUrl": "https://example.com/video.mp4",
    "transcription": "Test transcription",
    "answers": [
      {
        "question": "Test question",
        "answer": "Test answer"
      }
    ],
    "personalityTraits": {
      "openness": 0.8
    },
    "values": ["family", "religion"],
    "dealBreakers": ["smoking"]
  }'
```

**Note**: Replace `YOUR_SECRET_TOKEN` with the actual value from Replit Secrets

Expected response:
```json
{
  "success": true,
  "message": "VideoAsk interview data processed successfully",
  "userId": "test-user-123",
  "interviewCompleted": true
}
```

---

## 📝 Frontend Implementation

### Embed VideoAsk (Option 1):
```typescript
<iframe
  src={`https://www.videoask.com/${videoAskId}?metadata[userId]=${userId}`}
  allow="camera; microphone; autoplay; encrypted-media;"
  width="100%"
  height="600px"
  style={{ border: 'none' }}
></iframe>
```

### External Link (Option 2):
```typescript
<a 
  href={`https://www.videoask.com/${videoAskId}?metadata[userId]=${userId}`}
  target="_blank"
  rel="noopener noreferrer"
>
  ابدأ المقابلة
</a>
```

---

## 🎯 Best Practices

1. **Video Download**: Download videos from VideoAsk within 7 days (URLs expire)
2. **Transcription Quality**: Use OpenAI Whisper for better Arabic transcription
3. **Error Handling**: Always provide fallback to text interview
4. **User Experience**: Show progress indicators during processing
5. **Privacy**: Inform users that videos are analyzed by AI
6. **Storage**: Store video URLs in database for future reference

---

## 🔧 Troubleshooting

### VideoAsk webhook not firing:
- Check webhook URL in VideoAsk dashboard
- Verify event is set to `form_response_transcribed`
- Test with "Send test response" button

### n8n not receiving data:
- Check n8n workflow is activated
- Verify webhook URL is correct
- Check n8n execution logs

### Replit not saving data:
- Check server logs for errors
- Verify userId is being sent correctly
- Check PostgreSQL database connection

---

## 📚 Resources

- VideoAsk API Docs: https://developers.videoask.com
- VideoAsk Webhooks Guide: https://www.videoask.com/help/integrations/360040020991-add-webhooks-to-your-videoasks
- n8n Documentation: https://docs.n8n.io
- OpenAI Whisper API: https://platform.openai.com/docs/guides/speech-to-text

---

## ✅ Checklist

Before going live:
- [ ] VideoAsk account created and interview configured
- [ ] Webhook configured in VideoAsk pointing to n8n
- [ ] n8n workflow created and activated
- [ ] **VIDEOASK_WEBHOOK_SECRET added to Replit Secrets** (CRITICAL)
- [ ] **n8n configured with x-videoask-token header** (CRITICAL)
- [ ] Replit endpoint tested and working with authentication
- [ ] Frontend page displays VideoAsk correctly
- [ ] User flow tested end-to-end
- [ ] Error handling implemented
- [ ] Privacy notice added to UI
- [ ] Database schema supports video data
- [ ] Video URLs stored for reference
