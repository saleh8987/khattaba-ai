import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { clientProfileSchema } from "@shared/schema";
import type { z } from "zod";

type ClientProfile = z.infer<typeof clientProfileSchema>;
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const TOTAL_STEPS = 7;

export default function ProfileSetup() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);

  const form = useForm<ClientProfile>({
    resolver: zodResolver(clientProfileSchema),
    defaultValues: {
      age: undefined,
      city: "",
      nationality: "",
      maritalStatus: "",
      height: undefined,
      bodyType: "",
      educationLevel: "",
      occupation: "",
      income: "",
      religiosity: "",
      prayer: "",
      hijab: "",
      beard: "",
      sect: "",
      familyStatus: "",
      children: 0,
      wantChildren: false,
      smoking: "",
      relocate: false,
      bio: "",
      interests: [],
      languages: [],
      personalityTraits: null,
      values: [],
      dealBreakers: [],
    },
  });

  const createProfileMutation = useMutation({
    mutationFn: async (data: ClientProfile) => {
      return apiRequest("POST", "/api/profiles", data);
    },
    onSuccess: async () => {
      // Wait for user cache to update before navigating
      await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      await queryClient.refetchQueries({ queryKey: ["/api/user"] });
      
      toast({
        title: "تم إنشاء الملف الشخصي بنجاح",
        description: "يمكنك الآن إكمال المقابلة الصوتية الذكية",
      });
      
      // Small delay to ensure state updates before navigation
      setTimeout(() => {
        navigate("/interactive-interview");
      }, 100);
    },
    onError: (error: any) => {
      toast({
        title: "حدث خطأ",
        description: error.message || "فشل إنشاء الملف الشخصي",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ClientProfile) => {
    // Required fields that must always be included in the payload
    const requiredFields = new Set([
      'age', 'city', 'nationality', 'maritalStatus',
      'educationLevel', 'occupation',
      'religiosity', 'prayer', 'smoking'
    ]);
    
    // Clean up empty optional fields
    const cleanedData: any = {};
    
    Object.keys(data).forEach((key) => {
      const value = (data as any)[key];
      
      // Always include required fields with their actual values (including undefined)
      // This ensures they're present in the payload for server-side validation
      if (requiredFields.has(key)) {
        cleanedData[key] = value;
        return;
      }
      
      // Skip empty strings, undefined, null for optional fields
      if (value === "" || value === undefined || value === null) {
        return;
      }
      
      // Skip empty arrays
      if (Array.isArray(value) && value.length === 0) {
        return;
      }
      
      // Include non-empty values
      cleanedData[key] = value;
    });
    
    // Gender-specific fields
    if (user?.gender === "male") {
      delete cleanedData.hijab;
    } else {
      delete cleanedData.beard;
    }

    console.log("Submitting profile data:", cleanedData);
    createProfileMutation.mutate(cleanedData);
  };

  const nextStep = async () => {
    const fieldsToValidate = getFieldsForStep(currentStep);
    const isValid = await form.trigger(fieldsToValidate);
    
    if (isValid) {
      if (currentStep === TOTAL_STEPS) {
        form.handleSubmit(onSubmit)();
      } else {
        setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
      }
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const progress = (currentStep / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b py-4 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-center mb-2" data-testid="text-page-title">
            إنشاء ملفك الشخصي
          </h1>
          <p className="text-center text-muted-foreground mb-3 text-sm" data-testid="text-page-description">
            أكمل المعلومات التالية لنساعدك في إيجاد الشريك المناسب
          </p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>الخطوة {currentStep} من {TOTAL_STEPS}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} data-testid="progress-profile-completion" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6 pb-32">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{getStepTitle(currentStep)}</CardTitle>
              <CardDescription>{getStepDescription(currentStep)}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); nextStep(); }}>
                  {currentStep === 1 && <Step1BasicInfo form={form} />}
                  {currentStep === 2 && <Step2PhysicalAttributes form={form} userGender={user?.gender || undefined} />}
                  {currentStep === 3 && <Step3EducationCareer form={form} />}
                  {currentStep === 4 && <Step4ReligiousCultural form={form} userGender={user?.gender || undefined} />}
                  {currentStep === 5 && <Step5Family form={form} />}
                  {currentStep === 6 && <Step6Lifestyle form={form} />}
                  {currentStep === 7 && <Step7AboutYou form={form} />}

                  {/* Action Buttons - Inside Form with Sticky Positioning */}
                  <div className="sticky bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t pt-6 pb-4 -mx-6 px-6 mt-8">
                    <div className="flex gap-3">
                      {currentStep > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={prevStep}
                          className="flex-1"
                          size="lg"
                          data-testid="button-prev-step"
                        >
                          <ChevronRight className="w-5 h-5 ml-2" />
                          السابق
                        </Button>
                      )}
                      <Button
                        type="submit"
                        disabled={createProfileMutation.isPending}
                        className="flex-1"
                        size="lg"
                        data-testid="button-next-step"
                      >
                        {currentStep === TOTAL_STEPS ? (
                          createProfileMutation.isPending ? (
                            <>
                              <span className="animate-pulse">جاري الحفظ...</span>
                            </>
                          ) : (
                            <>
                              حفظ الملف الشخصي ✓
                            </>
                          )
                        ) : (
                          <>
                            التالي
                            <ChevronLeft className="w-5 h-5 mr-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Step 1: Basic Info
function Step1BasicInfo({ form }: { form: any }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="age"
        render={({ field }) => (
          <FormItem>
            <FormLabel>العمر *</FormLabel>
            <FormControl>
              <Input
                type="number"
                {...field}
                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                data-testid="input-age"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="city"
        render={({ field }) => (
          <FormItem>
            <FormLabel>المدينة *</FormLabel>
            <FormControl>
              <Input {...field} placeholder="مثال: الرياض، جدة، القاهرة" data-testid="input-city" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="nationality"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الجنسية *</FormLabel>
            <FormControl>
              <Input {...field} placeholder="مثال: سعودي، مصري، إماراتي" data-testid="input-nationality" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="maritalStatus"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الحالة الاجتماعية *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger data-testid="select-marital-status">
                  <SelectValue placeholder="اختر الحالة الاجتماعية" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="أعزب">أعزب</SelectItem>
                <SelectItem value="مطلق">مطلق</SelectItem>
                <SelectItem value="أرمل">أرمل</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 2: Physical Attributes
function Step2PhysicalAttributes({ form, userGender }: { form: any; userGender?: string }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="height"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الطول (سم)</FormLabel>
            <FormControl>
              <Input
                type="number"
                {...field}
                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                placeholder="مثال: 170"
                data-testid="input-height"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="bodyType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>البنية الجسدية</FormLabel>
            <Select onValueChange={field.onChange} value={field.value || ""}>
              <FormControl>
                <SelectTrigger data-testid="select-body-type">
                  <SelectValue placeholder="اختر البنية الجسدية" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="نحيف">نحيف</SelectItem>
                <SelectItem value="رياضي">رياضي</SelectItem>
                <SelectItem value="متوسط">متوسط</SelectItem>
                <SelectItem value="ممتلئ">ممتلئ</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 3: Education & Career
function Step3EducationCareer({ form }: { form: any }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="educationLevel"
        render={({ field }) => (
          <FormItem>
            <FormLabel>المستوى التعليمي *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger data-testid="select-education-level">
                  <SelectValue placeholder="اختر المستوى التعليمي" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="ثانوي">ثانوي</SelectItem>
                <SelectItem value="دبلوم">دبلوم</SelectItem>
                <SelectItem value="بكالوريوس">بكالوريوس</SelectItem>
                <SelectItem value="ماجستير">ماجستير</SelectItem>
                <SelectItem value="دكتوراه">دكتوراه</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="occupation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>المهنة *</FormLabel>
            <FormControl>
              <Input {...field} placeholder="مثال: مهندس، طبيب، معلم" data-testid="input-occupation" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="income"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الدخل الشهري</FormLabel>
            <Select onValueChange={field.onChange} value={field.value || ""}>
              <FormControl>
                <SelectTrigger data-testid="select-income">
                  <SelectValue placeholder="اختر النطاق" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="أقل من 5000">أقل من 5000 ريال</SelectItem>
                <SelectItem value="5000-10000">5000-10000 ريال</SelectItem>
                <SelectItem value="10000-20000">10000-20000 ريال</SelectItem>
                <SelectItem value="20000-30000">20000-30000 ريال</SelectItem>
                <SelectItem value="أكثر من 30000">أكثر من 30000 ريال</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 4: Religious & Cultural
function Step4ReligiousCultural({ form, userGender }: { form: any; userGender?: string }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="religiosity"
        render={({ field }) => (
          <FormItem>
            <FormLabel>مستوى التدين *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger data-testid="select-religiosity">
                  <SelectValue placeholder="اختر مستوى التدين" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="ملتزم جداً">ملتزم جداً</SelectItem>
                <SelectItem value="ملتزم">ملتزم</SelectItem>
                <SelectItem value="متوسط">متوسط</SelectItem>
                <SelectItem value="غير ملتزم">غير ملتزم</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="prayer"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الالتزام بالصلاة *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger data-testid="select-prayer">
                  <SelectValue placeholder="اختر مستوى الالتزام" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="دائماً">دائماً</SelectItem>
                <SelectItem value="أحياناً">أحياناً</SelectItem>
                <SelectItem value="نادراً">نادراً</SelectItem>
                <SelectItem value="لا">لا</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {userGender === "female" && (
        <FormField
          control={form.control}
          name="hijab"
          render={({ field }) => (
            <FormItem>
              <FormLabel>الحجاب</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger data-testid="select-hijab">
                    <SelectValue placeholder="اختر" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="نعم">نعم</SelectItem>
                  <SelectItem value="لا">لا</SelectItem>
                  <SelectItem value="أحياناً">أحياناً</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {userGender === "male" && (
        <FormField
          control={form.control}
          name="beard"
          render={({ field }) => (
            <FormItem>
              <FormLabel>اللحية</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger data-testid="select-beard">
                    <SelectValue placeholder="اختر" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="نعم">نعم</SelectItem>
                  <SelectItem value="لا">لا</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        control={form.control}
        name="sect"
        render={({ field }) => (
          <FormItem>
            <FormLabel>المذهب</FormLabel>
            <FormControl>
              <Input {...field} placeholder="مثال: سني، شيعي" data-testid="input-sect" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 5: Family
function Step5Family({ form }: { form: any }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="familyStatus"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الوضع العائلي</FormLabel>
            <FormControl>
              <Input {...field} placeholder="مثال: مع العائلة، مستقل" data-testid="input-family-status" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="children"
        render={({ field }) => (
          <FormItem>
            <FormLabel>عدد الأطفال</FormLabel>
            <FormControl>
              <Input
                type="number"
                {...field}
                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                data-testid="input-children"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="wantChildren"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
                data-testid="checkbox-want-children"
              />
            </FormControl>
            <div className="space-y-1 leading-none mr-3">
              <FormLabel>أرغب في إنجاب الأطفال مستقبلاً</FormLabel>
            </div>
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 6: Lifestyle
function Step6Lifestyle({ form }: { form: any }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="smoking"
        render={({ field }) => (
          <FormItem>
            <FormLabel>التدخين *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger data-testid="select-smoking">
                  <SelectValue placeholder="اختر" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="لا">لا</SelectItem>
                <SelectItem value="نعم">نعم</SelectItem>
                <SelectItem value="أحياناً">أحياناً</SelectItem>
                <SelectItem value="سابقاً">سابقاً</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="relocate"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
                data-testid="checkbox-relocate"
              />
            </FormControl>
            <div className="space-y-1 leading-none mr-3">
              <FormLabel>مستعد للانتقال إلى مدينة أخرى</FormLabel>
            </div>
          </FormItem>
        )}
      />
    </div>
  );
}

// Step 7: About You
function Step7AboutYou({ form }: { form: any }) {
  const [interestInput, setInterestInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");

  const addInterest = () => {
    if (interestInput.trim()) {
      const current = form.getValues("interests") || [];
      form.setValue("interests", [...current, interestInput.trim()]);
      setInterestInput("");
    }
  };

  const removeInterest = (index: number) => {
    const current = form.getValues("interests") || [];
    form.setValue("interests", current.filter((_: any, i: number) => i !== index));
  };

  const addLanguage = () => {
    if (languageInput.trim()) {
      const current = form.getValues("languages") || [];
      form.setValue("languages", [...current, languageInput.trim()]);
      setLanguageInput("");
    }
  };

  const removeLanguage = (index: number) => {
    const current = form.getValues("languages") || [];
    form.setValue("languages", current.filter((_: any, i: number) => i !== index));
  };

  const interests = form.watch("interests") || [];
  const languages = form.watch("languages") || [];

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="bio"
        render={({ field }) => (
          <FormItem>
            <FormLabel>نبذة عنك</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                placeholder="اكتب نبذة موجزة عن شخصيتك وما تبحث عنه"
                className="min-h-[120px]"
                data-testid="textarea-bio"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="space-y-2">
        <FormLabel>الاهتمامات</FormLabel>
        <div className="flex gap-2">
          <Input
            value={interestInput}
            onChange={(e) => setInterestInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
            placeholder="أضف اهتماماتك (اضغط Enter للإضافة)"
            data-testid="input-interest"
          />
          <Button type="button" onClick={addInterest} variant="outline" data-testid="button-add-interest">
            إضافة
          </Button>
        </div>
        {interests.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {interests.map((interest: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-sm"
                data-testid={`badge-interest-${index}`}
              >
                {interest}
                <button
                  type="button"
                  onClick={() => removeInterest(index)}
                  className="hover-elevate rounded-full w-4 h-4 flex items-center justify-center"
                  data-testid={`button-remove-interest-${index}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <FormLabel>اللغات</FormLabel>
        <div className="flex gap-2">
          <Input
            value={languageInput}
            onChange={(e) => setLanguageInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())}
            placeholder="أضف اللغات التي تتحدثها (اضغط Enter للإضافة)"
            data-testid="input-language"
          />
          <Button type="button" onClick={addLanguage} variant="outline" data-testid="button-add-language">
            إضافة
          </Button>
        </div>
        {languages.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {languages.map((language: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-sm"
                data-testid={`badge-language-${index}`}
              >
                {language}
                <button
                  type="button"
                  onClick={() => removeLanguage(index)}
                  className="hover-elevate rounded-full w-4 h-4 flex items-center justify-center"
                  data-testid={`button-remove-language-${index}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Helper functions
function getStepTitle(step: number): string {
  const titles = [
    "",
    "المعلومات الأساسية",
    "الصفات الجسدية",
    "التعليم والمهنة",
    "الجانب الديني والثقافي",
    "العائلة",
    "نمط الحياة",
    "عن نفسك",
  ];
  return titles[step];
}

function getStepDescription(step: number): string {
  const descriptions = [
    "",
    "أدخل المعلومات الأساسية عن نفسك",
    "أضف معلومات عن طولك وبنيتك الجسدية",
    "أخبرنا عن تعليمك ومهنتك",
    "شاركنا معلومات عن التزامك الديني",
    "معلومات عن وضعك العائلي",
    "أخبرنا عن نمط حياتك",
    "اكتب نبذة عنك وأضف اهتماماتك",
  ];
  return descriptions[step];
}

function getFieldsForStep(step: number): any[] {
  const stepFields = [
    [],
    ["age", "city", "nationality", "maritalStatus"],
    [], // Physical attributes are optional
    ["educationLevel", "occupation"],
    ["religiosity", "prayer"],
    [], // Family fields are optional
    ["smoking"],
    [], // About you fields are optional
  ];
  return stepFields[step];
}
