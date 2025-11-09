import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle, XCircle, Send } from "lucide-react";

export default function TestN8N() {
  const [isTesting, setIsTesting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const testWebhook = async () => {
    setIsTesting(true);
    setResult(null);

    try {
      const response = await fetch("/api/webhooks/test-n8n", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      const data = await response.json();
      
      setResult({
        success: response.ok,
        data: data
      });

      if (response.ok) {
        toast({
          title: "✅ نجح الإرسال",
          description: "تم إرسال webhook لـ n8n بنجاح",
        });
      } else {
        toast({
          title: "❌ فشل الإرسال",
          description: data.message || "حدث خطأ",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      setResult({
        success: false,
        data: { error: error.message }
      });
      
      toast({
        title: "❌ خطأ في الاتصال",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">اختبار N8N Webhooks</h1>
          <p className="text-lg text-muted-foreground">
            اختبر اتصال التطبيق مع N8N workflow automation
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>🔗 معلومات الـ Webhook</CardTitle>
            <CardDescription>
              Webhook URL: https://sakeh.app.n8n.cloud/webhook/interview-webhook
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-accent/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">الأحداث المدعومة:</p>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>✅ interview_completed - عند إكمال المقابلة</li>
                <li>✅ profile_completed - عند إكمال الملف الشخصي</li>
                <li>⏳ match_created - عند إنشاء تطابق</li>
                <li>⏳ payment_completed - عند اكتمال الدفع</li>
              </ul>
            </div>

            <Button
              onClick={testWebhook}
              disabled={isTesting}
              size="lg"
              className="w-full"
              data-testid="button-test-webhook"
            >
              {isTesting ? (
                <>
                  <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <Send className="ml-2 h-5 w-5" />
                  اختبر الـ Webhook الآن
                </>
              )}
            </Button>

            {result && (
              <div className={`rounded-lg p-4 space-y-2 ${
                result.success 
                  ? 'bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : 'bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
              }`}>
                <div className="flex items-center gap-2">
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                  <p className="font-medium">
                    {result.success ? 'تم الإرسال بنجاح' : 'فشل الإرسال'}
                  </p>
                </div>
                
                <details className="text-sm">
                  <summary className="cursor-pointer font-medium mb-2">
                    عرض التفاصيل الكاملة
                  </summary>
                  <pre className="bg-background/50 p-3 rounded overflow-x-auto text-xs">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>📋 كيفية الاختبار العملي</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="border-r-4 border-primary pr-4">
                <h3 className="font-semibold mb-1">1. اختبار Profile Completed</h3>
                <p className="text-sm text-muted-foreground">
                  سجل دخول بحساب جديد → أكمل الملف الشخصي (7 خطوات) → سيُرسل webhook تلقائياً
                </p>
              </div>

              <div className="border-r-4 border-primary pr-4">
                <h3 className="font-semibold mb-1">2. اختبار Interview Completed</h3>
                <p className="text-sm text-muted-foreground">
                  أكمل المقابلة الصوتية (15 سؤال) → سيُرسل webhook مع التحليل الكامل
                </p>
              </div>

              <div className="border-r-4 border-muted pr-4">
                <h3 className="font-semibold mb-1 text-muted-foreground">3. Match/Payment (قريباً)</h3>
                <p className="text-sm text-muted-foreground">
                  سيتم إرسال webhooks عند إنشاء تطابقات والدفع
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔄 استقبال الردود من N8N</CardTitle>
            <CardDescription>
              يمكن لـ N8N إرسال تحليل محسّن للتطبيق
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-accent/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">Endpoint الاستقبال:</p>
              <code className="text-xs bg-background/50 px-2 py-1 rounded">
                POST /api/save-profile
              </code>
              
              <p className="text-sm text-muted-foreground mt-3">
                يمكن لـ N8N إرسال تحليل محسّن بعد معالجة بيانات المقابلة
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="bg-accent/30 rounded-lg p-6 text-center">
          <p className="text-sm text-muted-foreground">
            💡 راقب سجلات السيرفر (Server Logs) لرؤية رسائل [N8N] بعد كل webhook
          </p>
        </div>
      </div>
    </div>
  );
}
