import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Shield, Sparkles, Users, MessageCircle, Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useNextOnboardingStep } from "@/hooks/use-onboarding";

export default function Landing() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const { nextStep, loading: onboardingLoading } = useNextOnboardingStep();
  const [, setLocation] = useLocation();
  
  // Redirect authenticated users to their next onboarding step
  useEffect(() => {
    if (isAuthenticated && !isLoading && !onboardingLoading && nextStep && nextStep !== "/") {
      setLocation(nextStep);
    }
  }, [isAuthenticated, isLoading, onboardingLoading, nextStep, setLocation]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, hsl(var(--primary)) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, hsl(var(--accent)) 0%, transparent 50%)`,
          filter: 'blur(80px)'
        }} />
        
        <div className="container relative z-10 px-4 py-16">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Logo/Title */}
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Heart className="w-12 h-12 text-primary" fill="currentColor" />
                <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                  الخطّابة الذكية
                </h1>
              </div>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium">
                طريقك الذكي للعثور على شريك حياتك المثالي
              </p>
            </div>
            
            {/* Value Proposition */}
            <p className="text-lg md:text-xl text-foreground/80 leading-relaxed max-w-2xl mx-auto">
              نستخدم الذكاء الاصطناعي المتقدم لفهم شخصيتك وقيمك بعمق،
              ومطابقتك مع الأشخاص الأكثر توافقاً معك بناءً على التحليل النفسي والقيمي
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                className="w-full sm:w-auto text-lg px-8 min-h-12" 
                data-testid="button-start"
                onClick={login}
              >
                <Sparkles className="w-5 h-5 ml-2" />
                ابدأ رحلتك الآن
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-6 justify-center items-center pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>خصوصية تامة</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>معلوماتك آمنة ومشفرة</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>مجتمع موثوق</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-24 bg-card/30">
        <div className="container px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">كيف نعمل؟</h2>
              <p className="text-xl text-muted-foreground">
                عملية بسيطة وذكية للعثور على شريك حياتك
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <Card className="p-8 text-center space-y-4 hover-elevate">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <MessageCircle className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold">محادثة ذكية</h3>
                <p className="text-muted-foreground leading-relaxed">
                  تحدث مع الذكاء الاصطناعي في محادثة طبيعية لفهم شخصيتك وقيمك ومعاييرك
                </p>
              </Card>
              
              {/* Feature 2 */}
              <Card className="p-8 text-center space-y-4 hover-elevate">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold">تحليل متقدم</h3>
                <p className="text-muted-foreground leading-relaxed">
                  نحلل إجاباتك باستخدام تقنيات الذكاء الاصطناعي لفهم شخصيتك بعمق
                </p>
              </Card>
              
              {/* Feature 3 */}
              <Card className="p-8 text-center space-y-4 hover-elevate">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Heart className="w-8 h-8 text-primary" fill="currentColor" />
                </div>
                <h3 className="text-2xl font-semibold">تطابق دقيق</h3>
                <p className="text-muted-foreground leading-relaxed">
                  نعرض لك الأشخاص الأكثر توافقاً معك مع شرح مفصل لأسباب التطابق
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-24">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">الخطوات</h2>
              <p className="text-xl text-muted-foreground">
                رحلة بسيطة نحو شريك حياتك
              </p>
            </div>
            
            <div className="space-y-12">
              {[
                {
                  step: "١",
                  title: "المقابلة الذكية",
                  description: "أجب على أسئلة الخطّاب الذكي في محادثة طبيعية وودية"
                },
                {
                  step: "٢",
                  title: "إنشاء الملف الشخصي",
                  description: "أكمل معلوماتك الشخصية وحدد معاييرك"
                },
                {
                  step: "٣",
                  title: "اكتشف التطابقات",
                  description: "شاهد الأشخاص الذين يتوافقون معك بنسب عالية"
                },
                {
                  step: "٤",
                  title: "ابدأ التواصل",
                  description: "افتح معلومات الاتصال وابدأ رحلتك معاً"
                }
              ].map((item, index) => (
                <div key={index} className="flex gap-6 items-start">
                  <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold flex-shrink-0">
                    {item.step}
                  </div>
                  <div className="flex-1 pt-3">
                    <h3 className="text-2xl font-semibold mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-lg leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-center mt-16">
              <Link href="/interview">
                <Button size="lg" className="text-lg px-8 min-h-12" data-testid="button-start-bottom">
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابدأ الآن مجاناً
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t py-12 bg-card/30">
        <div className="container px-4">
          <div className="max-w-6xl mx-auto text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Heart className="w-6 h-6 text-primary" fill="currentColor" />
              <span className="text-xl font-semibold">الخطّابة الذكية</span>
            </div>
            <p className="text-muted-foreground">
              منصة زواج إسلامية حديثة تعتمد على الذكاء الاصطناعي
            </p>
            <div className="text-sm text-muted-foreground">
              © 2025 الخطّابة الذكية. جميع الحقوق محفوظة
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
