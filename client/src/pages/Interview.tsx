import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Send, Loader2, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface QuestionAnswer {
  question: string;
  answer: string;
}

export default function Interview() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [questionCount, setQuestionCount] = useState(0);
  const [responses, setResponses] = useState<QuestionAnswer[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Start the interview with a greeting
    if (messages.length === 0) {
      setTimeout(() => {
        const greeting: Message = {
          role: "assistant",
          content: "السلام عليكم ورحمة الله وبركاته! 👋\n\nأهلاً بك في الخطّابة الذكية. أنا هنا لمساعدتك في إيجاد شريك الحياة المناسب من خلال محادثة ودية وشخصية.\n\nسأطرح عليك بعض الأسئلة لفهم شخصيتك وقيمك وما تبحث عنه في شريك حياتك. لا تقلق، خذ وقتك في الإجابة وكن صريحاً معي.\n\nهل أنت مستعد للبدء؟ 😊",
        };
        setMessages([greeting]);
      }, 500);
    }
  }, []);

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const newMessages: Message[] = [
        ...messages,
        { role: "user", content: userMessage },
      ];

      const response = await apiRequest("POST", "/api/interviews/chat", { messages: newMessages });
      const data = await response.json();

      return { aiResponse: data.response, userMessage };
    },
    onSuccess: ({ aiResponse, userMessage }) => {
      const lastAssistantMessage = messages.filter(m => m.role === "assistant").pop()?.content || "";
      
      // Store the Q&A pair
      if (lastAssistantMessage && !lastAssistantMessage.includes("مستعد للبدء")) {
        setResponses(prev => [
          ...prev,
          {
            question: lastAssistantMessage,
            answer: userMessage,
          },
        ]);
        setQuestionCount(prev => prev + 1);
      }

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: aiResponse },
      ]);
      setInput("");
    },
    onError: (error: any, userMessage) => {
      // Remove the optimistically added user message on error
      setMessages(prev => prev.slice(0, -1));
      
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء المحادثة. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
      console.error("Chat error:", error);
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/interviews/analyze", { responses });
      const data = await response.json();
      return data;
    },
    onSuccess: () => {
      toast({
        title: "تم إكمال المقابلة! 🎉",
        description: "شكراً لك! سننتقل الآن إلى صفحة التطابقات.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      setTimeout(() => {
        setLocation("/matches");
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حفظ المقابلة. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
      console.error("Analysis error:", error);
    },
  });

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    chatMutation.mutate(userMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFinishInterview = () => {
    if (responses.length < 5) {
      toast({
        title: "مقابلة غير مكتملة",
        description: "يرجى الإجابة على المزيد من الأسئلة قبل إنهاء المقابلة (على الأقل 5 أسئلة).",
        variant: "destructive",
      });
      return;
    }
    analyzeMutation.mutate();
  };

  const progress = Math.min((questionCount / 15) * 100, 100);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold" data-testid="text-matchmaker-name">الخطّابة الذكية</h1>
                <p className="text-sm text-muted-foreground">المقابلة الشخصية</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-left hidden md:block">
                <p className="text-sm text-muted-foreground">التقدم</p>
                <p className="text-sm font-medium" data-testid="text-question-count">{questionCount} / 15 سؤال</p>
              </div>
              {questionCount >= 5 && (
                <Button
                  onClick={handleFinishInterview}
                  disabled={analyzeMutation.isPending || chatMutation.isPending}
                  data-testid="button-finish-interview"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري التحليل...
                    </>
                  ) : chatMutation.isPending ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      انتظر...
                    </>
                  ) : (
                    "إنهاء المقابلة"
                  )}
                </Button>
              )}
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progress} className="h-2" data-testid="progress-interview" />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-6 pb-32">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === "user" ? "justify-start" : "justify-end"}`}
              data-testid={`message-${message.role}-${index}`}
            >
              <Card
                className={`max-w-[80%] md:max-w-[70%] p-4 ${
                  message.role === "user"
                    ? "bg-muted"
                    : "bg-primary/5 border-primary/20"
                }`}
              >
                <p className="text-base leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </Card>
            </div>
          ))}
          {chatMutation.isPending && (
            <div className="flex justify-end">
              <Card className="max-w-[70%] p-4 bg-primary/5 border-primary/20">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p className="text-muted-foreground">جاري الكتابة...</p>
                </div>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 right-0 left-0 border-t bg-card">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <div className="flex gap-3">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="اكتب إجابتك هنا..."
              className="resize-none min-h-[60px] text-base"
              disabled={chatMutation.isPending || analyzeMutation.isPending}
              data-testid="textarea-interview-input"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || chatMutation.isPending || analyzeMutation.isPending}
              size="icon"
              className="h-[60px] w-[60px] shrink-0"
              data-testid="button-send-message"
            >
              {chatMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            اضغط Enter للإرسال، Shift+Enter لسطر جديد
          </p>
        </div>
      </div>
    </div>
  );
}
