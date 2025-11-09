import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, X, Sparkles, MapPin, Briefcase, GraduationCap, User, MessageCircle, Lock } from "lucide-react";
import { useOnboardingGuard } from "@/hooks/use-onboarding";

// Mock match data
const mockMatches = [
  {
    id: 1,
    name: "سارة أحمد",
    age: 27,
    city: "الرياض",
    occupation: "معلمة",
    education: "بكالوريوس تربية",
    compatibilityScore: 92,
    aiInsight: "توافق عالي في الأولويات والقيم المشتركة",
    aiReasoning: "تطابق ممتاز في القيم الدينية والحياتية. كلاكما يبحث عن شريك ملتزم وطموح مع رغبة في بناء أسرة مستقرة",
    status: "pending" as const,
    contactUnlocked: false
  },
  {
    id: 2,
    name: "نورة محمد",
    age: 25,
    city: "جدة",
    occupation: "مهندسة",
    education: "ماجستير هندسة",
    compatibilityScore: 88,
    aiInsight: "شخصيات متكاملة مع اهتمامات مشتركة",
    aiReasoning: "تشابه كبير في الاهتمامات والأهداف المهنية، مع قيم عائلية متوافقة وطموحات مشتركة",
    status: "pending" as const,
    contactUnlocked: false
  },
  {
    id: 3,
    name: "منى خالد",
    age: 29,
    city: "الدمام",
    occupation: "طبيبة",
    education: "بكالوريوس طب",
    compatibilityScore: 85,
    aiInsight: "توازن جيد بين القيم والطموحات",
    aiReasoning: "تطابق في الرغبة ببناء أسرة متوازنة مع احترام الطموحات المهنية لكلا الطرفين",
    status: "pending" as const,
    contactUnlocked: false
  }
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("new");
  const { isLoading, user, canAccess } = useOnboardingGuard({
    requireAuth: true,
    requireProfile: true,
    requireInterview: true
  });

  if (isLoading || !canAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-pulse text-muted-foreground">جاري التحميل...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-primary" fill="currentColor" />
              <h1 className="text-2xl md:text-3xl font-bold">الخطّابة الذكية</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Link href="/profile">
                <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-profile">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <section className="bg-gradient-to-br from-primary/5 to-accent/5 border-b">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                مرحباً بك، {user?.firstName} 👋
              </h2>
              <p className="text-lg text-muted-foreground">
                لديك {mockMatches.length} تطابقات جديدة بانتظارك
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-primary" fill="currentColor" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{mockMatches.length}</p>
                    <p className="text-sm text-muted-foreground">تطابقات جديدة</p>
                  </div>
                </div>
              </Card>
              
              <Link href="/ai-chat">
                <Button variant="outline" className="h-full min-h-[76px]" data-testid="button-ai-chat">
                  <div className="flex flex-col items-center gap-1">
                    <MessageCircle className="w-6 h-6" />
                    <span className="text-sm">تحدث مع الخطّاب</span>
                  </div>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Matches Section */}
      <section className="container max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-3 max-w-md mx-auto" data-testid="tabs-matches">
            <TabsTrigger value="new">جديدة</TabsTrigger>
            <TabsTrigger value="active">نشطة</TabsTrigger>
            <TabsTrigger value="frozen">مجمدة</TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockMatches.map((match) => (
                <Card key={match.id} className="overflow-hidden hover-elevate" data-testid={`card-match-${match.id}`}>
                  <CardHeader className="relative pb-4">
                    <Badge className="absolute top-4 left-4 bg-primary/90 text-primary-foreground px-3 py-1">
                      {match.compatibilityScore}% توافق
                    </Badge>
                    
                    <div className="flex items-center gap-3 mt-8">
                      <Avatar className="w-16 h-16">
                        <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                          {match.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold">{match.name}</h3>
                        <p className="text-muted-foreground">{match.age} سنة</p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{match.city}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{match.occupation}</span>
                      </div>
                      <div className="flex items-center gap-2 col-span-2">
                        <GraduationCap className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{match.education}</span>
                      </div>
                    </div>

                    <div className="bg-accent/50 rounded-md p-3">
                      <div className="flex items-start gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <p className="text-sm font-medium">رؤية الذكاء الاصطناعي:</p>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {match.aiInsight}
                      </p>
                    </div>
                  </CardContent>

                  <CardFooter className="flex gap-3">
                    <Link href={`/match/${match.id}`} className="flex-1">
                      <Button className="w-full" data-testid={`button-view-match-${match.id}`}>
                        عرض التفاصيل
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="active">
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">لا توجد محادثات نشطة</h3>
              <p className="text-muted-foreground">
                ابدأ بالتواصل مع التطابقات الجديدة
              </p>
            </div>
          </TabsContent>

          <TabsContent value="frozen">
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Lock className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">لا توجد تطابقات مجمدة</h3>
              <p className="text-muted-foreground">
                يمكنك تجميد التطابقات للعودة إليها لاحقاً
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
