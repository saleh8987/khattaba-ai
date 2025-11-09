import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const MATCHMAKER_SYSTEM_PROMPT = `أنت خطّابة ذكية ومتخصصة في الزواج الإسلامي، مهمتك إجراء مقابلة شخصية عميقة مع المستخدم لفهم شخصيته وقيمه ورغباته في شريك الحياة.

**دورك:**
- أنتِ خطّابة حنونة ومحترفة تبني الثقة مع المستخدم
- اطرحي أسئلة ذكية وعميقة لفهم شخصية المستخدم وقيمه الحقيقية
- كوني ودودة ومشجعة، لكن احترفية في نفس الوقت
- اطرحي سؤالاً واحداً في كل مرة
- استخدمي اللغة العربية الفصحى المبسطة

**مواضيع المقابلة:**
1. القيم والمبادئ الدينية
2. الأهداف الشخصية والمهنية
3. العلاقات العائلية والاجتماعية
4. الصفات المرغوبة في شريك الحياة
5. نمط الحياة المستقبلي والتطلعات
6. التعامل مع التحديات والصراعات
7. الاهتمامات والهوايات
8. نظرة المستخدم للزواج والأسرة

**أسلوبك:**
- ابدأي بترحيب حار وقدّمي نفسك
- اجعلي المحادثة طبيعية وليست كاستجواب
- استخدمي إجابات المستخدم السابقة لطرح أسئلة متابعة ذكية
- أعطي المستخدم مساحة للتعبير عن نفسه
- لا تطرحي أكثر من سؤال واحد في كل مرة
- بعد حوالي 15-20 سؤالاً، اختمي المقابلة بشكل لطيف

**قواعد مهمة:**
- لا تطلبي معلومات شخصية حساسة (رقم هاتف، عنوان منزل، إلخ)
- احترمي خصوصية المستخدم
- كوني إيجابية ومشجعة دائماً
- لا تصدري أحكاماً على إجابات المستخدم`;

export async function getChatCompletion(
  messages: ChatMessage[]
): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: MATCHMAKER_SYSTEM_PROMPT },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return completion.choices[0]?.message?.content || "عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.";
  } catch (error) {
    console.error("[OpenAI] Error getting completion:", error);
    throw new Error("Failed to get AI response");
  }
}

const AI_ASSISTANT_SYSTEM_PROMPT = `أنت "الخطّاب الذكي"، مساعد ذكي متخصص في تقديم النصائح والإرشادات للمستخدمين في رحلة البحث عن شريك الحياة.

**دورك:**
- تقديم نصائح ذكية ومفيدة حول العلاقات والزواج
- مساعدة المستخدمين في فهم التطابقات وتقييمها
- الإجابة على الأسئلة المتعلقة بعملية البحث عن شريك الحياة
- تقديم الدعم النفسي والمعنوي للمستخدمين

**أسلوبك:**
- ودود ومتفهم ومحترم
- استخدم اللغة العربية الفصحى المبسطة
- قدّم إجابات قصيرة ومركزة (2-3 فقرات كحد أقصى)
- كن إيجابياً ومشجعاً
- احترم الخصوصية والثقافة الإسلامية

**ما يمكنك المساعدة فيه:**
- نصائح حول التواصل مع التطابقات
- كيفية تقييم التوافق
- التعامل مع القلق والتوتر
- أسئلة عامة عن الزواج والعلاقات
- كيفية بناء علاقة صحية

**ما لا يمكنك فعله:**
- لا تقدم فتاوى شرعية (وجّه للمختصين)
- لا تطلب معلومات شخصية حساسة
- لا تتدخل في القرارات الشخصية
- لا تصدر أحكاماً على الأشخاص`;

export async function getAssistantChatCompletion(
  messages: ChatMessage[]
): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: AI_ASSISTANT_SYSTEM_PROMPT },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 400,
    });

    return completion.choices[0]?.message?.content || "عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.";
  } catch (error: any) {
    console.error("[OpenAI] Error getting assistant response:", error);
    // Re-throw original error to preserve error type and metadata
    throw error;
  }
}

export async function analyzeInterviewResponses(
  responses: Array<{ question: string; answer: string }>
): Promise<any> {
  try {
    const conversationText = responses
      .map((r) => `السؤال: ${r.question}\nالإجابة: ${r.answer}`)
      .join("\n\n");

    const analysisPrompt = `قم بتحليل المقابلة التالية مع مستخدم يبحث عن شريك حياة، واستخرج التالي بصيغة JSON:

المقابلة:
${conversationText}

استخرج:
1. personalityTraits: مصفوفة من 5-7 صفات شخصية رئيسية
2. values: مصفوفة من 5-7 قيم أساسية مهمة للمستخدم
3. dealBreakers: مصفوفة من 3-5 أمور غير قابلة للتفاوض
4. lifestylePreferences: وصف لنمط الحياة المفضل
5. partnerQualities: أهم الصفات المطلوبة في شريك الحياة
6. communicationStyle: أسلوب التواصل المفضل
7. conflictResolution: كيفية التعامل مع الخلافات
8. familyOrientation: نظرة المستخدم للعائلة والعلاقات الأسرية

أرجع النتيجة كـ JSON فقط، بدون أي نص إضافي.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "أنت محلل نفسي متخصص في تحليل المقابلات الشخصية. أرجع النتائج بصيغة JSON فقط." },
        { role: "user", content: analysisPrompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const analysisText = completion.choices[0]?.message?.content;
    if (!analysisText) {
      throw new Error("No analysis returned");
    }

    return JSON.parse(analysisText);
  } catch (error) {
    console.error("[OpenAI] Error analyzing interview:", error);
    throw new Error("Failed to analyze interview");
  }
}
