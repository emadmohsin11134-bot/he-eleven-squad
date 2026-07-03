"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  ChevronLeft,
  Upload,
  Check,
  User,
  GraduationCap,
  Target,
  BookOpen,
  Palette,
  Bell,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";

type Step =
  | "welcome"
  | "profile"
  | "academic"
  | "goals"
  | "subjects"
  | "theme"
  | "notifications"
  | "review"
  | "success";

interface OnboardingData {
  fullName: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  gender: string;
  dateOfBirth: string;
  country: string;
  state: string;
  city: string;
  targetExam: string;
  currentClass: string;
  targetYear: number;
  schoolCoaching: string;
  dailyStudyGoal: number;
  customStudyGoal: number;
  wakeUpTime: string;
  sleepTime: string;
  preferredStudySession: string;
  subjects: string[];
  theme: string;
  accentColor: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  dailyReminder: boolean;
  studyReminder: boolean;
  revisionReminder: boolean;
  weeklyReport: boolean;
}

const initialData: OnboardingData = {
  fullName: "",
  username: "",
  displayName: "",
  avatarUrl: "",
  gender: "",
  dateOfBirth: "",
  country: "",
  state: "",
  city: "",
  targetExam: "",
  currentClass: "",
  targetYear: 2027,
  schoolCoaching: "",
  dailyStudyGoal: 4,
  customStudyGoal: 0,
  wakeUpTime: "",
  sleepTime: "",
  preferredStudySession: "",
  subjects: [],
  theme: "dark",
  accentColor: "blue",
  emailNotifications: true,
  pushNotifications: true,
  dailyReminder: true,
  studyReminder: true,
  revisionReminder: true,
  weeklyReport: true,
};

