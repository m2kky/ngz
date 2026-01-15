import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Briefcase, Rocket, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface OnboardingModalProps {
  onComplete: () => void;
}

const roleOptions = [
  { value: 'admin', label: 'Admin', icon: Briefcase, description: 'إدارة كاملة للمشاريع والفريق' },
  { value: 'account_manager', label: 'Account Manager', icon: Briefcase, description: 'إدارة العملاء والمشاريع' },
  { value: 'media_buyer', label: 'Media Buyer', icon: Rocket, description: 'إدارة الإعلانات والحملات' },
  { value: 'squad_member', label: 'Squad Member', icon: Sparkles, description: 'عضو فريق عادي' },
];

const colors = [
  '#ccff00', // Ninja green
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
  '#14b8a6', // Teal
];

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [workspaceName, setWorkspaceName] = useState('');
  const [selectedRole, setSelectedRole] = useState('squad_member');
  const [selectedColor, setSelectedColor] = useState('#ccff00');
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Update workspace name and color if changed
      const { error: workspaceError } = await supabase
        .from('workspaces')
        .update({
          name: workspaceName || `${user.email?.split('@')[0]}'s Workspace`,
          color: selectedColor,
        })
        .eq('user_id', user.id)
        .eq('is_default', true);

      if (workspaceError) throw workspaceError;

      // Update profile: set role and mark as onboarded
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          role: selectedRole,
          is_onboarded: true,
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      toast.success('مرحباً بك في Ninja! 🥷');
      onComplete();
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('حدث خطأ أثناء إعداد حسابك');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      title: 'مرحباً بك في Ninja! 🥷',
      description: 'منصة إدارة المشاريع والتسويق للـ Gen Z',
      content: (
        <div className="text-center space-y-6 py-8">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full" />
            <div className="relative w-24 h-24 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Sparkles className="w-12 h-12 text-primary-foreground" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">دعنا نجهز مساحة عملك</h3>
            <p className="text-foreground-secondary">سنحتاج فقط دقيقة واحدة</p>
          </div>
        </div>
      ),
    },
    {
      title: 'اختر دورك',
      description: 'ما هو دورك في الفريق؟',
      content: (
        <div className="space-y-4">
          {roleOptions.map((role) => (
            <motion.button
              key={role.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedRole(role.value)}
              className={`w-full p-4 rounded-xl border-2 transition-all text-right ${
                selectedRole === role.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 bg-muted/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${selectedRole === role.value ? 'bg-primary/20' : 'bg-muted'}`}>
                  <role.icon className={`w-5 h-5 ${selectedRole === role.value ? 'text-primary' : 'text-foreground-muted'}`} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-foreground">{role.label}</div>
                  <div className="text-sm text-foreground-secondary">{role.description}</div>
                </div>
                {selectedRole === role.value && (
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      ),
    },
    {
      title: 'خصص مساحة عملك',
      description: 'اختر اسم ولون لمساحة عملك',
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="workspace-name" className="text-foreground">اسم مساحة العمل</Label>
            <Input
              id="workspace-name"
              placeholder={`${user?.email?.split('@')[0]}'s Workspace`}
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="h-12 bg-muted/50 border-border/50"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground">اللون المميز</Label>
            <div className="grid grid-cols-6 gap-3">
              {colors.map((color) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedColor(color)}
                  className={`w-full aspect-square rounded-xl transition-all ${
                    selectedColor === color ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentStep = steps[step];

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-card rounded-2xl shadow-2xl border border-border/50 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-border/50">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{currentStep.title}</h2>
              <p className="text-sm text-foreground-secondary mt-1">{currentStep.description}</p>
            </div>
          </div>
          {/* Progress */}
          <div className="flex gap-2 mt-4">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  idx <= step ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentStep.content}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border/50 flex gap-3">
          {step > 0 && (
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              className="flex-1"
              disabled={loading}
            >
              السابق
            </Button>
          )}
          <Button
            onClick={() => {
              if (step < steps.length - 1) {
                setStep(step + 1);
              } else {
                handleComplete();
              }
            }}
            className="flex-1"
            disabled={loading}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : step < steps.length - 1 ? (
              'التالي'
            ) : (
              'ابدأ الآن'
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
