import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, CheckCircle, Loader2, AlertCircle, Phone, PhoneOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function InteractiveInterview() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [isInitializing, setIsInitializing] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [conversationUrl, setConversationUrl] = useState<string | null>(null);
  const [conversationData, setConversationData] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [totalQuestions] = useState(15);
  const [isCallActive, setIsCallActive] = useState(false);
  
  const dailyFrameRef = useRef<any>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!user) {
      setLocation("/");
      return;
    }

    // Check if already completed
    if (user.interviewCompleted) {
      return;
    }

    // Initialize Tavus conversation
    initializeTavusConversation();

    return () => {
      // Cleanup on unmount
      if (dailyFrameRef.current) {
        dailyFrameRef.current.destroy();
      }
    };
  }, [user]);

  const initializeTavusConversation = async () => {
    try {
      setIsInitializing(true);
      
      // Create Tavus conversation session via backend
      const response = await fetch("/api/tavus/create-conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          language: "ar"
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create Tavus conversation");
      }

      const { conversationUrl: url, conversationId } = await response.json();
      
      setConversationUrl(url);
      setIsConnected(true);
      
      toast({
        title: "تم الاتصال بنجاح",
        description: "المقابلة التفاعلية جاهزة للبدء",
      });

      console.log("Tavus conversation created:", conversationId);
      
    } catch (error: any) {
      console.error("Failed to initialize Tavus conversation:", error);
      toast({
        title: "خطأ في الاتصال",
        description: error.message || "فشل الاتصال بنظام المقابلة. يرجى المحاولة لاحقاً.",
        variant: "destructive",
      });
    } finally {
      setIsInitializing(false);
    }
  };

  const handleJoinCall = () => {
    setIsCallActive(true);
    
    // Listen for messages from Daily iframe
    window.addEventListener('message', handleDailyMessage);
  };

  const handleLeaveCall = async () => {
    setIsCallActive(false);
    
    // Save interview data
    await saveInterview();
    
    // Cleanup
    window.removeEventListener('message', handleDailyMessage);
    if (dailyFrameRef.current) {
      dailyFrameRef.current.destroy();
    }
  };

  const handleDailyMessage = (event: MessageEvent) => {
    // Handle messages from Daily.co iframe
    if (event.data && event.data.type === 'transcript') {
      const { text, speaker } = event.data;
      
      // Store conversation data
      if (speaker === 'user') {
        // User spoke
        setConversationData(prev => [
          ...prev,
          {
            type: 'answer',
            text,
            timestamp: new Date().toISOString()
          }
        ]);
      } else {
        // Avatar spoke (question)
        setConversationData(prev => [
          ...prev,
          {
            type: 'question',
            text,
            timestamp: new Date().toISOString()
          }
        ]);
        setCurrentQuestion(prev => prev + 1);
      }
    }
  };

  const saveInterview = async () => {
    try {
      const response = await fetch("/api/tavus/save-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationData
        })
      });

      if (!response.ok) {
        throw new Error("Failed to save interview");
      }

      toast({
        title: "تم حفظ المقابلة",
        description: "سيتم تحليل إجاباتك وإرسالها للمعالجة",
      });

      // Redirect to dashboard
      setTimeout(() => {
        setLocation("/dashboard");
      }, 2000);

    } catch (error) {
      console.error("Failed to save interview:", error);
      toast({
        title: "خطأ",
        description: "فشل حفظ المقابلة",
        variant: "destructive",
      });
    }
  };

  const handleSkipToTextInterview = () => {
    setLocation("/interview");
  };

  const handleComplete = () => {
    setLocation("/dashboard");
  };

  if (user?.interviewCompleted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">تم إكمال المقابلة بنجاح</h1>
            <p className="text-lg text-muted-foreground">
              شكراً لك على إكمال المقابلة التفاعلية. نحن الآن نحلل إجاباتك بعمق.
            </p>
          </div>
          <div className="bg-accent/50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">ما التالي؟</p>
            <p className="text-sm text-muted-foreground">
              سيتم تحليل المقابلة بواسطة الذكاء الاصطناعي وسنرسل لك إشعاراً عند اكتمال التحليل.
              يمكنك الآن استكشاف التطابقات المقترحة.
            </p>
          </div>
          <Button onClick={handleComplete} size="lg" className="w-full" data-testid="button-continue-to-dashboard">
            استكشاف التطابقات
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Video className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold" data-testid="text-interactive-interview-title">
                  المقابلة التفاعلية مع الأفاتار الذكي
                </h1>
                <p className="text-sm text-muted-foreground">
                  محادثة مباشرة مع محاور افتراضي
                </p>
              </div>
            </div>
            
            {/* Progress */}
            {isCallActive && (
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${(currentQuestion / totalQuestions) * 100}%` }}
                    data-testid="progress-interview"
                  />
                </div>
                <span className="text-sm text-muted-foreground">
                  {currentQuestion}/{totalQuestions}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Instructions Card */}
        <Card className="p-6 mb-6 bg-primary/5 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Video className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">ميزات المقابلة التفاعلية مع Tavus</h2>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>أفاتار واقعي بجودة فائقة يراك ويسمعك ويتفاعل معك</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>أسئلة ذكية تتكيف مع إجاباتك (مدعوم بـ GPT-4)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>تحليل متعدد الأبعاد: الصوت + الوجه + لغة الجسد</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>دعم كامل للغة العربية مع نطق طبيعي</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Tavus Video Container */}
        <Card className="overflow-hidden mb-6">
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 p-6 text-center">
            <h3 className="text-2xl font-bold mb-2">المحاور الذكي Tavus</h3>
            <p className="text-muted-foreground">
              {isCallActive ? "استمع للسؤال وأجب بشكل طبيعي" : "انقر على 'بدء المقابلة' للاتصال"}
            </p>
          </div>
          
          <div className="relative bg-muted/30 aspect-video" data-testid="tavus-avatar-container">
            {isInitializing ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 text-primary mx-auto animate-spin" />
                  <p className="text-sm text-muted-foreground">جاري تحضير المحاور الذكي...</p>
                </div>
              </div>
            ) : !isConnected || !conversationUrl ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4 p-8">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                  <div className="space-y-2">
                    <p className="font-medium">فشل الاتصال بالمحاور</p>
                    <p className="text-sm text-muted-foreground">
                      يرجى التأكد من إعداد Tavus API في الإعدادات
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
            ) : (
              <>
                {isCallActive ? (
                  <iframe
                    ref={iframeRef}
                    src={conversationUrl}
                    allow="camera; microphone; autoplay; display-capture; clipboard-write"
                    className="w-full h-full"
                    style={{ border: 'none', minHeight: '600px' }}
                    data-testid="tavus-iframe"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5">
                    <div className="text-center space-y-6 p-8">
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <Video className="w-12 h-12 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold">جاهز للبدء</h3>
                        <p className="text-muted-foreground max-w-md">
                          المحاور الذكي جاهز لإجراء المقابلة معك. اضغط على الزر أدناه للبدء.
                        </p>
                      </div>
                      <Button 
                        size="lg"
                        onClick={handleJoinCall}
                        className="gap-2"
                        data-testid="button-start-call"
                      >
                        <Phone className="w-5 h-5" />
                        بدء المقابلة
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Controls */}
          {isConnected && isCallActive && (
            <div className="p-4 bg-card border-t flex items-center justify-center gap-4">
              <Button
                variant="destructive"
                size="lg"
                onClick={handleLeaveCall}
                data-testid="button-end-call"
                className="gap-2"
              >
                <PhoneOff className="w-5 h-5" />
                إنهاء المقابلة
              </Button>
              <p className="text-sm text-muted-foreground">
                سيتم حفظ المقابلة تلقائياً عند الانتهاء
              </p>
            </div>
          )}
        </Card>

        {/* Alternative Option */}
        {!isCallActive && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">
              تفضل المقابلة النصية؟
            </p>
            <Button 
              variant="outline" 
              onClick={handleSkipToTextInterview}
              data-testid="button-skip-to-text"
            >
              انتقل إلى المقابلة النصية
            </Button>
          </div>
        )}

        {/* Privacy Notice */}
        <Card className="mt-6 p-4 bg-muted/50">
          <p className="text-xs text-muted-foreground text-center">
            جميع المقابلات محمية ومشفرة. نحن نحترم خصوصيتك ولن يتم مشاركة التسجيلات مع أي طرف ثالث.
            تستخدم هذه المقابلة تقنية Tavus للأفاتار التفاعلي.
          </p>
        </Card>
      </div>
    </div>
  );
}