const ProfileSetupPage = () => {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const supabase = createClient();

  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  const [data, setData] = useState<OnboardingData>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const stepOrder: Step[] = [
    "welcome",
    "profile",
    "academic",
    "goals",
    "subjects",
    "theme",
    "notifications",
    "review",
  ];

  const currentStepIndex = stepOrder.indexOf(currentStep);
  const progress = ((currentStepIndex + 1) / stepOrder.length) * 100;

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }

    if (profile?.onboarding_completed) {
      router.push("/dashboard");
    }

    if (profile) {
      setData((prev) => ({
        ...prev,
        fullName: profile.full_name || "",
        username: profile.username || "",
        displayName: profile.display_name || "",
        avatarUrl: profile.avatar_url || "",
        gender: profile.gender || "",
        dateOfBirth: profile.date_of_birth || "",
        country: profile.country || "",
        state: profile.state || "",
        city: profile.city || "",
        targetExam: profile.target_exam || "",
        currentClass: profile.current_class || "",
        targetYear: profile.target_year || 2027,
        schoolCoaching: profile.school_coaching || "",
      }));
    }
  }, [user, profile, loading, router]);

  const handleNext = (nextStep?: Step) => {
    if (nextStep) {
      setCurrentStep(nextStep);
    } else if (currentStepIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(stepOrder[currentStepIndex - 1]);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarFile || !user) return data.avatarUrl;

    const fileExt = avatarFile.name.split(".").pop();
    const filePath = `${user.id}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, avatarFile);

    if (uploadError) {
      toast({ title: "Error uploading avatar", description: uploadError.message, variant: "destructive" });
      return data.avatarUrl;
    }

    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(filePath);
    return urlData.publicUrl;
  };

  const handleFinish = async () => {
    setIsSaving(true);

    try {
      const avatarUrl = await uploadAvatar();

      const profileData = {
        full_name: data.fullName,
        username: data.username,
        display_name: data.displayName,
        avatar_url: avatarUrl,
        gender: data.gender || null,
        date_of_birth: data.dateOfBirth || null,
        country: data.country,
        state: data.state,
        city: data.city,
        target_exam: data.targetExam,
        current_class: data.currentClass,
        target_year: data.targetYear,
        school_coaching: data.schoolCoaching || null,
        onboarding_completed: true,
      };

      const { error: profileError } = await supabase
        .from("profiles")
        .update(profileData)
        .eq("user_id", user?.id);

      if (profileError) throw profileError;

      const { error: studyPrefError } = await supabase.from("study_preferences").upsert({
        user_id: user?.id,
        daily_study_goal: data.dailyStudyGoal === -1 ? data.customStudyGoal : data.dailyStudyGoal,
        wake_up_time: data.wakeUpTime,
        sleep_time: data.sleepTime,
        preferred_study_session: data.preferredStudySession,
        subjects: data.subjects,
      });

      if (studyPrefError) throw studyPrefError;

      const { error: themePrefError } = await supabase.from("theme_preferences").upsert({
        user_id: user?.id,
        theme: data.theme,
        accent_color: data.accentColor,
      });

      if (themePrefError) throw themePrefError;

      const { error: notifError } = await supabase.from("notification_settings").upsert({
        user_id: user?.id,
        email_notifications: data.emailNotifications,
        push_notifications: data.pushNotifications,
        daily_reminder: data.dailyReminder,
        study_reminder: data.studyReminder,
        revision_reminder: data.revisionReminder,
        weekly_report: data.weeklyReport,
      });

      if (notifError) throw notifError;

      setCurrentStep("success");
    } catch (error: any) {
      toast({ title: "Error saving profile", description: error.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const WelcomeStep = () => (
    <div className="text-center space-y-6">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-6xl"
      >
        👋
      </motion.div>
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Welcome to The Eleven Squad
        </h1>
        <p className="text-xl text-muted-foreground">Let's personalize your study experience.</p>
      </div>
      <Button size="lg" onClick={() => handleNext("profile")} className="mt-8 w-full md:w-auto">
        Get Started <ChevronRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );

  const ProfileStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Profile Information</h2>
        <p className="text-muted-foreground">Tell us about yourself.</p>
      </div>

      <div className="flex flex-col items-center space-y-4 mb-6">
        <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          {avatarPreview || data.avatarUrl ? (
            <img
              src={avatarPreview || data.avatarUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-16 h-16 text-white/50" />
          )}
        </div>
        <Label htmlFor="avatar" className="cursor-pointer text-blue-400 hover:text-blue-300 flex items-center gap-2">
          <Upload className="w-4 h-4" /> Upload Profile Picture
        </Label>
        <Input id="avatar" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            placeholder="John Doe"
            value={data.fullName}
            onChange={(e) => setData({ ...data, fullName: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username *</Label>
          <Input
            id="username"
            placeholder="johndoe"
            value={data.username}
            onChange={(e) => setData({ ...data, username: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="displayName">Display Name (Optional)</Label>
          <Input
            id="displayName"
            placeholder="JD"
            value={data.displayName}
            onChange={(e) => setData({ ...data, displayName: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Gender (Optional)</Label>
          <select
            id="gender"
            value={data.gender}
            onChange={(e) => setData({ ...data, gender: e.target.value })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
          >
            <option value="">Select...</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="dateOfBirth">Date of Birth (Optional)</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={data.dateOfBirth}
            onChange={(e) => setData({ ...data, dateOfBirth: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country *</Label>
          <Input
            id="country"
            placeholder="India"
            value={data.country}
            onChange={(e) => setData({ ...data, country: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State *</Label>
          <Input
            id="state"
            placeholder="Maharashtra"
            value={data.state}
            onChange={(e) => setData({ ...data, state: e.target.value })}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="city">City *</Label>
          <Input
            id="city"
            placeholder="Mumbai"
            value={data.city}
            onChange={(e) => setData({ ...data, city: e.target.value })}
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={() => handleNext("academic")} disabled={!data.fullName || !data.username || !data.country || !data.state || !data.city}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const AcademicStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Academic Information</h2>
        <p className="text-muted-foreground">Tell us about your academic goals.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label>Target Exam *</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {["NEET", "JEE", "CUET", "Boards", "Other"].map((exam) => (
              <div
                key={exam}
                onClick={() => setData({ ...data, targetExam: exam })}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  data.targetExam === exam
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <span className="font-medium">{exam}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Current Class *</Label>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {["9", "10", "11", "12", "Dropper"].map((cls) => (
              <div
                key={cls}
                onClick={() => setData({ ...data, currentClass: cls })}
                className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all ${
                  data.currentClass === cls
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <span className="font-medium">{cls}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Target Year *</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[2027, 2028, 2029, 2030].map((year) => (
              <div
                key={year}
                onClick={() => setData({ ...data, targetYear: year })}
                className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all ${
                  data.targetYear === year
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <span className="font-medium">{year}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="schoolCoaching">School / Coaching (Optional)</Label>
          <Input
            id="schoolCoaching"
            placeholder="Your school or coaching name"
            value={data.schoolCoaching}
            onChange={(e) => setData({ ...data, schoolCoaching: e.target.value })}
          />
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={() => handleNext("goals")} disabled={!data.targetExam || !data.currentClass}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const GoalsStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Study Goals</h2>
        <p className="text-muted-foreground">Set your study routine.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label>Daily Study Goal *</Label>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {[2, 4, 6, 8, 10].map((hours) => (
              <div
                key={hours}
                onClick={() => setData({ ...data, dailyStudyGoal: hours })}
                className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all ${
                  data.dailyStudyGoal === hours
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <span className="font-medium">{hours}h</span>
              </div>
            ))}
            <div
              onClick={() => setData({ ...data, dailyStudyGoal: -1 })}
              className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all ${
                data.dailyStudyGoal === -1
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-border hover:border-blue-300"
              }`}
            >
              <span className="font-medium">Custom</span>
            </div>
          </div>
          {data.dailyStudyGoal === -1 && (
            <div className="mt-3">
              <Input
                type="number"
                placeholder="Enter custom hours"
                value={data.customStudyGoal}
                onChange={(e) => setData({ ...data, customStudyGoal: parseInt(e.target.value) || 0 })}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="wakeUpTime">Wake-up Time</Label>
            <Input
              id="wakeUpTime"
              type="time"
              value={data.wakeUpTime}
              onChange={(e) => setData({ ...data, wakeUpTime: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sleepTime">Sleep Time</Label>
            <Input
              id="sleepTime"
              type="time"
              value={data.sleepTime}
              onChange={(e) => setData({ ...data, sleepTime: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label>Preferred Study Session</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {["Morning", "Afternoon", "Evening", "Night"].map((session) => (
              <div
                key={session}
                onClick={() => setData({ ...data, preferredStudySession: session })}
                className={`p-3 rounded-lg border-2 text-center cursor-pointer transition-all ${
                  data.preferredStudySession === session
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <span className="font-medium">{session}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={() => handleNext("subjects")}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const SubjectsStep = () => {
    const subjects = [
      "Physics",
      "Chemistry",
      "Botany",
      "Zoology",
      "Mathematics",
      "Biology",
      "English",
      "Other",
    ];

    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Subjects</h2>
          <p className="text-muted-foreground">Select the subjects you're studying.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {subjects.map((subject) => (
            <div
              key={subject}
              onClick={() => {
                const newSubjects = data.subjects.includes(subject)
                  ? data.subjects.filter((s) => s !== subject)
                  : [...data.subjects, subject];
                setData({ ...data, subjects: newSubjects });
              }}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center gap-2 ${
                data.subjects.includes(subject)
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-border hover:border-blue-300"
              }`}
            >
              {data.subjects.includes(subject) && <Check className="w-4 h-4 text-blue-500" />}
              <span className="font-medium">{subject}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={handleBack}>
            <ChevronLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button onClick={() => handleNext("theme")} disabled={data.subjects.length === 0}>
            Next <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const ThemeStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Theme</h2>
        <p className="text-muted-foreground">Customize your experience.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label>Choose Theme</Label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "dark", label: "Dark", icon: "🌙" },
              { id: "light", label: "Light", icon: "☀️" },
              { id: "system", label: "System", icon: "🖥️" },
            ].map((theme) => (
              <div
                key={theme.id}
                onClick={() => setData({ ...data, theme: theme.id })}
                className={`p-4 rounded-lg border-2 text-center cursor-pointer transition-all ${
                  data.theme === theme.id
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-blue-300"
                }`}
              >
                <div className="text-2xl mb-2">{theme.icon}</div>
                <span className="font-medium">{theme.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Accent Color</Label>
          <div className="flex gap-3">
            {[
              { id: "blue", color: "bg-blue-500" },
              { id: "purple", color: "bg-purple-500" },
              { id: "green", color: "bg-green-500" },
              { id: "red", color: "bg-red-500" },
            ].map((accent) => (
              <button
                key={accent.id}
                onClick={() => setData({ ...data, accentColor: accent.id })}
                className={`w-10 h-10 rounded-full ${accent.color} transition-transform hover:scale-110 ${
                  data.accentColor === accent.id ? "ring-2 ring-offset-2 ring-offset-background ring-white" : ""
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={() => handleNext("notifications")}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const NotificationsStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Notifications</h2>
        <p className="text-muted-foreground">Choose what notifications you want to receive.</p>
      </div>

      <div className="space-y-4">
        {[
          { id: "emailNotifications", label: "Email Notifications" },
          { id: "pushNotifications", label: "Push Notifications" },
          { id: "dailyReminder", label: "Daily Reminder" },
          { id: "studyReminder", label: "Study Reminder" },
          { id: "revisionReminder", label: "Revision Reminder" },
          { id: "weeklyReport", label: "Weekly Report" },
        ].map((notif) => (
          <div key={notif.id} className="flex items-center space-x-3">
            <Checkbox
              id={notif.id}
              checked={data[notif.id as keyof OnboardingData] as boolean}
              onCheckedChange={(checked) =>
                setData({ ...data, [notif.id]: checked as boolean })
              }
            />
            <Label htmlFor={notif.id} className="cursor-pointer font-normal">
              {notif.label}
            </Label>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={() => handleNext("review")}>
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const ReviewStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Review</h2>
        <p className="text-muted-foreground">Check your information before finishing.</p>
      </div>

      <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <User className="w-5 h-5" /> Profile
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-muted-foreground">Full Name:</div>
            <div>{data.fullName}</div>
            <div className="text-muted-foreground">Username:</div>
            <div>{data.username}</div>
            {data.displayName && (
              <>
                <div className="text-muted-foreground">Display Name:</div>
                <div>{data.displayName}</div>
              </>
            )}
            <div className="text-muted-foreground">Location:</div>
            <div>{data.city}, {data.state}, {data.country}</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <GraduationCap className="w-5 h-5" /> Academic
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-muted-foreground">Target Exam:</div>
            <div>{data.targetExam}</div>
            <div className="text-muted-foreground">Current Class:</div>
            <div>{data.currentClass}</div>
            <div className="text-muted-foreground">Target Year:</div>
            <div>{data.targetYear}</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Target className="w-5 h-5" /> Goals
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-muted-foreground">Daily Goal:</div>
            <div>{data.dailyStudyGoal === -1 ? `${data.customStudyGoal}h (Custom)` : `${data.dailyStudyGoal}h`}</div>
            <div className="text-muted-foreground">Preferred Session:</div>
            <div>{data.preferredStudySession}</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Subjects
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.subjects.map((subj) => (
              <span key={subj} className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm">
                {subj}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Palette className="w-5 h-5" /> Theme
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-muted-foreground">Theme:</div>
            <div className="capitalize">{data.theme}</div>
            <div className="text-muted-foreground">Accent:</div>
            <div className="capitalize">{data.accentColor}</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Bell className="w-5 h-5" /> Notifications
          </h3>
          <div className="text-sm text-muted-foreground">
            {Object.entries({
              "Email": data.emailNotifications,
              "Push": data.pushNotifications,
              "Daily Reminder": data.dailyReminder,
              "Study Reminder": data.studyReminder,
              "Revision Reminder": data.revisionReminder,
              "Weekly Report": data.weeklyReport,
            }).filter(([_, enabled]) => enabled).map(([name]) => name).join(", ")}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={handleFinish} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            "Finish Setup"
          )}
        </Button>
      </div>
    </div>
  );

  const SuccessStep = () => (
    <div className="text-center space-y-6 py-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="text-8xl"
      >
        🎉
      </motion.div>
      <div className="space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Welcome to The Eleven Squad!
        </h2>
        <p className="text-lg text-muted-foreground">Your study journey starts now.</p>
      </div>
      <Button size="lg" onClick={() => router.push("/dashboard")} className="mt-4">
        Go to Dashboard <ChevronRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );

  const renderStep = () => {
    switch (currentStep) {
      case "welcome":
        return <WelcomeStep />;
      case "profile":
        return <ProfileStep />;
      case "academic":
        return <AcademicStep />;
      case "goals":
        return <GoalsStep />;
      case "subjects":
        return <SubjectsStep />;
      case "theme":
        return <ThemeStep />;
      case "notifications":
        return <NotificationsStep />;
      case "review":
        return <ReviewStep />;
      case "success":
        return <SuccessStep />;
      default:
        return <WelcomeStep />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <Card className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-xl border-slate-800 shadow-2xl">
          <CardHeader className="pb-4">
            {currentStep !== "welcome" && currentStep !== "success" && (
              <div className="space-y-3">
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Step {currentStepIndex + 1} of {stepOrder.length}</span>
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent className="pt-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileSetupPage;
