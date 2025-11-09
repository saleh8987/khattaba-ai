import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, Sparkles, MapPin, Briefcase, GraduationCap, User, MessageCircle, Lock, Loader2 } from "lucide-react";
import { useOnboardingGuard } from "@/hooks/use-onboarding";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("new");
  const { toast } = useToast();
  const { isLoading: authLoading, user, canAccess } = useOnboardingGuard({
    requireAuth: true,
    requireProfile: true,
    requireInterview: true
  });

  const { data: matches = [], isLoading: matchesLoading } = useQuery<any[]>({
    queryKey: ['/api/matches'],
    enabled: !!user?.id && canAccess,
  });

  const generateMatchesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/matches/generate", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches'] });
      toast({
        title: "تم توليد التطابقات بنجاح",
        description: "تم إيجاد تطابقات جديدة لك",
      });
    },
    onError: (error: any) => {
      toast({
        title: "حدث خطأ",
        description: error.message || "فشل توليد التطابقات",
        variant: "destructive",
      });
    },
  });

  if (authLoading || !canAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-pulse text-muted-foreground">جاري التحميل...</div>
        </div>
      </div>
    );
  }

  const pendingMatches = matches.filter(m => m.status === 'pending');
  const activeMatches = matches.filter(m => m.status === 'accepted');
  const frozenMatches = matches.filter(m => m.status === 'frozen');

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
                {matchesLoading ? "جاري التحميل..." : 
                 matches.length === 0 ? "لا توجد تطابقات بعد" :
                 `لديك ${pendingMatches.length} تطابقات جديدة بانتظارك`}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-primary" fill="currentColor" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{matchesLoading ? "..." : pendingMatches.length}</p>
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
        {matchesLoading ? (
          <div className="text-center py-16">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">جاري تحميل التطابقات...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-semibold mb-2">ابدأ رحلة البحث</h3>
            <p className="text-muted-foreground mb-6">
              استخدم الذكاء الاصطناعي لإيجاد أفضل التطابقات المناسبة لك
            </p>
            <Button 
              size="lg" 
              onClick={() => generateMatchesMutation.mutate()}
              disabled={generateMatchesMutation.isPending}
              className="gap-2"
              data-testid="button-generate-matches"
            >
              {generateMatchesMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري البحث...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  ابحث عن التطابقات الآن
                </>
              )}
            </Button>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="grid grid-cols-3 max-w-md" data-testid="tabs-matches">
                <TabsTrigger value="new">جديدة ({pendingMatches.length})</TabsTrigger>
                <TabsTrigger value="active">نشطة ({activeMatches.length})</TabsTrigger>
                <TabsTrigger value="frozen">مجمدة ({frozenMatches.length})</TabsTrigger>
              </TabsList>
              
              <Button 
                variant="outline"
                onClick={() => generateMatchesMutation.mutate()}
                disabled={generateMatchesMutation.isPending}
                className="gap-2"
                data-testid="button-refresh-matches"
              >
                {generateMatchesMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    جاري التحديث...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    تحديث التطابقات
                  </>
                )}
              </Button>
            </div>

            <TabsContent value="new" className="space-y-6">
              {pendingMatches.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">لا توجد تطابقات جديدة</h3>
                  <p className="text-muted-foreground">جرب تحديث التطابقات لإيجاد المزيد</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingMatches.map((match: any) => (
                    <Card key={match.id} className="overflow-hidden hover-elevate" data-testid={`card-match-${match.id}`}>
                      <CardHeader className="relative pb-4">
                        <Badge className="absolute top-4 left-4 bg-primary/90 text-primary-foreground px-3 py-1">
                          {Math.round(match.compatibilityScore)}% توافق
                        </Badge>
                        
                        <div className="flex items-center gap-3 mt-8">
                          <Avatar className="w-16 h-16">
                            <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                              {match.matchedUserName?.charAt(0) || "؟"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold">{match.matchedUserName || "مستخدم"}</h3>
                            <p className="text-muted-foreground">{match.matchedUserAge || "؟"} سنة</p>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {match.matchedUserCity && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{match.matchedUserCity}</span>
                            </div>
                          )}
                          {match.matchedUserOccupation && (
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{match.matchedUserOccupation}</span>
                            </div>
                          )}
                          {match.matchedUserEducation && (
                            <div className="flex items-center gap-2 col-span-2">
                              <GraduationCap className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{match.matchedUserEducation}</span>
                            </div>
                          )}
                        </div>

                        <div className="bg-accent/50 rounded-md p-3">
                          <div className="flex items-start gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">رؤية الذكاء الاصطناعي:</p>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {match.aiInsight || "تطابق جيد بناءً على التحليل الذكي"}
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
              )}
            </TabsContent>

            <TabsContent value="active">
              {activeMatches.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">لا توجد محادثات نشطة</h3>
                  <p className="text-muted-foreground">
                    ابدأ بالتواصل مع التطابقات الجديدة
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeMatches.map((match: any) => (
                    <Card key={match.id} className="overflow-hidden hover-elevate">
                      <CardHeader>
                        <Badge className="w-fit bg-green-500/90 text-white">نشط</Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">محادثة نشطة</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="frozen">
              {frozenMatches.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">لا توجد تطابقات مجمدة</h3>
                  <p className="text-muted-foreground">
                    يمكنك تجميد التطابقات للعودة إليها لاحقاً
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {frozenMatches.map((match: any) => (
                    <Card key={match.id} className="overflow-hidden">
                      <CardHeader>
                        <Badge className="w-fit bg-gray-500/90 text-white">مجمد</Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">تطابق مجمد</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </section>
    </div>
  );
}
