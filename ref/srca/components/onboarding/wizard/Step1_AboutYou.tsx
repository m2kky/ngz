import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, User, Flag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Step1Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
}

const roles = [
  { id: 'admin', label: 'Agency Owner / Admin', emoji: '👑', desc: 'Full access' },
  { id: 'account_manager', label: 'Account Manager', emoji: '📊', desc: 'Client & campaign' },
  { id: 'media_buyer', label: 'Media Buyer', emoji: '💰', desc: 'Ad performance' },
  { id: 'squad_member', label: 'Squad Member', emoji: '👥', desc: 'Task execution' },
];

const goals = [
  { id: 'manage_campaigns', label: 'إدارة حملات العملاء' },
  { id: 'scale_agency', label: 'توسيع الوكالة' },
  { id: 'organize_workflow', label: 'تنظيم سير العمل' },
  { id: 'track_performance', label: 'تتبع الأداء' },
  { id: 'manage_content', label: 'إدارة المحتوى' },
];

export function Step1_AboutYou({ data, onUpdate, onNext }: Step1Props) {
  const { user } = useAuth();
  const [selectedRole, setSelectedRole] = useState(data.role || '');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(data.goals || []);
  const [loading, setLoading] = useState(false);

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev =>
      prev.includes(goalId) ? prev.filter(g => g !== goalId) : [...prev, goalId]
    );
  };

  const handleNext = async () => {
    if (!selectedRole || !user) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').update({ job_title: selectedRole }).eq('id', user.id);
      if (error) throw error;
      onUpdate({ role: selectedRole, goals: selectedGoals });
      onNext();
    } catch (error: any) {
      alert(`خطأ: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Mobile: Compact No-Scroll */}
      <div className="lg:hidden space-y-4">
        <div>
          <h1 className="text-xl font-bold">أخبرنا عن نفسك</h1>
          <p className="text-xs text-muted-foreground">إعداد مساحة عملك</p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> دورك؟
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  "relative p-2 rounded-lg border-2 flex flex-col items-center gap-1",
                  selectedRole === role.id ? "border-primary bg-primary/10" : "border-border"
                )}
              >
                {selectedRole === role.id && <Check className="absolute top-1 left-1 w-3 h-3 text-primary" />}
                <span className="text-xl">{role.emoji}</span>
                <span className="text-[10px] font-bold text-center leading-tight">{role.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold flex items-center gap-1">
            <Flag className="w-3.5 h-3.5" /> أهدافك <span className="text-xs opacity-50">(اختياري)</span>
          </label>
          <div className="space-y-1.5">
            {goals.slice(0, 3).map((goal) => (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={cn(
                  "w-full p-2 rounded border flex items-center justify-between text-xs",
                  selectedGoals.includes(goal.id) ? "border-primary bg-primary/5" : "border-border"
                )}
              >
                <span>{goal.label}</span>
                <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center", selectedGoals.includes(goal.id) ? "bg-primary border-primary" : "border-muted-foreground/30")}>
                  {selectedGoals.includes(goal.id) && <Check className="w-2.5 h-2.5 text-black" />}
                </div>
              </button>
            ))}
          </div>
        </div>
        <Button onClick={handleNext} disabled={!selectedRole || loading} className="w-full h-10 text-sm">
          {loading ? 'جاري...' : 'التالي'}
        </Button>
      </div>

      {/* Desktop: Fullscreen */}
      <div className="hidden lg:block">
        <div className="mb-10">
          <h1 className="text-5xl font-black mb-3">أخبرنا عن نفسك</h1>
          <p className="text-lg text-muted-foreground">سنساعدك في إعداد مساحة عملك بشكل مثالي</p>
        </div>
        <div className="grid grid-cols-12 gap-16">
          <section className="col-span-7 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> ما هو دورك؟
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={cn(
                    "relative rounded-2xl border-2 p-5 flex flex-col gap-4 transition",
                    selectedRole === role.id ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(204,255,0,0.2)]" : "border-border hover:border-primary/30"
                  )}
                >
                  {selectedRole === role.id && <Check className="absolute top-4 left-4 w-5 h-5 text-primary" />}
                  <div className={cn("h-12 w-12 rounded-full flex items-center justify-center text-3xl", selectedRole === role.id ? "bg-primary/20" : "bg-muted")}>
                    {role.emoji}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{role.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{role.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
          <section className="col-span-5 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Flag className="w-5 h-5 text-primary" /> ما هي أهدافك؟ <span className="text-sm font-normal text-muted-foreground">(اختياري)</span>
            </h2>
            <div className="space-y-3">
              {goals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => toggleGoal(goal.id)}
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-xl border transition",
                    selectedGoals.includes(goal.id) ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  )}
                >
                  <div className={cn("w-6 h-6 rounded border-2 flex items-center justify-center", selectedGoals.includes(goal.id) ? "bg-primary border-primary" : "border-muted-foreground/30")}>
                    {selectedGoals.includes(goal.id) && <Check className="w-3.5 h-3.5 text-black" />}
                  </div>
                  <span className="flex-1 text-right font-medium">{goal.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <div className="w-full max-w-5xl flex justify-end">
            <Button onClick={handleNext} disabled={!selectedRole || loading} className="bg-primary hover:bg-primary/90 text-black text-lg font-bold py-3 px-12 rounded-xl shadow-[0_0_20px_rgba(204,255,0,0.3)] h-auto">
              {loading ? 'جاري الحفظ...' : 'التالي'} <ArrowRight className="mr-2 h-5 w-5 rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
