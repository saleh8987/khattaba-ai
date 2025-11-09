import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowRight, Heart, Lock, MapPin, Briefcase, GraduationCap, Sparkles, Phone, Mail, MessageCircle, Shield, Check, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Mock match detail
const mockMatch = {
  id: 1,
  name: "سارة أحمد",
  age: 27,
  city: "الرياض",
  occupation: "معلمة",
  education: "بكالوريوس تربية",
  height: 165,
  nationality: "سعودية",
  maritalStatus: "عزباء",
  compatibilityScore: 92,
  aiInsight: "توافق عالي في الأولويات والقيم المشتركة",
  aiReasoning: "تطابق ممتاز في القيم الدينية والحياتية. كلاكما يبحث عن شريك ملتزم وطموح مع رغبة في بناء أسرة مستقرة. تتشاركان الاهتمامات نفسها وتقدران أهمية العائلة والالتزام الديني",
  bio: "معلمة ملتزمة، أحب القراءة والسفر، أبحث عن شريك حياة متدين ومثقف لبناء أسرة سعيدة",
  interests: ["القراءة", "السفر", "الطبخ", "التطوع"],
  values: ["الدين", "العائلة", "الأمانة", "التعليم"],
  contactUnlocked: false,
  phone: "+966501234567",
  email: "sara@example.com"
};

