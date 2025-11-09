import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Save } from "lucide-react";

export default function QuickProfileFill() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    age: 34,
    city: "الرياض",
    nationality: "سعودي",
    maritalStatus: "أعزب",
    height: 175,
    bodyType: "رياضي",
    educationLevel: "بكالوريوس",
    occupation: "مهندس برمجيات",
    income: "١٠،٠٠٠ - ٢٠،٠٠٠ ريال",
    religiosity: "ملتزم",
    prayer: "في المسجد",
    hijab: "",
    beard: "كثيف",
    sect: "سني",
    familyStatus: "عائلة متماسكة",
    children: 0,
    wantChildren: true,
    smoking: "لا أدخن",
    relocate: false,
    bio: "شخص ملتزم وطموح، أبحث عن شريكة حياة صالحة",
    interests: ["القراءة", "الرياضة", "البرمجة"],
    languages: ["العربية", "الإنجليزية"],
    personalityTraits: null,
    values: ["الإخلاص", "الصدق", "التفاهم"],
    dealBreakers: ["التدخين", "عدم الالتزام الديني"]
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/profiles", data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      
      toast({
        title: "تم تحديث الملف الشخصي بنجاح",
        description: "جميع المعلومات تم حفظها",
      });
      
      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    },
    onError: (error: any) => {
      toast({
        title: "حدث خطأ",
        description: error.message || "فشل تحديث الملف الشخصي",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">تعبئة الملف الشخصي السريعة</h1>
            <Button variant="ghost" size="icon" onClick={() => navigate("/profile")} data-testid="button-back">
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container max-w-3xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>معلومات شخصية تجريبية</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>العمر</Label>
                  <Input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                    data-testid="input-age"
                  />
                </div>

                <div>
                  <Label>المدينة</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    data-testid="input-city"
                  />
                </div>

                <div>
                  <Label>الجنسية</Label>
                  <Input
                    value={formData.nationality}
                    onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                    data-testid="input-nationality"
                  />
                </div>

                <div>
                  <Label>الحالة الاجتماعية</Label>
                  <Select 
                    value={formData.maritalStatus} 
                    onValueChange={(value) => setFormData({ ...formData, maritalStatus: value })}
                  >
                    <SelectTrigger data-testid="select-marital-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="أعزب">أعزب</SelectItem>
                      <SelectItem value="متزوج">متزوج</SelectItem>
                      <SelectItem value="مطلق">مطلق</SelectItem>
                      <SelectItem value="أرمل">أرمل</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>الطول (سم)</Label>
                  <Input
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: parseInt(e.target.value) })}
                    data-testid="input-height"
                  />
                </div>

                <div>
                  <Label>البنية الجسدية</Label>
                  <Input
                    value={formData.bodyType}
                    onChange={(e) => setFormData({ ...formData, bodyType: e.target.value })}
                    data-testid="input-body-type"
                  />
                </div>

                <div>
                  <Label>المستوى التعليمي</Label>
                  <Input
                    value={formData.educationLevel}
                    onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
                    data-testid="input-education"
                  />
                </div>

                <div>
                  <Label>المهنة</Label>
                  <Input
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    data-testid="input-occupation"
                  />
                </div>

                <div>
                  <Label>الدخل</Label>
                  <Input
                    value={formData.income}
                    onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                    data-testid="input-income"
                  />
                </div>

                <div>
                  <Label>الالتزام الديني</Label>
                  <Select 
                    value={formData.religiosity} 
                    onValueChange={(value) => setFormData({ ...formData, religiosity: value })}
                  >
                    <SelectTrigger data-testid="select-religiosity">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ملتزم جداً">ملتزم جداً</SelectItem>
                      <SelectItem value="ملتزم">ملتزم</SelectItem>
                      <SelectItem value="متوسط">متوسط</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>الصلاة</Label>
                  <Select 
                    value={formData.prayer} 
                    onValueChange={(value) => setFormData({ ...formData, prayer: value })}
                  >
                    <SelectTrigger data-testid="select-prayer">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="في المسجد">في المسجد</SelectItem>
                      <SelectItem value="في البيت">في البيت</SelectItem>
                      <SelectItem value="أحياناً">أحياناً</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>التدخين</Label>
                  <Select 
                    value={formData.smoking} 
                    onValueChange={(value) => setFormData({ ...formData, smoking: value })}
                  >
                    <SelectTrigger data-testid="select-smoking">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="لا أدخن">لا أدخن</SelectItem>
                      <SelectItem value="أدخن أحياناً">أدخن أحياناً</SelectItem>
                      <SelectItem value="مدخن">مدخن</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>نبذة شخصية</Label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  data-testid="textarea-bio"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full gap-2" 
                size="lg"
                disabled={updateProfileMutation.isPending}
                data-testid="button-save-profile"
              >
                <Save className="w-5 h-5" />
                {updateProfileMutation.isPending ? "جاري الحفظ..." : "حفظ المعلومات"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
