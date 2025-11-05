import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, CheckCircle, AlertCircle, Sparkles, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function VideoInterview() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [interviewStatus, setInterviewStatus] = useState<"pending" | "completed" | "processing">("pending");

  useEffect(() => {
    // Check if user has already completed the interview
    if (user?.interviewCompleted) {
      setInterviewStatus("completed");
    }
  }, [user]);

  // VideoAsk configuration
  const videoAskId = "YOUR_VIDEOASK_ID"; // سيتم تحديثه من لوحة VideoAsk
  const videoAskUrl = `https://www.videoask.com/${videoAskId}`;
  
  // Pass userId as metadata to track responses
  const embedUrl = user?.id 
    ? `${videoAskUrl}?metadata[userId]=${user.id}&metadata[email]=${user.email}`
    : videoAskUrl;

  const handleSkipToTextInterview = () => {
    setLocation("/interview");
  };

  const handleContinue = () => {
    setLocation("/dashboard");
  };

  if (interviewStatus === "completed") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">تم إكمال المقابلة بنجاح</h1>
            <p className="text-lg text-muted-foreground">
              شكراً لك على إكمال المقابلة بالفيديو. نحن الآن نحلل إجاباتك بعمق.
            </p>
          </div>
          <div className="bg-accent/50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">ما التالي؟</p>
            <p className="text-sm text-muted-foreground">
              سيتم تحليل المقابلة بواسطة الذكاء الاصطناعي وسنرسل لك إشعاراً عند اكتمال التحليل.
              يمكنك الآن استكشاف التطابقات المقترحة.
            </p>
          </div>
          <Button onClick={handleContinue} size="lg" className="w-full" data-testid="button-continue-to-dashboard">
            استكشاف التطابقات
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Video className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold" data-testid="text-video-interview-title">المقابلة بالفيديو</h1>
                <p className="text-sm text-muted-foreground">دعنا نتعرف عليك بشكل أفضل</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="p-6 mb-6 bg-primary/5 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">لماذا المقابلة بالفيديو؟</h2>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>نحلل نبرة صوتك وأسلوب تواصلك لفهم شخصيتك بشكل أعمق</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>لغة الجسد تساعدنا في تقييم مدى صدقك وثقتك بنفسك</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>نستخدم الذكاء الاصطناعي لتحليل كل جوانب المقابلة بشكل موضوعي</span>
                </li>
              </ul>
              <div className="pt-2 border-t border-primary/20">
                <p className="text-sm font-medium text-primary">
                  نصيحة: تأكد من أن لديك إضاءة جيدة وصوت واضح للحصول على أفضل تحليل
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* VideoAsk Embed */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 p-6 text-center">
            <h3 className="text-2xl font-bold mb-2">ابدأ المقابلة الآن</h3>
            <p className="text-muted-foreground">ستستغرق المقابلة حوالي 10-15 دقيقة</p>
          </div>
          
          <div className="aspect-video bg-muted/30 relative overflow-hidden" data-testid="videoask-container">
            {videoAskId && videoAskId !== "YOUR_VIDEOASK_ID" ? (
              <iframe
                src={embedUrl}
                allow="camera; microphone; autoplay; encrypted-media;"
                className="w-full h-full absolute inset-0"
                style={{ border: 'none', minHeight: '600px' }}
                title="VideoAsk Interview"
                data-testid="videoask-iframe"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-center space-y-4 p-8">
                <div className="space-y-4">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
                  <div className="space-y-2">
                    <p className="font-medium">إعداد VideoAsk مطلوب</p>
                    <p className="text-sm text-muted-foreground">
                      يرجى إضافة معرف VideoAsk في الكود لتفعيل المقابلة بالفيديو
                    </p>
                    <div className="pt-4">
                      <Button 
                        variant="outline" 
                        onClick={handleSkipToTextInterview}
                        data-testid="button-use-text-interview"
                      >
                        استخدم المقابلة النصية بدلاً من ذلك
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Alternative Option */}
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground mb-3">
            لا تستطيع إجراء مقابلة بالفيديو الآن؟
          </p>
          <Button 
            variant="outline" 
            onClick={handleSkipToTextInterview}
            data-testid="button-skip-to-text"
          >
            تفضل المقابلة النصية بدلاً من ذلك
          </Button>
        </div>

        {/* Privacy Notice */}
        <Card className="mt-6 p-4 bg-muted/50">
          <p className="text-xs text-muted-foreground text-center">
            جميع المقابلات محمية ومشفرة. نحن نحترم خصوصيتك ولن يتم مشاركة الفيديو مع أي طرف ثالث.
          </p>
        </Card>
      </div>
    </div>
  );
}
