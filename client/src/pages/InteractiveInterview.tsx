import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Mic, MicOff, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function InteractiveInterview() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [isInitializing, setIsInitializing] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [conversationData, setConversationData] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [totalQuestions] = useState(15);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamingAvatarRef = useRef<any>(null);

  useEffect(() => {
    if (!user) {
      setLocation("/");
      return;
    }

    // Initialize HeyGen Streaming Avatar
    initializeAvatar();

    return () => {
      // Cleanup on unmount
      if (streamingAvatarRef.current) {
        streamingAvatarRef.current.closeSession();
      }
    };
  }, [user]);

  const initializeAvatar = async () => {
    try {
      setIsInitializing(true);
      
      // Create session via backend
      const response = await fetch("/api/heygen/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          language: "ar"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to create HeyGen session");
      }

      const { sessionInfo } = await response.json();
      
      // Connect to video stream
      if (videoRef.current && sessionInfo.sdp) {
        // Setup WebRTC connection here
        // This will be handled by HeyGen SDK
        setIsConnected(true);
        
        toast({
          title: "تم الاتصال بنجاح",
          description: "المقابلة جاهزة للبدء",
        });

        // Start the interview
        startInterview();
      }
    } catch (error: any) {
      console.error("Failed to initialize avatar:", error);
      toast({
        title: "خطأ في الاتصال",
        description: "فشل الاتصال بنظام المقابلة. يرجى المحاولة لاحقاً.",
        variant: "destructive",
      });
    } finally {
      setIsInitializing(false);
    }
  };

  const startInterview = async () => {
    try {
      // Request first question from backend (OpenAI generates it)
      const response = await fetch("/api/heygen/next-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          conversationHistory: conversationData,
          questionNumber: currentQuestion
        })
      });

      const { question } = await response.json();
      
      // Make avatar speak the question
      await speakQuestion(question);
      
    } catch (error) {
      console.error("Failed to start interview:", error);
    }
  };

  const speakQuestion = async (question: string) => {
    // Send text to HeyGen avatar to speak
    await fetch("/api/heygen/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: streamingAvatarRef.current?.sessionId,
        text: question
      })
    });
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // Toggle microphone via HeyGen SDK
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
                  المقابلة التفاعلية
                </h1>
                <p className="text-sm text-muted-foreground">
                  سؤال {currentQuestion} من {totalQuestions}
                </p>
              </div>
            </div>
            
            {/* Progress */}
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${(currentQuestion / totalQuestions) * 100}%` }}
                  data-testid="progress-interview"
                />
              </div>
              <span className="text-sm text-muted-foreground">
                {Math.round((currentQuestion / totalQuestions) * 100)}%
              </span>
            </div>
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
              <h2 className="text-xl font-semibold">كيف تعمل المقابلة التفاعلية؟</h2>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>الأفاتار الذكي سيطرح عليك أسئلة ويستمع لإجاباتك</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>الأسئلة تتكيف تلقائياً بناءً على إجاباتك السابقة</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>يمكنك التحدث بشكل طبيعي واستخدام اللغة العربية</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Avatar Video Container */}
        <Card className="overflow-hidden mb-6">
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 p-6 text-center">
            <h3 className="text-2xl font-bold mb-2">المحاور الذكي</h3>
            <p className="text-muted-foreground">استمع للسؤال وأجب بصوتك</p>
          </div>
          
          <div className="relative bg-muted/30 aspect-video" data-testid="heygen-avatar-container">
            {isInitializing ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 text-primary mx-auto animate-spin" />
                  <p className="text-sm text-muted-foreground">جاري الاتصال بالمحاور الذكي...</p>
                </div>
              </div>
            ) : !isConnected ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4 p-8">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                  <div className="space-y-2">
                    <p className="font-medium">فشل الاتصال بالمحاور</p>
                    <p className="text-sm text-muted-foreground">
                      يرجى التأكد من إعداد HeyGen API في الإعدادات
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
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
                data-testid="video-avatar"
              />
            )}
          </div>

          {/* Controls */}
          {isConnected && (
            <div className="p-4 bg-card border-t flex items-center justify-center gap-4">
              <Button
                variant={isMuted ? "destructive" : "outline"}
                size="lg"
                onClick={toggleMute}
                data-testid="button-toggle-mute"
              >
                {isMuted ? (
                  <>
                    <MicOff className="ml-2 h-5 w-5" />
                    الميكروفون مغلق
                  </>
                ) : (
                  <>
                    <Mic className="ml-2 h-5 w-5" />
                    الميكروفون مفتوح
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>

        {/* Alternative Option */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            تواجه مشكلة في المقابلة التفاعلية؟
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
            جميع المقابلات محمية ومشفرة. نحن نحترم خصوصيتك ولن يتم مشاركة التسجيلات مع أي طرف ثالث.
          </p>
        </Card>
      </div>
    </div>
  );
}
