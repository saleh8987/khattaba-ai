# اختبار تكامل N8N

## معلومات الـ Webhook

**URL الأساسي**: `https://sakeh.app.n8n.cloud/webhook/interview-webhook`

## الأحداث المدعومة

التطبيق يرسل 4 أنواع من الأحداث:

### 1. ✅ إكمال الملف الشخصي (Profile Completed)
```json
{
  "event": "profile_completed",
  "timestamp": "2024-01-15T10:30:00Z",
  "userId": "user-123",
  "data": {
    "age": 28,
    "city": "جدة",
    "occupation": "مهندس برمجيات",
    "religiosity": "متدين"
  }
}
```

### 2. 🎙️ إكمال المقابلة (Interview Completed)
```json
{
  "event": "interview_completed",
  "timestamp": "2024-01-15T10:30:00Z",
  "userId": "user-123",
  "data": {
    "responses": ["إجابة 1", "إجابة 2"],
    "aiAnalysis": {
      "personality": "...",
      "values": ["الصدق", "الأمانة"],
      "dealBreakers": ["التدخين"]
    },
    "completedAt": "2024-01-15T10:30:00Z"
  }
}
```

### 3. 💕 إنشاء تطابق (Match Created)
```json
{
  "event": "match_created",
  "timestamp": "2024-01-15T10:30:00Z",
  "userId": "user-123",
  "data": {
    "matchId": "match-456",
    "matchedUserId": "user-789",
    "compatibilityScore": 85,
    "aiReasoning": "توافق عالي في القيم الدينية..."
  }
}
```

### 4. 💳 اكتمال الدفع (Payment Completed)
```json
{
  "event": "payment_completed",
  "timestamp": "2024-01-15T10:30:00Z",
  "userId": "user-123",
  "data": {
    "paymentId": "pay-789",
    "amount": 49,
    "currency": "SAR",
    "matchId": "match-456"
  }
}
```

---

## 🧪 طرق الاختبار

### الطريقة 1: باستخدام الـ Test Endpoint (الأسهل)

التطبيق يحتوي على endpoint خاص للاختبار:

```bash
# اختبار سريع (تحتاج تسجيل دخول أولاً)
POST /api/webhooks/test-n8n
```

**في المتصفح:**
1. سجل دخول للتطبيق
2. افتح Console في المتصفح (F12)
3. شغّل هذا الكود:

```javascript
fetch('/api/webhooks/test-n8n', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
})
.then(r => r.json())
.then(data => console.log('✅ نتيجة الاختبار:', data))
.catch(err => console.error('❌ خطأ:', err));
```

### الطريقة 2: اختبار عملي (حقيقي)

1. **اختبار Profile Completed:**
   - سجل دخول بحساب جديد
   - أكمل الملف الشخصي (الخطوات 7)
   - سيُرسل حدث `profile_completed` تلقائياً لـ n8n

2. **اختبار Interview Completed:**
   - أكمل المقابلة الصوتية (15 سؤال)
   - سيُرسل حدث `interview_completed` تلقائياً لـ n8n

3. **اختبار Match Created:**
   - سيتم إرساله عند إنشاء تطابق (لاحقاً)

4. **اختبار Payment Completed:**
   - سيتم إرساله عند الدفع لفتح معلومات الاتصال

### الطريقة 3: باستخدام cURL (مباشر)

```bash
curl -X POST https://sakeh.app.n8n.cloud/webhook/interview-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "test",
    "timestamp": "2024-01-15T10:30:00Z",
    "userId": "test-user",
    "data": {
      "message": "هذا اختبار من التطبيق"
    }
  }'
```

---

## 🔄 N8N Response Flow

التطبيق يدعم استقبال ردود محسّنة من n8n:

**Endpoint الاستقبال**: `POST /api/save-profile`

```json
{
  "userId": "user-123",
  "interviewId": "interview-456",
  "enhancedAnalysis": {
    "deeperInsights": "تحليل أعمق من n8n...",
    "recommendedMatches": ["user-789", "user-012"]
  },
  "personalityTraits": ["منفتح", "متعاون"],
  "values": ["الصدق", "الأمانة"],
  "dealBreakers": ["التدخين"]
}
```

---

## 📊 مراقبة Webhooks

### في سجلات التطبيق (Server Logs):

```bash
[N8N] Event sent successfully: interview_completed for user 49397605
[N8N] Received enhanced analysis for user: 49397605
[Voice Interview] Sent interview data to n8n for user: 49397605
```

### في n8n Dashboard:

1. افتح n8n workflow الخاص بك
2. اذهب لـ Executions
3. راقب الـ webhooks الواردة
4. تحقق من البيانات المستلمة

---

## ✅ الميزات المفعّلة حالياً

- ✅ Profile completion notifications
- ✅ Interview completion notifications  
- ✅ Enhanced AI analysis pipeline (n8n يستقبل ويرسل)
- ⏳ Match creation notifications (جاهز للتفعيل)
- ⏳ Payment completion notifications (جاهز للتفعيل)

---

## 🔐 أمان الـ Webhooks (اختياري)

يمكنك إضافة Token للأمان:

```typescript
// في server/routes.ts - سطر 47-50 (معطّل حالياً)
const authToken = req.headers['x-n8n-token'];
if (authToken !== process.env.N8N_WEBHOOK_SECRET) {
  return res.status(401).json({ success: false, message: "Unauthorized" });
}
```

لتفعيله:
1. أضف `N8N_WEBHOOK_SECRET` في Secrets
2. فعّل الكود المعطّل في `/api/save-profile`
3. أضف header في n8n requests
