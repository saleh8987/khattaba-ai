import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Heart, 
  ArrowRight, 
  User, 
  MapPin, 
  Briefcase, 
  GraduationCap,
  Phone,
  Mail,
  Calendar,
  Edit,
  CheckCircle2,
  MessageCircle
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile, isLoading: profileLoading } = useQuery<any>({
    queryKey: ['/api/profiles', user?.id],
    enabled: !!user?.id
  });

  useEffect(() => {
    if (!user && !authLoading) {
      setLocation("/");
    }
  }, [user, authLoading]);

  if (authLoading || profileLoading) {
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
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Heart className="w-6 h-6 text-primary" fill="currentColor" />
              <h1 className="text-xl font-bold">ملفي الشخصي</h1>
            </div>
            
            <Link href="/profile-setup">
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-edit-profile">
                <Edit className="w-4 h-4" />
                تحرير
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container max-w-5xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="w-32 h-32 border-4 border-primary/10">
                <AvatarFallback className="bg-primary/5 text-primary text-4xl">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {profile?.age && (
                      <Badge variant="secondary" className="gap-2">
                        <Calendar className="w-4 h-4" />
                        {profile.age} سنة
                      </Badge>
                    )}
                    {profile?.city && (
                      <Badge variant="secondary" className="gap-2">
                        <MapPin className="w-4 h-4" />
                        {profile.city}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  {user?.profileCompleted ? (
                    <Badge variant="default" className="gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      الملف مكتمل
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-2">
                      الملف غير مكتمل
                    </Badge>
                  )}
                  
                  {user?.interviewCompleted ? (
                    <Badge variant="default" className="gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      المقابلة مكتملة
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="gap-2">
                      المقابلة غير مكتملة
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-xl font-semibold">معلومات الاتصال</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                <p className="font-medium">{user?.email || "غير محدد"}</p>
              </div>
            </div>
            
            {user?.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                  <p className="font-medium">{user.phone}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Professional Information */}
        {(profile?.occupation || profile?.educationLevel) && (
          <Card className="mb-6">
            <CardHeader>
              <h3 className="text-xl font-semibold">المعلومات المهنية والتعليمية</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              {profile?.occupation && (
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">المهنة</p>
                    <p className="font-medium">{profile.occupation}</p>
                  </div>
                </div>
              )}
              
              {profile?.educationLevel && (
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">المستوى التعليمي</p>
                    <p className="font-medium">{profile.educationLevel}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Personal Information */}
        {profile && (
          <Card className="mb-6">
            <CardHeader>
              <h3 className="text-xl font-semibold">معلومات شخصية</h3>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {profile.nationality && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الجنسية</p>
                  <p className="font-medium">{profile.nationality}</p>
                </div>
              )}
              
              {profile.maritalStatus && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الحالة الاجتماعية</p>
                  <p className="font-medium">{profile.maritalStatus}</p>
                </div>
              )}
              
              {profile.height && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الطول</p>
                  <p className="font-medium">{profile.height} سم</p>
                </div>
              )}
              
              {profile.religiosity && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الالتزام الديني</p>
                  <p className="font-medium">{profile.religiosity}</p>
                </div>
              )}
              
              {profile.smoking && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">التدخين</p>
                  <p className="font-medium">{profile.smoking}</p>
                </div>
              )}
              
              {profile.prayer && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الصلاة</p>
                  <p className="font-medium">{profile.prayer}</p>
                </div>
              )}
              
              {profile.income && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الدخل</p>
                  <p className="font-medium">{profile.income}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          {!user?.profileCompleted && (
            <Link href="/profile-setup" className="flex-1">
              <Button className="w-full gap-2" size="lg" data-testid="button-complete-profile">
                <Edit className="w-5 h-5" />
                إكمال الملف الشخصي
              </Button>
            </Link>
          )}
          
          {!user?.interviewCompleted && user?.profileCompleted && (
            <Link href="/interactive-interview" className="flex-1">
              <Button variant="outline" className="w-full gap-2" size="lg" data-testid="button-start-interview">
                <MessageCircle className="w-5 h-5" />
                ابدأ المقابلة الذكية
              </Button>
            </Link>
          )}
          
          <Link href="/dashboard" className="flex-1">
            <Button variant="outline" className="w-full gap-2" size="lg" data-testid="button-view-matches">
              <Heart className="w-5 h-5" />
              عرض التطابقات
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
