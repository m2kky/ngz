import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Step Components
import { Step1_AboutYou } from './wizard/Step1_AboutYou';
import { Step2_WorkspaceSetup } from './wizard/Step2_WorkspaceSetup';
import { Step3_ProjectCreation } from './wizard/Step3_ProjectCreation';
import { Step4_TaskCreation } from './wizard/Step4_TaskCreation';
import { Step5_SquadInvites } from './wizard/Step5_SquadInvites';
import { Step6_Completion } from './wizard/Step6_Completion';

interface OnboardingWizardProps {
  onComplete: () => void;
}

interface WizardData {
  goals: string[];
  role: string;
  workspaceId: string;
  workspaceName: string;
  projectId: string;
  projectName: string;
  taskId: string;
  taskTitle: string;
  invitedEmails: string[];
}

const TOTAL_STEPS = 6;

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [wizardData, setWizardData] = useState<Partial<WizardData>>({});
  const [loading, setLoading] = useState(false);

  const updateWizardData = (data: Partial<WizardData>) => {
    setWizardData(prev => ({ ...prev, ...data }));
  };

  const goToNextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Ensure user has a workspace (create if not exists)
  const ensureWorkspace = async () => {
    if (!user) return;
    
    try {
      // Check if user already has a workspace membership
      const { data: existingMembership } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();
      
      if (existingMembership) return; // User already has a workspace
      
      // Create default workspace
      const defaultName = user.email?.split('@')[0] || 'My Workspace';
      const slug = defaultName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);
      
      const { data: workspace, error: createError } = await supabase
        .from('workspaces')
        .insert({
          name: defaultName,
          slug: slug,
          settings: { color: '#ccff00' },
          created_by: user.id
        })
        .select()
        .single();
      
      if (createError) throw createError;
      
      // Add user as workspace member
      const { error: memberError } = await supabase
        .from('workspace_members')
        .insert({
          workspace_id: workspace.id,
          user_id: user.id,
          status: 'active'
        });
      
      if (memberError) throw memberError;
      
      console.log('Created default workspace for user:', workspace.id);
    } catch (error) {
      console.error('Error ensuring workspace:', error);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Ensure workspace exists before completing
      await ensureWorkspace();
      
      const { error } = await supabase
        .from('profiles')
        .update({
          is_onboarded: true,
          total_xp: 50,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('مرحباً بك في Ninja! 🥷');
      onComplete();
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error('حدث خطأ في إكمال الإعداد');
    } finally {
      setLoading(false);
    }
  };

  // Handle skip button - still create workspace
  const handleSkip = async () => {
    setLoading(true);
    try {
      await ensureWorkspace();
      
      // Mark as onboarded
      if (user) {
        await supabase
          .from('profiles')
          .update({ is_onboarded: true })
          .eq('id', user.id);
      }
      
      onComplete();
    } catch (error) {
      console.error('Error skipping onboarding:', error);
      onComplete(); // Still complete even if workspace creation fails
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1_AboutYou
            data={wizardData}
            onUpdate={updateWizardData}
            onNext={goToNextStep}
          />
        );
      case 2:
        return (
          <Step2_WorkspaceSetup
            data={wizardData}
            onUpdate={updateWizardData}
            onNext={goToNextStep}
            onBack={goToPreviousStep}
          />
        );
      case 3:
        return (
          <Step3_ProjectCreation
            data={wizardData}
            onUpdate={updateWizardData}
            onNext={goToNextStep}
            onBack={goToPreviousStep}
          />
        );
      case 4:
        return (
          <Step4_TaskCreation
            data={wizardData}
            onUpdate={updateWizardData}
            onNext={goToNextStep}
            onBack={goToPreviousStep}
          />
        );
      case 5:
        return (
          <Step5_SquadInvites
            data={wizardData}
            onUpdate={updateWizardData}
            onNext={goToNextStep}
            onBack={goToPreviousStep}
          />
        );
      case 6:
        return (
          <Step6_Completion
            data={wizardData}
            onComplete={handleComplete}
            loading={loading}
          />
        );
      default:
        return null;
    }
  };

  const progress = (currentStep / TOTAL_STEPS) * 100;

  return (
    <>
      {/* Mobile Layout - Compact Modal */}
      <div className="lg:hidden fixed inset-0 z-[100] bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm bg-card rounded-2xl shadow-2xl border border-border/50 overflow-hidden flex flex-col max-h-[95vh]"
        >
          {/* Compact Header */}
          <div className="p-3 border-b border-border/50 space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">{currentStep}</span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الخطوة {currentStep} من {TOTAL_STEPS}</p>
                  <p className="font-semibold text-foreground text-xs">{Math.round(progress)}%</p>
                </div>
              </div>
              {currentStep === 1 && (
                <button
                  onClick={handleSkip}
                  disabled={loading}
                  className="text-muted-foreground hover:text-foreground transition-colors text-xs font-medium"
                >
                  {loading ? '...' : 'تخطي'}
                </button>
              )}
            </div>
            <Progress value={progress} className="h-1" />
          </div>

          {/* Scrollable Content - Mobile */}
          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Desktop Layout - Fullscreen */}
      <div className="hidden lg:flex fixed inset-0 z-[100] bg-background flex-col">
        {/* Top Header */}
        <header className="flex items-center justify-between px-10 py-6 max-w-7xl mx-auto w-full shrink-0">
          {/* Skip Button */}
          {currentStep === 1 && (
            <button
              onClick={handleSkip}
              disabled={loading}
              className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium"
            >
              {loading ? 'جاري...' : 'تخطي'}
            </button>
          )}
          <div className="flex-1" />
          
          {/* Progress Indicator */}
          <div className="flex flex-col items-end gap-2 w-1/4">
            <span className="text-xs font-medium text-muted-foreground tracking-wider">
              Step {currentStep} of {TOTAL_STEPS}
            </span>
            <div className="h-1.5 w-full rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(204,255,0,0.6)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </header>

        {/* Main Content - Fullscreen */}
        <main className="flex-1 flex justify-center px-10 pb-24 overflow-y-auto">
          <div className="flex flex-col max-w-5xl w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="py-10"
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </>
  );
}
