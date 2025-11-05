import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Sparkles } from "lucide-react";

// Mock interview questions
const interviewQuestions = [
  "مرحباً! أنا الخطّاب الذكي 😊 سأساعدك في العثور على شريك حياتك المثالي. دعنا نبدأ بسؤال بسيط: ما الذي تبحث عنه في شريك الحياة؟",
  "رائع! والآن، كيف تصف شخصيتك بكلماتك الخاصة؟",
  "ما هي أهم ثلاث قيم في حياتك؟",
  "كيف تقضي وقت فراغك عادةً؟",
  "ما هي أحلامك وأهدافك المستقبلية؟",
  "كيف تتعامل مع الخلافات في العلاقات؟",
  "ما هو أهم شيء تبحث عنه في العلاقة الزوجية؟"
];

interface Message {
  role: "assistant" | "user";
  content: string;
}

export default function Interview() {
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: interviewQuestions[0] }
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const progress = ((currentQuestionIndex + 1) / interviewQuestions.length) * 100;

  const handleSend = () => {
    if (!currentInput.trim()) return;

    // Add user message
    const userMessage: Message = { role: "user", content: currentInput };
    setMessages(prev => [...prev, userMessage]);
    setCurrentInput("");
    setIsTyping(true);

    // Simulate AI thinking and response
    setTimeout(() => {
      const nextIndex = currentQuestionIndex + 1;
      
      if (nextIndex < interviewQuestions.length) {
        // Add next question
        const aiMessage: Message = { role: "assistant", content: interviewQuestions[nextIndex] };
        setMessages(prev => [...prev, aiMessage]);
        setCurrentQuestionIndex(nextIndex);
        setIsTyping(false);
      } else {
        // Interview complete
        const completionMessage: Message = {
          role: "assistant",
          content: "شكراً لك! لقد أكملت المقابلة بنجاح 🎉 الآن دعنا نكمل ملفك الشخصي"
        };
        setMessages(prev => [...prev, completionMessage]);
        setIsTyping(false);
        
        // Redirect to profile creation after a delay
        setTimeout(() => {
          setLocation("/profile-setup");
        }, 2000);
      }
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  <Sparkles className="w-6 h-6" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-xl font-semibold">الخطّاب الذكي</h1>
                <p className="text-sm text-muted-foreground">
                  {isTyping ? "يكتب..." : "متصل"}
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {currentQuestionIndex + 1} / {interviewQuestions.length}
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-card/30 border-b">
        <div className="container max-w-4xl mx-auto px-4 py-3">
          <Progress value={progress} className="h-2" data-testid="progress-interview" />
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {Math.round(progress)}% مكتمل
          </p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                data-testid={`message-${message.role}-${index}`}
              >
                {message.role === "assistant" && (
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <Sparkles className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <Card className={`max-w-[85%] md:max-w-lg p-4 ${
                  message.role === "user" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card"
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </Card>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <Sparkles className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
                <Card className="max-w-lg p-4">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t bg-card/50 backdrop-blur-sm sticky bottom-0">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Input
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="اكتب إجابتك هنا..."
                className="min-h-12 text-base"
                disabled={isTyping}
                data-testid="input-message"
              />
            </div>
            <Button 
              size="icon" 
              onClick={handleSend}
              disabled={!currentInput.trim() || isTyping}
              className="min-h-12 w-12 flex-shrink-0"
              data-testid="button-send"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            اضغط Enter للإرسال
          </p>
        </div>
      </div>
    </div>
  );
}
