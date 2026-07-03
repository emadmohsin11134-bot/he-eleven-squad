'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { 
  User, BookOpen, Palette, Bell, Users, Shield, LogOut, 
  Trash2, Save, CheckCircle2, Moon, Sun, Monitor, Edit3, 
  Clock, Target, School, GraduationCap, ChevronRight, Loader2
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'

const supabase = createClient()

const SettingsPage = () => {
  const { user, loading } = useAuth()
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  
  const [settings, setSettings] = useState({
    profile: {
      name: '',
      email: '',
      phone: '',
      class: '',
      targetExam: '',
    },
    study: {
      dailyGoal: 4,
      pomodoroDuration: 25,
      shortBreak: 5,
      longBreak: 15,
      autoStart: true,
    },
    appearance: {
      theme: 'dark',
      accent: 'blue',
      fontSize: 16,
    },
    notifications: {
      email: true,
      dailyMotivation: true,
      taskReminders: true,
      liveSessions: true,
    },
  })

  useEffect(() => {
    if (!loading && user) {
      loadSettings()
    }
  }, [user, loading])

  const loadSettings = async () => {
    if (!user) return
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) throw error
      
      if (data) {
        setSettings(prev => ({
          ...prev,
          profile: {
            name: data.display_name || user.email?.split('@')[0] || '',
            email: user.email || '',
            phone: data.phone || '',
            class: data.class || '',
            targetExam: data.target_exam || '',
            ...data.profile,
          },
          study: data.study_preferences || prev.study,
          appearance: data.appearance || prev.appearance,
          notifications: data.notifications || prev.notifications,
        }))
      }
    } catch (err) {
      console.error('Error loading settings:', err)
    } finally {
      setDataLoading(false)
    }
  }

  const saveSettings = async (section: string) => {
    if (!user) return
    
    setSaving(true)
    try {
      const updates: any = {}
      
      if (section === 'profile') {
        updates.display_name = settings.profile.name
        updates.phone = settings.profile.phone
        updates.class = settings.profile.class
        updates.target_exam = settings.profile.targetExam
      } else if (section === 'study') {
        updates.study_preferences = settings.study
      } else if (section === 'appearance') {
        updates.appearance = settings.appearance
      } else if (section === 'notifications') {
        updates.notifications = settings.notifications
      }

      const { error } = await supabase
        .from('users')
        .upsert({ 
          id: user.id, 
          updated_at: new Date().toISOString(),
          ...updates
        })

      if (error) throw error

      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
        duration: 3000,
      })
    } catch (err) {
      console.error('Error saving settings:', err)
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      toast({ title: 'Delete account', description: 'This feature is coming soon!' })
    }
  }

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Toaster />
      
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
            <p className="text-slate-400">Manage your preferences and account settings</p>
          </div>

          <div className="grid gap-6 max-w-5xl mx-auto">
            {/* Profile Section */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 rounded-2xl">
                    <User className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Profile</CardTitle>
                    <CardDescription>Update your personal information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Full Name</Label>
                    <Input 
                      value={settings.profile.name}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value }
                      }))}
                      className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Email</Label>
                    <Input 
                      value={settings.profile.email}
                      disabled
                      className="bg-slate-800/30 border-slate-700 text-slate-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Phone Number</Label>
                    <Input 
                      value={settings.profile.phone}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        profile: { ...prev.profile, phone: e.target.value }
                      }))}
                      className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Current Class</Label>
                    <select 
                      value={settings.profile.class}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        profile: { ...prev.profile, class: e.target.value }
                      }))}
                      className="w-full rounded-lg bg-slate-800/50 border-slate-700 text-white p-2.5"
                    >
                      <option value="">Select Class</option>
                      {['9', '10', '11', '12', 'Dropper'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-slate-300">Target Exam</Label>
                    <select 
                      value={settings.profile.targetExam}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        profile: { ...prev.profile, targetExam: e.target.value }
                      }))}
                      className="w-full rounded-lg bg-slate-800/50 border-slate-700 text-white p-2.5"
                    >
                      <option value="">Select Exam</option>
                      {['JEE', 'NEET', 'CUET', 'Boards', 'Other'].map(e => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={() => saveSettings('profile')}
                    disabled={saving}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Study Preferences */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-500/10 rounded-2xl">
                    <BookOpen className="h-6 w-6 text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Study Preferences</CardTitle>
                    <CardDescription>Customize your study experience</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Daily Study Goal (Hours)</Label>
                    <Input 
                      type="number"
                      value={settings.study.dailyGoal}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, dailyGoal: parseInt(e.target.value) || 4 }
                      }))}
                      min={1}
                      max={12}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Pomodoro Duration (Minutes)</Label>
                    <Input 
                      type="number"
                      value={settings.study.pomodoroDuration}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, pomodoroDuration: parseInt(e.target.value) || 25 }
                      }))}
                      min={10}
                      max={60}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Short Break (Minutes)</Label>
                    <Input 
                      type="number"
                      value={settings.study.shortBreak}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, shortBreak: parseInt(e.target.value) || 5 }
                      }))}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Long Break (Minutes)</Label>
                    <Input 
                      type="number"
                      value={settings.study.longBreak}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, longBreak: parseInt(e.target.value) || 15 }
                      }))}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <Checkbox 
                      id="auto-start"
                      checked={settings.study.autoStart}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, autoStart: !!checked }
                      }))}
                    />
                    <Label htmlFor="auto-start" className="text-slate-300 cursor-pointer">Auto start Pomodoro timer</Label>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={() => saveSettings('study')}
                    disabled={saving}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-500/10 rounded-2xl">
                    <Palette className="h-6 w-6 text-green-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Appearance</CardTitle>
                    <CardDescription>Personalize how the app looks</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div>
                    <Label className="text-slate-300 mb-3 block">Theme</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'dark', icon: Moon, label: 'Dark' },
                        { id: 'light', icon: Sun, label: 'Light' },
                        { id: 'system', icon: Monitor, label: 'System' },
                      ].map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            appearance: { ...prev.appearance, theme: theme.id }
                          }))}
                          className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                            settings.appearance.theme === theme.id 
                              ? 'border-blue-500 bg-blue-500/10' 
                              : 'border-slate-700 hover:border-slate-600 bg-slate-800/30'
                          }`}
                        >
                          <theme.icon className="h-5 w-5 text-slate-300" />
                          <span className="text-sm text-slate-300">{theme.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-3 block">Accent Color</Label>
                    <div className="flex gap-3">
                      {['blue', 'purple', 'green', 'red', 'orange', 'pink'].map(color => (
                        <button
                          key={color}
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            appearance: { ...prev.appearance, accent: color }
                          }))}
                          className={`w-10 h-10 rounded-full border-2 transition-all ${
                            settings.appearance.accent === color ? 'border-white scale-110' : 'border-transparent hover:scale-105'
                          }`}
                          style={{ backgroundColor: color === 'blue' ? '#3b82f6' : color === 'purple' ? '#a855f7' : color === 'green' ? '#22c55e' : color === 'red' ? '#ef4444' : color === 'orange' ? '#f97316' : '#ec4899' }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 max-w-xs">
                    <Label className="text-slate-300">Font Size: {settings.appearance.fontSize}px</Label>
                    <input 
                      type="range" 
                      min={12} 
                      max={24} 
                      value={settings.appearance.fontSize}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        appearance: { ...prev.appearance, fontSize: parseInt(e.target.value) }
                      }))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={() => saveSettings('appearance')}
                    disabled={saving}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-yellow-500/10 rounded-2xl">
                    <Bell className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Notifications</CardTitle>
                    <CardDescription>Manage what notifications you receive</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {[
                    { id: 'email', label: 'Email reminders' },
                    { id: 'dailyMotivation', label: 'Daily motivation' },
                    { id: 'taskReminders', label: 'Task reminders' },
                    { id: 'liveSessions', label: 'Live study session reminders' },
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
                      <Label className="text-slate-300 cursor-pointer">{item.label}</Label>
                      <Checkbox 
                        id={item.id}
                        checked={settings.notifications[item.id as keyof typeof settings.notifications]}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          notifications: { 
                            ...prev.notifications, 
                            [item.id]: !!checked 
                          }
                        }))}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={() => saveSettings('notifications')}
                    disabled={saving}
                    className="bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Team */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-pink-500/10 rounded-2xl">
                    <Users className="h-6 w-6 text-pink-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Team</CardTitle>
                    <CardDescription>Your squad information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <p className="text-slate-400 text-sm mb-1">Current Squad</p>
                    <p className="text-white font-semibold text-lg">The Eleven Squad</p>
                  </div>
                  <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <p className="text-slate-400 text-sm mb-1">Role</p>
                    <p className="text-white font-semibold text-lg">Owner</p>
                  </div>
                  <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <p className="text-slate-400 text-sm mb-1">Members</p>
                    <p className="text-white font-semibold text-lg">11</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account */}
            <Card className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-cyan-500/10 rounded-2xl">
                    <Shield className="h-6 w-6 text-cyan-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-white">Account & Security</CardTitle>
                    <CardDescription>Manage your account and security settings</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2 mb-6">
                  <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <p className="text-slate-400 text-sm mb-1">Google Account</p>
                    <p className="text-white font-medium truncate">{user?.email}</p>
                  </div>
                  <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <p className="text-slate-400 text-sm mb-1">Joined Date</p>
                    <p className="text-white font-medium">Today</p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <Button 
                    variant="destructive" 
                    className="w-full justify-start bg-slate-800 hover:bg-slate-700 border border-slate-700 text-orange-400"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Change Password
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-full justify-start bg-red-950/30 hover:bg-red-900/40 border border-red-800 text-red-400"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Log Out
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-full justify-start bg-red-950/50 hover:bg-red-900/60 border border-red-800 text-red-300"
                    onClick={handleDeleteAccount}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>

          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default SettingsPage
