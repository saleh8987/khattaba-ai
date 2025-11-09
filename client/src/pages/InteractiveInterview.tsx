import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOnboardingGuard } from "@/hooks/use-onboarding";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff,
  Volume2, 
  CheckCircle, 
  Loader2, 
  AlertCircle, 
  Play,
  RotateCcw,
  Send,
  Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface ConversationItem {
  question: string;
  answer: string;
  timestamp: string;
}

export default function InteractiveInterview() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Ensure user has completed profile before accessing interview
  const { isLoading: guardLoading, canAccess } = useOnboardingGuard({
    requireAuth: true,
    requireProfile: true,
    requireInterview: false
  });
  
  // Interview state
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [conversationHistory, setConversationHistory] = useState<ConversationItem[]>([]);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [totalQuestions] = useState(15);
  
  // Audio state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [transcription, setTranscription] = useState("");
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  // Media state
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasVideoPermission, setHasVideoPermission] = useState(false);
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (guardLoading || !canAccess) return;
    
    if (!user) {
      setLocation("/");
      return;
    }

    if (user.interviewCompleted) {
      return;
    }

    // Only initialize once to prevent re-runs on user object updates
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    // Initialize interview
    initializeInterview();

    return () => {
      // Cleanup
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }
      if (recordedVideoUrl) {
        URL.revokeObjectURL(recordedVideoUrl);
      }
    };
  }, [user]);

  const initializeInterview = async () => {
    try {
      // Initialize interview session with backend
      const startResponse = await fetch("/api/voice-interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (!startResponse.ok) {
        const error = await startResponse.json();
        throw new Error(error.message || "Failed to start interview session");
      }

      startTimeRef.current = Date.now();

      // Request camera and microphone permissions
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      setStream(mediaStream);
      setHasVideoPermission(true);
      
      // Show preview
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = mediaStream;
      }

      toast({
        title: "جاهز للبدء",
        description: "تم تفعيل الكاميرا والميكروفون بنجاح",
      });

      // Load first question
      await loadNextQuestion();
      
    } catch (error: any) {
      console.error("Failed to initialize interview:", error);
      toast({
        title: "تعذر بدء المقابلة",
        description: error.message || "يرجى السماح بالوصول للكاميرا والميكروفون للمتابعة",
        variant: "destructive",
      });
      setHasVideoPermission(false);
    }
  };

  const loadNextQuestion = async () => {
    try {
      setIsLoadingQuestion(true);
      const nextNumber = currentQuestionNumber + 1;

      const response = await fetch("/api/voice-interview/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationHistory,
          questionNumber: nextNumber
        })
      });

      if (!response.ok) {
        throw new Error("Failed to load question");
      }

      const { question } = await response.json();
      setCurrentQuestion(question);
      setCurrentQuestionNumber(nextNumber);

      // Convert to audio
      await convertToAudio(question);
      
    } catch (error: any) {
      console.error("Failed to load question:", error);
      toast({
        title: "خطأ",
        description: "فشل تحميل السؤال التالي",
        variant: "destructive",
      });
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const convertToAudio = async (text: string) => {
    try {
      setIsPlayingAudio(true);
      
      const response = await fetch("/api/voice-interview/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error("Failed to convert text to speech");
      }

      const { audio } = await response.json();
      
      // Create audio URL from base64
      const audioBlob = base64ToBlob(audio, 'audio/mp3');
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Cleanup old audio URL
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }
      
      setCurrentAudioUrl(audioUrl);

      // Auto-play audio
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = audioUrl;
        audioPlayerRef.current.play();
      }
      
    } catch (error: any) {
      console.error("Failed to convert to audio:", error);
      toast({
        title: "تحذير",
        description: "فشل تحويل السؤال لصوت، يمكنك قراءته نصياً",
        variant: "destructive",
      });
      setIsPlayingAudio(false);
    }
  };

  const handleAudioEnded = () => {
    setIsPlayingAudio(false);
  };

  const replayAudio = () => {
    if (audioPlayerRef.current && currentAudioUrl) {
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current.play();
      setIsPlayingAudio(true);
    }
  };

  const startRecording = () => {
    if (!stream) {
      toast({
        title: "خطأ",
        description: "لم يتم تفعيل الكاميرا بعد",
        variant: "destructive",
      });
      return;
    }

    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8,opus'
      });

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        setRecordedVideoUrl(videoUrl);
        setRecordedChunks(chunks);
        
        // Extract audio for transcription
        transcribeAudio(blob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);

      toast({
        title: "بدأ التسجيل",
        description: "تحدث بشكل طبيعي وأجب على السؤال",
      });
    } catch (error: any) {
      console.error("Failed to start recording:", error);
      toast({
        title: "خطأ في التسجيل",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      toast({
        title: "تم إيقاف التسجيل",
        description: "جاري نسخ الصوت إلى نص...",
      });
    }
  };

  const transcribeAudio = async (videoBlob: Blob) => {
    try {
      setIsTranscribing(true);

      // Convert to base64 for transmission (for short recordings this is acceptable)
      const reader = new FileReader();
      reader.readAsDataURL(videoBlob);
      
      reader.onloadend = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];
        
        if (!base64Audio) {
          throw new Error("Failed to convert audio to base64");
        }

        const response = await fetch("/api/voice-interview/stt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioData: base64Audio })
        });

        if (!response.ok) {
          throw new Error("Failed to transcribe audio");
        }

        const { transcription: text } = await response.json();
        setTranscription(text);
        setIsTranscribing(false);

        toast({
          title: "تم النسخ بنجاح",
          description: "يمكنك مراجعة وتحرير النص قبل الإرسال",
        });
      };
      
    } catch (error: any) {
      console.error("Failed to transcribe audio:", error);
      setIsTranscribing(false);
      toast({
        title: "فشل النسخ الصوتي",
        description: "يمكنك كتابة إجابتك يدوياً",
        variant: "destructive",
      });
    }
  };

  const retakeRecording = () => {
    if (recordedVideoUrl) {
      URL.revokeObjectURL(recordedVideoUrl);
    }
    setRecordedVideoUrl(null);
    setRecordedChunks([]);
    setTranscription("");
    setIsEditingTranscript(false);
  };

  const submitAnswer = async () => {
    if (!transcription.trim()) {
      toast({
        title: "تحذير",
        description: "يرجى تسجيل إجابتك أو كتابتها",
        variant: "destructive",
      });
      return;
    }

    // Add to conversation history
    const newItem: ConversationItem = {
      question: currentQuestion,
      answer: transcription,
      timestamp: new Date().toISOString()
    };

    setConversationHistory(prev => [...prev, newItem]);

    // Clear current answer
    setRecordedVideoUrl(null);
    setTranscription("");
    setIsEditingTranscript(false);

    // Check if interview is complete
    if (currentQuestionNumber >= totalQuestions) {
      await saveInterview([...conversationHistory, newItem]);
    } else {
      // Load next question
      await loadNextQuestion();
    }
  };

  const saveInterview = async (finalHistory: ConversationItem[]) => {
    try {
      const questions = finalHistory.map(item => item.question);
      const answers = finalHistory.map(item => item.answer);
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000); // seconds

      const response = await fetch("/api/voice-interview/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions,
          answers,
          conversationData: finalHistory,
          duration
        })
      });

      if (!response.ok) {
        throw new Error("Failed to save interview");
      }

      // Update user cache to reflect interview completion
      await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      await queryClient.refetchQueries({ queryKey: ["/api/user"] });

      toast({
        title: "تم حفظ المقابلة",
        description: "سيتم تحليل إجاباتك وإرسالها للمعالجة",
      });

      // Redirect to dashboard after cache update
      setTimeout(() => {
        setLocation("/dashboard");
      }, 1500);

    } catch (error) {
      console.error("Failed to save interview:", error);
      toast({
        title: "خطأ",
        description: "فشل حفظ المقابلة، يرجى المحاولة مرة أخرى",
        variant: "destructive",
      });
    }
  };

  // Interview completion logic handles navigation automatically

  // Helper function to convert base64 to blob
  const base64ToBlob = (base64: string, type: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type });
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
              شكراً لك على إكمال المقابلة الصوتية. نحن الآن نحلل إجاباتك بعمق.
            </p>
          </div>
          <div className="bg-accent/50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">ما التالي؟</p>
            <p className="text-sm text-muted-foreground">
              سيتم تحليل المقابلة بواسطة الذكاء الاصطناعي وسنرسل لك إشعاراً عند اكتمال التحليل.
              يمكنك الآن استكشاف التطابقات المقترحة.
            </p>
          </div>
          <Button 
            onClick={() => setLocation("/dashboard")} 
            size="lg" 
            className="w-full" 
            data-testid="button-continue-to-dashboard"
          >
            استكشاف التطابقات
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Audio player (hidden) */}
      <audio
        ref={audioPlayerRef}
        onEnded={handleAudioEnded}
        style={{ display: 'none' }}
      />

      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Mic className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold" data-testid="text-voice-interview-title">
                  المقابلة الصوتية التفاعلية
                </h1>
                <p className="text-sm text-muted-foreground">
                  استمع للسؤال وسجل إجابتك بالصوت والفيديو
                </p>
              </div>
            </div>
            
            {/* Progress */}
            <div className="flex items-center gap-3">
              <div className="text-left">
                <p className="text-sm text-muted-foreground">التقدم</p>
                <p className="font-semibold">
                  {currentQuestionNumber}/{totalQuestions}
                </p>
              </div>
              <Progress 
                value={(currentQuestionNumber / totalQuestions) * 100} 
                className="w-32"
                data-testid="progress-voice-interview"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side: Question & Audio */}
          <div className="space-y-6">
            {/* Question Card */}
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">السؤال {currentQuestionNumber}</h2>
                  {isLoadingQuestion && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
                </div>
                
                {currentQuestion ? (
                  <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
                    <p className="text-lg leading-relaxed">{currentQuestion}</p>
                  </div>
                ) : (
                  <div className="bg-muted rounded-lg p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">جاري تحميل السؤال...</p>
                  </div>
                )}

                {/* Audio Controls */}
                {currentQuestion && (
                  <div className="flex items-center gap-3 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={replayAudio}
                      disabled={isPlayingAudio || !currentAudioUrl}
                      className="gap-2"
                      data-testid="button-replay-audio"
                    >
                      {isPlayingAudio ? (
                        <>
                          <Volume2 className="w-4 h-4 animate-pulse" />
                          يتم التشغيل...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          إعادة الاستماع
                        </>
                      )}
                    </Button>
                    {isPlayingAudio && (
                      <p className="text-sm text-muted-foreground">استمع جيداً للسؤال</p>
                    )}
                  </div>
                )}
              </div>
            </Card>

            {/* Instructions */}
            <Card className="p-4 bg-accent/5 border-accent/20">
              <div className="space-y-2">
                <h3 className="font-medium text-sm">كيفية الإجابة:</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">1.</span>
                    <span>استمع للسؤال بتركيز</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">2.</span>
                    <span>اضغط على "بدء التسجيل" وتحدث بشكل طبيعي</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">3.</span>
                    <span>راجع النص المنسوخ وعدّله إذا لزم الأمر</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">4.</span>
                    <span>أرسل إجابتك للانتقال للسؤال التالي</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>

          {/* Right Side: Video Recording */}
          <div className="space-y-6">
            {/* Video Preview/Recording */}
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 p-4">
                <h3 className="font-semibold">تسجيل الفيديو</h3>
                <p className="text-sm text-muted-foreground">سجل نفسك وأنت تجيب</p>
              </div>
              
              <div className="relative bg-black aspect-video" data-testid="video-container">
                {recordedVideoUrl ? (
                  // Show recorded video
                  <video
                    src={recordedVideoUrl}
                    controls
                    className="w-full h-full"
                    data-testid="recorded-video-player"
                  />
                ) : (
                  // Show live preview
                  <video
                    ref={videoPreviewRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full mirror"
                    data-testid="video-preview"
                  />
                )}

                {/* Recording indicator */}
                {isRecording && (
                  <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-sm font-medium">جاري التسجيل</span>
                  </div>
                )}

                {/* No permission overlay */}
                {!hasVideoPermission && !stream && (
                  <div className="absolute inset-0 flex items-center justify-center bg-muted/90">
                    <div className="text-center space-y-3 p-6">
                      <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                      <p className="font-medium">يرجى السماح بالوصول للكاميرا</p>
                      <Button 
                        size="sm" 
                        onClick={initializeInterview}
                        data-testid="button-request-camera"
                      >
                        طلب الإذن
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Recording Controls */}
              <div className="p-4 bg-card border-t space-y-3">
                {!recordedVideoUrl ? (
                  <Button
                    size="lg"
                    className="w-full gap-2"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!hasVideoPermission || isLoadingQuestion}
                    variant={isRecording ? "destructive" : "default"}
                    data-testid={isRecording ? "button-stop-recording" : "button-start-recording"}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-5 h-5" />
                        إيقاف التسجيل
                      </>
                    ) : (
                      <>
                        <Mic className="w-5 h-5" />
                        بدء التسجيل
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={retakeRecording}
                      className="flex-1 gap-2"
                      data-testid="button-retake"
                    >
                      <RotateCcw className="w-4 h-4" />
                      إعادة التسجيل
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Transcription */}
            {(transcription || isTranscribing) && (
              <Card className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">النص المنسوخ</h3>
                    {!isTranscribing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditingTranscript(!isEditingTranscript)}
                        className="gap-2"
                        data-testid="button-edit-transcript"
                      >
                        <Edit className="w-4 h-4" />
                        {isEditingTranscript ? "إلغاء" : "تحرير"}
                      </Button>
                    )}
                  </div>

                  {isTranscribing ? (
                    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        جاري نسخ الصوت إلى نص...
                      </p>
                    </div>
                  ) : isEditingTranscript ? (
                    <Textarea
                      value={transcription}
                      onChange={(e) => setTranscription(e.target.value)}
                      rows={6}
                      className="resize-none"
                      placeholder="اكتب إجابتك هنا..."
                      data-testid="textarea-transcript"
                    />
                  ) : (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {transcription}
                      </p>
                    </div>
                  )}

                  {transcription && !isTranscribing && (
                    <Button
                      size="lg"
                      className="w-full gap-2"
                      onClick={submitAnswer}
                      data-testid="button-submit-answer"
                    >
                      <Send className="w-5 h-5" />
                      {currentQuestionNumber >= totalQuestions ? "إنهاء المقابلة" : "إرسال والانتقال للسؤال التالي"}
                    </Button>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Privacy Notice */}
        <Card className="mt-6 p-4 bg-muted/50">
          <p className="text-xs text-muted-foreground text-center">
            🔒 جميع التسجيلات محمية ومشفرة. نحترم خصوصيتك بشكل كامل ولن نشارك التسجيلات مع أي طرف ثالث.
            تُستخدم البيانات فقط لتحليل شخصيتك ومطابقتك مع شركاء محتملين.
          </p>
        </Card>
      </div>

      <style>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
}