export default function MatchDetail() {
  const [, params] = useRoute("/match/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  
  const matchId = params?.id ? parseInt(params.id) : null;
  
  const { data: match, isLoading } = useQuery<any>({
    queryKey: ['/api/matches', matchId],
    enabled: !!matchId,
  });

  const freezeMutation = useMutation({
    mutationFn: async (status: string) => {
      return apiRequest("PATCH", `/api/matches/${matchId}`, { status });
    },
    onSuccess: (updatedMatch: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId] });
      queryClient.invalidateQueries({ queryKey: ['/api/matches'] });
      
      toast({
        title: updatedMatch.status === 'frozen' ? "تم تجميد التطابق" : "تم إلغاء التجميد",
        description: updatedMatch.status === 'frozen' 
          ? "يمكنك العودة لهذا التطابق لاحقاً" 
          : "تم إرجاع التطابق للقائمة النشطة",
      });
    },
    onError: (error: any) => {
      toast({
        title: "حدث خطأ",
        description: error.message || "فشل تحديث التطابق",
        variant: "destructive",
      });
    },
  });

  const handleFreeze = () => {
    const newStatus = match?.status === 'frozen' ? 'pending' : 'frozen';
    freezeMutation.mutate(newStatus);
  };

  const handleUnlock = () => {
    // Simulate successful payment
    setTimeout(() => {
      setIsUnlocked(true);
      setShowPaymentModal(false);
    }, 1500);
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!match) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">التطابق غير موجود</h2>
          <Button onClick={() => setLocation("/dashboard")}>العودة للرئيسية</Button>
        </div>
      </div>
    );
  }
  
  const isFrozen = match.status === 'frozen';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => setLocation("/dashboard")} data-testid="button-back">
            <ArrowRight className="w-5 h-5 ml-2" />
            العودة للتطابقات
          </Button>
        </div>
      </header>

      <div className="container max-w-5xl mx-auto px-4 py-8">
        {/* Compatibility Score Banner */}
        <Card className="mb-6 overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <span className="text-3xl font-bold">{mockMatch.compatibilityScore}%</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-1">نسبة توافق عالية!</h2>
                  <p className="text-muted-foreground">تطابق ممتاز في القيم والأهداف</p>
                </div>
              </div>
              
              <Badge className="bg-primary/90 text-primary-foreground px-4 py-2 text-lg">
                تطابق موصى به
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Main Profile Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="bg-primary/10 text-primary text-4xl">
                  {mockMatch.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{mockMatch.name}</h1>
                <div className="flex flex-wrap gap-3 text-muted-foreground">
                  <span>{mockMatch.age} سنة</span>
                  <span>•</span>
                  <span>{mockMatch.city}</span>
                  <span>•</span>
                  <span>{mockMatch.nationality}</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold mb-4">المعلومات الأساسية</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">المهنة</p>
                    <p className="font-medium">{mockMatch.occupation}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">التعليم</p>
                    <p className="font-medium">{mockMatch.education}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">الموقع</p>
                    <p className="font-medium">{mockMatch.city}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">الحالة الاجتماعية</p>
                    <p className="font-medium">{mockMatch.maritalStatus}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Analysis */}
            <div className="bg-accent/30 rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <Sparkles className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">لماذا هذا التطابق؟</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {mockMatch.aiReasoning}
                  </p>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div>
              <h3 className="text-lg font-semibold mb-3">نبذة تعريفية</h3>
              <p className="text-muted-foreground leading-relaxed">{mockMatch.bio}</p>
            </div>

            {/* Interests */}
            <div>
              <h3 className="text-lg font-semibold mb-3">الاهتمامات</h3>
              <div className="flex flex-wrap gap-2">
                {mockMatch.interests.map((interest, index) => (
                  <Badge key={index} variant="secondary" className="px-4 py-2">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Values */}
            <div>
              <h3 className="text-lg font-semibold mb-3">القيم المشتركة</h3>
              <div className="flex flex-wrap gap-2">
                {mockMatch.values.map((value, index) => (
                  <Badge key={index} className="bg-primary/10 text-primary px-4 py-2 hover:bg-primary/20">
                    <Check className="w-4 h-4 ml-1" />
                    {value}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information Card */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-xl font-semibold">معلومات الاتصال</h3>
          </CardHeader>
          <CardContent>
            {isUnlocked ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-accent/30 rounded-lg">
                  <Phone className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                    <p className="font-medium text-lg" dir="ltr">{mockMatch.phone}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-accent/30 rounded-lg">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                    <p className="font-medium" dir="ltr">{mockMatch.email}</p>
                  </div>
                </div>
                
                <div className="bg-primary/10 rounded-lg p-4 text-center">
                  <Check className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-sm text-primary font-medium">
                    تم فتح معلومات الاتصال بنجاح! يمكنك الآن التواصل مباشرة
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-10 h-10 text-muted-foreground" />
                </div>
                <h4 className="text-lg font-semibold mb-2">معلومات الاتصال مقفلة</h4>
                <p className="text-muted-foreground mb-6">
                  لعرض رقم الهاتف والبريد الإلكتروني، يلزم دفع رسوم رمزية
                </p>
                
                <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="px-8" data-testid="button-unlock">
                      <Lock className="w-5 h-5 ml-2" />
                      فتح معلومات الاتصال - 49 ريال
                    </Button>
                  </DialogTrigger>
                  
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-2xl">فتح معلومات الاتصال</DialogTitle>
                      <DialogDescription className="text-base">
                        احصل على رقم الهاتف والبريد الإلكتروني للتواصل المباشر
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                      <div className="bg-accent/30 rounded-lg p-6 text-center">
                        <p className="text-5xl font-bold mb-2">49 ريال</p>
                        <p className="text-muted-foreground">دفعة واحدة فقط</p>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-sm">رقم الهاتف والبريد الإلكتروني</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-sm">وصول دائم لمعلومات الاتصال</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-sm">دعم مستمر من الخطّاب الذكي</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Shield className="w-4 h-4" />
                        <span>دفع آمن ومشفر عبر Stripe</span>
                      </div>
                      
                      <Button 
                        size="lg" 
                        className="w-full text-lg" 
                        onClick={handleUnlock}
                        data-testid="button-pay"
                      >
                        <Lock className="w-5 h-5 ml-2" />
                        ادفع الآن - 49 ريال
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            size="lg" 
            className="flex-1 text-lg min-h-12"
            disabled={!isUnlocked}
            data-testid="button-start-chat"
          >
            <MessageCircle className="w-5 h-5 ml-2" />
            ابدأ المحادثة
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="sm:w-auto text-lg min-h-12"
            onClick={handleFreeze}
            disabled={freezeMutation.isPending}
            data-testid="button-freeze"
          >
            {freezeMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري التحديث...
              </>
            ) : isFrozen ? (
              "إلغاء التجميد"
            ) : (
              "تجميد التطابق"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
