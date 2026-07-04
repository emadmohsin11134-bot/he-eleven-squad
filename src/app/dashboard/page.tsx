"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Calendar,
  ClipboardList,
  BookOpen,
  Clock,
  FileText,
  TestTube,
  Users,
  Trophy,
  Award,
  Settings,
  LogOut,
  Search,
  Bell,
  MessageSquare,
  User,
  Menu,
  X,
  Plus,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock3,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";

// --- Types ---
interface Task {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  start_time: string;
  end_time: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface StudySession {
  id: string;
  user_id: string;
  duration: number; // in seconds
  date: string;
  created_at: string;
}

const DashboardPage = () => {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [loadingData, setLoadingData] = useState(true);

  // --- Effects ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (pomodoroActive) {
      interval = setInterval(() => {
      setPomodoroSeconds((prev) => {
          if (prev <= 1) {
            setPomodoroActive(false);
            toast({ title: "Pomodoro Complete! 🎉" });
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pomodoroActive]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    // Mock data for now (we'll use real Supabase later)
    setLoadingData(false);
    setTasks([
      { id: "1", user_id: user?.id || "", title: "Complete Physics DPP", subject: "Physics", start_time: "09:00", end_time: "10:00", priority: "high", completed: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: "2", user_id: user?.id || "", title: "Chemistry Revision", subject: "Chemistry", start_time: "10:30", end_time: "11:30", priority: "medium", completed: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: "3", user_id: user?.id || "", title: "Math Practice", subject: "Mathematics", start_time: "14:00", end_time: "15:30", priority: "high", completed: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    ]);
    setStudySessions([
        { id: "1", user_id: user?.id || "", duration: 3600, date: new Date().toISOString(), created_at: new Date().toISOString() }
    ]);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getGreeting = (date: Date) => {
    const hour = date.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const toggleTask = async (taskId: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: Calendar, label: "Today's Routine", href: '/dashboard/routine' },
    { icon: ClipboardList, label: 'Planner', href: '/dashboard/planner' },
    { icon: BookOpen, label: 'Backlog', href: '/dashboard/backlog' },
    { icon: Clock, label: 'Subjects', href: '/dashboard/subjects' },
    { icon: Clock3, label: 'Pomodoro', href: '/dashboard/pomodoro' },
    { icon: FileText, label: 'Notes', href: '/dashboard/notes' },
    { icon: TestTube, label: 'Mock Tests', href: '/dashboard/mock-tests' },
    { icon: Users, label: 'Community', href: '/dashboard/community' },
    { icon: Trophy, label: 'Leaderboard', href: '/dashboard/leaderboard' },
    { icon: Award, label: 'Achievements', href: '/dashboard/achievements' },
  ];

  const quickActions = [
    { label: '+ Add Routine', icon: Plus, color: 'from-blue-500 to-blue-600' },
    { label: 'Start Pomodoro', icon: Play, color: 'from-purple-500 to-purple-600', action: () => setPomodoroActive(!pomodoroActive) },
    { label: 'Add Note', icon: FileText, color: 'from-green-500 to-green-600' },
    { label: 'Open Backlog', icon: BookOpen, color: 'from-orange-500 to-orange-600' },
  ];

  const subjectsData = [
    { name: 'Physics', progress: 65, lectures: 12, dpp: 8, revision: 40, weak: 'Mechanics' },
    { name: 'Chemistry', progress: 45, lectures: 10, dpp: 5, revision: 25, weak: 'Organic' },
    { name: 'Botany', progress: 80, lectures: 15, dpp: 12, revision: 60, weak: 'Plant Physiology' },
    { name: 'Zoology', progress: 55, lectures: 11, dpp: 7, revision: 35, weak: 'Genetics' },
  ];

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const completionPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalStudyTime = studySessions.reduce((sum, s) => sum + s.duration, 0) + timerSeconds;
  const totalStudyHours = Math.floor(totalStudyTime / 3600);

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-pulse text-xl">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 80 }}
        className="bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex flex-col"
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            The Eleven Squad
          </h1>}
          {!sidebarOpen && <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500">11</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {sidebarItems.map((item, index) => (
          <button
            key={index}
            onClick={() => router.push(item.href)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all hover:bg-slate-800/50 ${
              item.href === '/dashboard' ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={() => router.push('/settings')}
            className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-400 hover:bg-slate-800/50 transition-all"
          >
            <Settings className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Settings</span>}
          </button>
          <button 
            onClick={async () => {
              await supabase.auth.signOut()
              router.push('/')
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-slate-900/50 backdrop-blur-xl border-b border-slate-800 p-4 flex items-center gap-6">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-slate-800">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input placeholder="Search..." className="pl-10 bg-slate-800 border-slate-700" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <div className="text-lg font-semibold">{formatTime(currentTime)}</div>
              <div className="text-xs text-slate-400">{formatDate(currentTime)}</div>
            </div>
            <button className="p-2 rounded-lg hover:bg-slate-800 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-2 rounded-lg hover:bg-slate-800 relative">
              <MessageSquare className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  {getGreeting(currentTime)}, {profile?.full_name || 'User'} 👋
                </h1>
                <p className="text-slate-400 mt-1">
                  Target Exam: {profile?.target_exam || 'Not Set'} • Target Year: {profile?.target_year || 'Not Set'}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">🔥 7</div>
                  <div className="text-xs text-slate-400">Day Streak</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">Lv 4</div>
                  <div className="text-xs text-slate-400">Level</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">1,250</div>
                  <div className="text-xs text-slate-400">XP</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={action.action}
                  className={`p-4 rounded-xl bg-gradient-to-br ${action.color} text-white font-medium flex items-center justify-center gap-2`}
                >
                  <action.icon className="w-5 h-5" />
                  {action.label}
                </motion.button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* Today's Routine */}
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader>
                    <CardTitle>Today's Routine</CardTitle>
                    <CardDescription>Your planned tasks for today</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tasks.length === 0 ? (
                      <div className="text-center py-8 text-slate-400">
                        <p>You haven't planned your day yet.</p>
                        <Button className="mt-4" variant="secondary">Create First Routine</Button>
                      </div>
                    ) : (
                      tasks.map((task) => (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-4 rounded-lg border ${
                            task.completed ? 'border-green-500/30 bg-green-500/5' : 'border-slate-800 bg-slate-800/50'
                          } flex items-center justify-between gap-4`}
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <button
                              onClick={() => toggleTask(task.id)}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                task.completed ? 'border-green-500 bg-green-500' : 'border-slate-600'
                              }`}
                            >
                              {task.completed && <CheckCircle2 className="w-4 h-4" />}
                            </button>
                            <div className="flex-1">
                              <h4
  className={`font-medium ${
    task.completed ? "line-through text-slate-500" : ""
  }`}
>
  {task.title}
</h4>
                              <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                                <span>{task.subject}</span>
                                <span>•</span>
                                <span>{task.start_time} - {task.end_time}</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs ${
                                  task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                                  task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'
                                }`}>{task.priority}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="p-2 rounded-lg hover:bg-slate-700">Edit</button>
                            <button className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300">Delete</button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </CardContent>
                </Card>

                {/* Subject Progress */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {subjectsData.map((subject, idx) => (
                    <Card key={idx} className="bg-slate-900/50 border-slate-800">
                      <CardHeader>
                        <CardTitle>{subject.name}</CardTitle>
                        <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: `${subject.progress}%` }} />
                        </div>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 gap-2 text-sm">
                        <div><span className="text-slate-400">Lectures</span><div className="font-semibold">{subject.lectures}</div></div>
                        <div><span className="text-slate-400">DPP</span><div className="font-semibold">{subject.dpp}</div></div>
                        <div><span className="text-slate-400">Revision</span><div className="font-semibold">{subject.revision}%</div></div>
                        <div><span className="text-slate-400">Weak</span><div className="text-red-400 font-semibold">{subject.weak}</div></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Today's Progress */}
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader><CardTitle>Today's Progress</CardTitle></CardHeader>
                  <CardContent className="flex items-center justify-center">
                    <div className="relative w-40 h-40">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="none" />
                        <circle
                          cx="50" cy="50" r="40" stroke="url(#gradient)" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 40 * completionPercent / 100} ${2 * Math.PI * 40}`} transform="rotate(-90 50 50)" className="transition-all duration-500" />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#8b5cf6" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-3xl font-bold">{completionPercent}%</span>
                        <span className="text-sm text-slate-400">Complete</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardContent className="grid grid-cols-2 gap-4 text-center pt-0">
                    <div>
                      <div className="text-2xl font-bold text-blue-400">{completedTasks}</div>
                      <div className="text-xs text-slate-400">Done</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-400">{totalTasks - completedTasks}</div>
                      <div className="text-xs text-slate-400">Remaining</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-2xl font-bold text-green-400">{totalStudyHours}h</div>
                      <div className="text-xs text-slate-400">Study Time</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Study Timer */}
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader><CardTitle>Study Timer</CardTitle></CardHeader>
                  <CardContent className="text-center space-y-4">
                    <div className="text-4xl font-mono font-bold">{formatDuration(timerSeconds)}</div>
                    <div className="flex justify-center gap-3">
                      <Button onClick={() => setTimerActive(!timerActive)} variant={timerActive ? "secondary" : "default"}>
                        {timerActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                        {timerActive ? "Pause" : "Start"}
                      </Button>
                      <Button variant="secondary" onClick={() => setTimerSeconds(0)}>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Pomodoro Mini */}
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Pomodoro Mini</CardTitle>
                      <Button variant="ghost" size="sm">Open Full</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <div className="text-3xl font-mono font-bold">{formatDuration(pomodoroSeconds)}</div>
                    <Button onClick={() => setPomodoroActive(!pomodoroActive)} className="w-full">
                      {pomodoroActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                      {pomodoroActive ? "Pause" : "Start Pomodoro"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Backlog Summary */}
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Backlog Summary</CardTitle>
                      <Button variant="ghost" size="sm">Open Backlog</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Pending Lectures</span>
                      <span className="text-yellow-400 font-semibold">5</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Pending DPP</span>
                      <span className="text-orange-400 font-semibold">8</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Pending Revision</span>
                      <span className="text-red-400 font-semibold">3</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
