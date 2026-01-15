import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, ArrowRight, Briefcase } from 'lucide-react';

interface Step2Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const colors = [
  { id: 'ninja', value: '#ccff00', label: 'Ninja' },
  { id: 'blue', value: '#3b82f6', label: 'Blue' },
  { id: 'purple', value: '#a855f7', label: 'Purple' },
  { id: 'orange', value: '#f97316', label: 'Orange' },
  { id: 'pink', value: '#ec4899', label: 'Pink' },
  { id: 'teal', value: '#14b8a6', label: 'Teal' },
];

export function Step2_WorkspaceSetup({ data, onUpdate, onNext, onBack }: Step2Props) {
  const { user } = useAuth();
  const [workspaceName, setWorkspaceName] = useState(data.workspaceName || '');
  const [selectedColor, setSelectedColor] = useState(data.color || '#ccff00');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (!workspaceName.trim() || !user) return;
    setLoading(true);
    try {
      // Generate a unique slug for the workspace
      const slug = workspaceName.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);
      
      // Check if user already has a workspace membership
      const { data: existingMembership } = await supabase
        .from('workspace_members')
        .select('workspace_id, workspaces(*)')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();
      
      let workspace;
      
      if (existingMembership?.workspaces) {
        // Update existing workspace name (settings stored in settings jsonb)
        const { data: updated, error } = await supabase
          .from('workspaces')
          .update({ 
            name: workspaceName.trim(), 
            settings: { color: selectedColor }
          })
          .eq('id', existingMembership.workspace_id)
          .select()
          .single();
        if (error) throw error;
        workspace = updated;
      } else {
        // Create new workspace with correct schema
        const { data: created, error: createError } = await supabase
          .from('workspaces')
          .insert({ 
            name: workspaceName.trim(), 
            slug: slug,
            settings: { color: selectedColor },
            created_by: user.id
          })
          .select()
          .single();
        if (createError) throw createError;
        workspace = created;
        
        // Add user as workspace member (owner)
        const { error: memberError } = await supabase
          .from('workspace_members')
          .insert({
            workspace_id: workspace.id,
            user_id: user.id,
            status: 'active'
          });
        if (memberError) throw memberError;
      }
      
      onUpdate({ workspaceId: workspace.id, workspaceName: workspace.name, color: selectedColor });
      onNext();
    } catch (error: any) {
      console.error('Workspace creation error:', error);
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
          <h1 className="text-xl font-bold">مساحة العمل</h1>
          <p className="text-xs text-muted-foreground">اسم وألوان مساحتك</p>
        </div>
        <div className="space-y-2">
          <Label className="text-sm">اسم مساحة العمل</Label>
          <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="وكالتي" className="h-10 text-sm" />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">اللون</Label>
          <div className="flex gap-2">
            {colors.map((c) => (
              <button key={c.id} onClick={() => setSelectedColor(c.value)} style={{ backgroundColor: c.value }} className={cn("w-8 h-8 rounded-full border-2", selectedColor === c.value ? "border-foreground scale-110" : "border-transparent")} />
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack} className="h-10"><ArrowLeft className="w-4 h-4" /></Button>
          <Button onClick={handleNext} disabled={!workspaceName.trim() || loading} className="flex-1 h-10 text-sm">{loading ? 'جاري...' : 'التالي'}</Button>
        </div>
      </div>

      {/* Desktop - 2 Columns */}
      <div className="hidden lg:block">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">إنشاء مساحة العمل</h1>
          <p className="text-muted-foreground">قم بتسمية مساحة عملك واختر اللون</p>
        </div>
        <div className="grid grid-cols-2 gap-12">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2"><Briefcase className="w-5 h-5 text-primary" /> اسم مساحة العمل</Label>
              <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="وكالتي للتسويق" className="h-12 text-base" />
            </div>
            <div className="p-5 rounded-xl border-2 bg-card">
              <p className="text-sm text-muted-foreground mb-3">معاينة</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold" style={{ backgroundColor: selectedColor }}>{workspaceName.charAt(0) || '🚀'}</div>
                <div>
                  <p className="font-bold">{workspaceName || 'مساحة العمل'}</p>
                  <p className="text-xs text-muted-foreground">Default Workspace</p>
                </div>
              </div>
            </div>
          </div>
          {/* Right Column */}
          <div className="space-y-3">
            <Label className="text-lg font-bold">اختر اللون</Label>
            <div className="grid grid-cols-3 gap-3">
              {colors.map((c) => (
                <button key={c.id} onClick={() => setSelectedColor(c.value)} className={cn("flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all", selectedColor === c.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50")}>
                  <div className="w-10 h-10 rounded-full shadow-lg" style={{ backgroundColor: c.value }} />
                  <span className="text-xs">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="pb-24" />
        <div className="fixed bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <div className="w-full max-w-4xl flex justify-between">
            <Button variant="outline" onClick={onBack}><ArrowLeft className="ml-2 h-4 w-4 rotate-180" /> رجوع</Button>
            <Button onClick={handleNext} disabled={!workspaceName.trim() || loading} className="bg-primary hover:bg-primary/90 text-black font-bold px-10 rounded-xl shadow-[0_0_20px_rgba(204,255,0,0.3)]">
              {loading ? 'جاري...' : 'التالي'} <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
