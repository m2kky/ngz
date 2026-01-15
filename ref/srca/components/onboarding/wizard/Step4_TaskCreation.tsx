import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step4Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const priorities = [
  { id: 'low', label: 'منخفض', icon: Clock, color: 'text-green-500' },
  { id: 'medium', label: 'متوسط', icon: AlertCircle, color: 'text-yellow-500' },
  { id: 'high', label: 'عالي', icon: CheckCircle2, color: 'text-red-500' },
];

export function Step4_TaskCreation({ data, onUpdate, onNext, onBack }: Step4Props) {
  const { user } = useAuth();
  const [taskTitle, setTaskTitle] = useState(data.taskTitle || '');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (!taskTitle.trim() || !user || !data.projectId) return;
    setLoading(true);
    try {
      const { data: task, error } = await supabase.from('tasks').insert({ user_id: user.id, project_id: data.projectId, title: taskTitle.trim(), priority, status: 'todo' }).select().single();
      if (error) throw error;
      onUpdate({ taskId: task.id, taskTitle: task.title });
      onNext();
    } catch (error: any) {
      alert(`خطأ: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden space-y-4">
        <div>
          <h1 className="text-xl font-bold">مهمتك الأولى</h1>
          <p className="text-xs text-muted-foreground">أضف أول مهمة للمشروع</p>
        </div>
        <div className="space-y-2">
          <Label className="text-sm">عنوان المهمة</Label>
          <Input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="مهمتي الأولى" className="h-10 text-sm" />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">الأولوية</Label>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button key={p.id} onClick={() => setPriority(p.id)} className={cn("flex-1 py-2 rounded-lg border-2 text-xs font-medium flex items-center justify-center gap-1", priority === p.id ? "border-primary bg-primary/10" : "border-border")}>
                <p.icon className={cn("w-3 h-3", p.color)} /> {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack} className="h-10"><ArrowLeft className="w-4 h-4" /></Button>
          <Button onClick={handleNext} disabled={!taskTitle.trim() || loading} className="flex-1 h-10 text-sm">{loading ? 'جاري...' : 'التالي'}</Button>
        </div>
      </div>

      {/* Desktop - 2 Columns */}
      <div className="hidden lg:block">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">أضف مهمتك الأولى</h1>
          <p className="text-muted-foreground">المهام تساعدك على تتبع العمل اليومي</p>
        </div>
        <div className="grid grid-cols-2 gap-12">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> عنوان المهمة</Label>
              <Input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="مراجعة محتوى السوشيال" className="h-12 text-base" />
            </div>
            <div className="p-5 rounded-xl border-2 bg-card">
              <p className="text-sm text-muted-foreground mb-3">معاينة المهمة</p>
              <div className="flex items-center gap-3">
                <div className={cn("w-4 h-4 rounded-full border-2", priority === 'high' ? 'border-red-500' : priority === 'medium' ? 'border-yellow-500' : 'border-green-500')} />
                <p className="font-bold">{taskTitle || 'عنوان المهمة'}</p>
              </div>
            </div>
          </div>
          {/* Right Column */}
          <div className="space-y-3">
            <Label className="text-lg font-bold">الأولوية</Label>
            <div className="space-y-2">
              {priorities.map((p) => (
                <button key={p.id} onClick={() => setPriority(p.id)} className={cn("w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all", priority === p.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50")}>
                  <p.icon className={cn("w-6 h-6", p.color)} />
                  <span className="font-bold">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="pb-24" />
        <div className="fixed bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <div className="w-full max-w-4xl flex justify-between">
            <Button variant="outline" onClick={onBack}><ArrowLeft className="ml-2 h-4 w-4 rotate-180" /> رجوع</Button>
            <Button onClick={handleNext} disabled={!taskTitle.trim() || loading} className="bg-primary hover:bg-primary/90 text-black font-bold px-10 rounded-xl shadow-[0_0_20px_rgba(204,255,0,0.3)]">
              {loading ? 'جاري...' : 'التالي'} <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
