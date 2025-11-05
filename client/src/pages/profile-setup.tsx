import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

const steps = [
  { id: 1, title: "المعلومات الأساسية" },
  { id: 2, title: "التعليم والعمل" },
  { id: 3, title: "القيم الدينية" },
  { id: 4, title: "الاهتمامات والتفضيلات" }
];

export default function ProfileSetup() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    age: "",
    city: "",
    nationality: "",
    maritalStatus: "",
    height: "",
    educationLevel: "",
    occupation: "",
    income: "",
    religiosity: "",
    prayer: "",
    bio: "",
    interests: ""
  });

  const progress = (currentStep / steps.length) * 100;

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete profile setup
      setLocation("/dashboard");
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-center mb-4">إكمال الملف الشخصي</h1>
          <Progress value={progress} className="h-2" data-testid="progress-profile" />
          <div className="flex justify-between mt-4">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`flex flex-col items-center flex-1 ${
                  step.id === currentStep ? "text-primary" : step.id < currentStep ? "text-primary/70" : "text-muted-foreground"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                  step.id === currentStep ? "bg-primary text-primary-foreground" :
                  step.id < currentStep ? "bg-primary/20 text-primary" : "bg-muted"
                }`}>
                  {step.id < currentStep ? <Check className="w-5 h-5" /> : step.id}
                </div>
                <span className="text-xs text-center hidden md:block">{step.title}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Form Content */}
      <div className="container max-w-3xl mx-auto px-4 py-8">
        <Card className="p-8">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">المعلومات الأساسية</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="age">العمر</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => updateField("age", e.target.value)}
                    placeholder="مثال: 28"
                    className="h-12"
                    data-testid="input-age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">المدينة</Label>
                  <Select value={formData.city} onValueChange={(value) => updateField("city", value)}>
                    <SelectTrigger className="h-12" id="city" data-testid="select-city">
                      <SelectValue placeholder="اختر المدينة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="riyadh">الرياض</SelectItem>
                      <SelectItem value="jeddah">جدة</SelectItem>
                      <SelectItem value="dammam">الدمام</SelectItem>
                      <SelectItem value="mecca">مكة المكرمة</SelectItem>
                      <SelectItem value="medina">المدينة المنورة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nationality">الجنسية</Label>
                  <Input
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    placeholder="مثال: سعودي"
                    className="h-12"
                    data-testid="input-nationality"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maritalStatus">الحالة الاجتماعية</Label>
                  <Select value={formData.maritalStatus} onValueChange={(value) => updateField("maritalStatus", value)}>
                    <SelectTrigger className="h-12" id="maritalStatus" data-testid="select-marital-status">
                      <SelectValue placeholder="اختر الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">أعزب/عزباء</SelectItem>
                      <SelectItem value="divorced">مطلق/مطلقة</SelectItem>
                      <SelectItem value="widowed">أرمل/أرملة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height">الطول (سم)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => updateField("height", e.target.value)}
                    placeholder="مثال: 175"
                    className="h-12"
                    data-testid="input-height"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Education & Career */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">التعليم والعمل</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="educationLevel">المستوى التعليمي</Label>
                  <Select value={formData.educationLevel} onValueChange={(value) => updateField("educationLevel", value)}>
                    <SelectTrigger className="h-12" id="educationLevel" data-testid="select-education">
                      <SelectValue placeholder="اختر المستوى" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high-school">ثانوية عامة</SelectItem>
                      <SelectItem value="diploma">دبلوم</SelectItem>
                      <SelectItem value="bachelor">بكالوريوس</SelectItem>
                      <SelectItem value="master">ماجستير</SelectItem>
                      <SelectItem value="phd">دكتوراه</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="occupation">المهنة</Label>
                  <Input
                    id="occupation"
                    value={formData.occupation}
                    onChange={(e) => updateField("occupation", e.target.value)}
                    placeholder="مثال: مهندس"
                    className="h-12"
                    data-testid="input-occupation"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="income">الدخل الشهري (ريال)</Label>
                  <Select value={formData.income} onValueChange={(value) => updateField("income", value)}>
                    <SelectTrigger className="h-12" id="income" data-testid="select-income">
                      <SelectValue placeholder="اختر النطاق" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5000-10000">5,000 - 10,000</SelectItem>
                      <SelectItem value="10000-15000">10,000 - 15,000</SelectItem>
                      <SelectItem value="15000-25000">15,000 - 25,000</SelectItem>
                      <SelectItem value="25000+">أكثر من 25,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Religious Values */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">القيم الدينية</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="religiosity">مستوى الالتزام الديني</Label>
                  <Select value={formData.religiosity} onValueChange={(value) => updateField("religiosity", value)}>
                    <SelectTrigger className="h-12" id="religiosity" data-testid="select-religiosity">
                      <SelectValue placeholder="اختر المستوى" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="very-religious">ملتزم جداً</SelectItem>
                      <SelectItem value="religious">ملتزم</SelectItem>
                      <SelectItem value="moderate">متوسط</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prayer">الصلاة</Label>
                  <Select value={formData.prayer} onValueChange={(value) => updateField("prayer", value)}>
                    <SelectTrigger className="h-12" id="prayer" data-testid="select-prayer">
                      <SelectValue placeholder="اختر" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="always-masjid">دائماً في المسجد</SelectItem>
                      <SelectItem value="always-on-time">دائماً في وقتها</SelectItem>
                      <SelectItem value="mostly">أحياناً</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Interests */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">نبذة عنك واهتماماتك</h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="bio">نبذة تعريفية</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    placeholder="اكتب نبذة مختصرة عن نفسك وما تبحث عنه..."
                    className="min-h-32 resize-none"
                    data-testid="textarea-bio"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="interests">الاهتمامات</Label>
                  <Textarea
                    id="interests"
                    value={formData.interests}
                    onChange={(e) => updateField("interests", e.target.value)}
                    placeholder="مثال: القراءة، الرياضة، السفر، الطبخ..."
                    className="min-h-24 resize-none"
                    data-testid="textarea-interests"
                  />
                  <p className="text-xs text-muted-foreground">افصل بين الاهتمامات بفاصلة</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4 mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="min-h-12"
              data-testid="button-back"
            >
              <ArrowRight className="w-5 h-5 ml-2" />
              السابق
            </Button>
            
            <Button
              onClick={handleNext}
              className="min-h-12"
              data-testid="button-next"
            >
              {currentStep === steps.length ? (
                <>
                  <Check className="w-5 h-5 ml-2" />
                  إنهاء
                </>
              ) : (
                <>
                  التالي
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
