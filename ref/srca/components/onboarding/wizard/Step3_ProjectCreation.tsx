import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, ArrowRight, FolderPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step3Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const suggestions = ['استقبال عميل جديد', 'حملة تسويقية', 'إعادة تصميم موقع'];

export function Step3_ProjectCreation({ data, onUpdate, onNext, onBack }: Step3Props) {
  const { user } = useAuth();
  const [projectName, setProjectName] = useState(data.projectName || '');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (!projectName.trim() || !user || !data.workspaceId) return;
    setLoading(true);
    try {
      const { data: project, error } = await supabase.from('projects').insert({ user_id: user.id, workspace_id: data.workspaceId, name: projectName.trim(), status: 'active' }).select().single();
      if (error) throw error;
      onUpdate({ projectId: project.id, projectName: project.name });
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
          <h1 className="text-xl font-bold">مشروعك الأول</h1>
          <p className="text-xs text-muted-foreground">ابدأ بإضافة مشروع</p>
        </div>
        <div className="space-y-2">
          <Label className="text-sm">اسم المشروع</Label>
          <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="مشروع جديد" className="h-10 text-sm" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button key={s} onClick={() => setProjectName(s)} className={cn("text-xs px-2 py-1 rounded-lg border", projectName === s ? "border-primary bg-primary/10" : "border-border")}>{s}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack} className="h-10"><ArrowLeft className="w-4 h-4" /></Button>
          <Button onClick={handleNext} disabled={!projectName.trim() || loading} className="flex-1 h-10 text-sm">{loading ? 'جاري...' : 'التالي'}</Button>
        </div>
      </div>

      {/* Desktop - 2 Columns */}
      <div className="hidden lg:block">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">أنشئ مشروعك الأول</h1>
          <p className="text-muted-foreground">المشاريع تساعدك على تنظيم مهامك</p>
        </div>
        <div className="grid grid-cols-2 gap-12">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2"><FolderPlus className="w-5 h-5 text-primary" /> اسم المشروع</Label>
              <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="حملة تسويقية لعميل" className="h-12 text-base" />
            </div>
            <div className="p-5 rounded-xl border-2 bg-card">
              <p className="text-sm text-muted-foreground mb-3">معاينة</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center"><FolderPlus className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="font-bold">{projectName || 'اسم المشروع'}</p>
                  <p className="text-xs text-muted-foreground">{data.workspaceName || 'مساحة العمل'}</p>
                </div>
              </div>
            </div>
          </div>
          {/* Right Column */}
          <div className="space-y-3">
            <Label className="text-lg font-bold">أو اختر من الاقتراحات</Label>
            <div className="space-y-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => setProjectName(s)} className={cn("w-full p-4 text-right rounded-xl border-2 transition-all", projectName === s ? "border-primary bg-primary/10" : "border-border hover:border-primary/50")}>{s}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="pb-24" />
        <div className="fixed bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <div className="w-full max-w-4xl flex justify-between">
            <Button variant="outline" onClick={onBack}><ArrowLeft className="ml-2 h-4 w-4 rotate-180" /> رجوع</Button>
            <Button onClick={handleNext} disabled={!projectName.trim() || loading} className="bg-primary hover:bg-primary/90 text-black font-bold px-10 rounded-xl shadow-[0_0_20px_rgba(204,255,0,0.3)]">
              {loading ? 'جاري...' : 'التالي'} <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
