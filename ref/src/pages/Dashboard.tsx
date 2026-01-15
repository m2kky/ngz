import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { GeneratorForm } from '@/components/GeneratorForm';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { AnglesGrid } from '@/components/AnglesGrid';
import { ExportActions } from '@/components/ExportActions';
import { OnboardingTooltips } from '@/components/OnboardingTooltips';
import { Angles, AngleType, Tone, AudienceDetails } from '@/types/angles';
import { useGenerations } from '@/hooks/useGenerations';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Dashboard = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { saveGeneration } = useGenerations();
  const [isGenerating, setIsGenerating] = useState(false);
  const [angles, setAngles] = useState<Angles | null>(null);
  const [currentProduct, setCurrentProduct] = useState('');
  const [currentAudience, setCurrentAudience] = useState('');
  const [currentTone, setCurrentTone] = useState<Tone>('professional');
  const [currentAudienceDetails, setCurrentAudienceDetails] = useState<AudienceDetails | null>(null);
  const [currentTargetMarket, setCurrentTargetMarket] = useState('');
  const [regeneratingAngle, setRegeneratingAngle] = useState<AngleType | null>(null);
  const [generationId, setGenerationId] = useState<string | undefined>();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (user) {
      const hasSeenOnboarding = localStorage.getItem(`onboarding_${user.id}`);
      if (!hasSeenOnboarding) {
        setShowOnboarding(true);
      }
    }
  }, [user]);

  const handleOnboardingComplete = () => {
    if (user) {
      localStorage.setItem(`onboarding_${user.id}`, 'true');
    }
    setShowOnboarding(false);
  };

  const handleGenerate = async (
    product: string,
    audience: string,
    audienceDetails: AudienceDetails,
    targetMarket: string,
    tone: Tone
  ) => {
    setIsGenerating(true);
    setAngles(null);
    setCurrentProduct(product);
    setCurrentAudience(audience);
    setCurrentAudienceDetails(audienceDetails);
    setCurrentTargetMarket(targetMarket);
    setCurrentTone(tone);

    try {
      const { data, error } = await supabase.functions.invoke('generate-angles', {
        body: { product, audience, audienceDetails, targetMarket, tone },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      const newAngles = data.angles as Angles;
      setAngles(newAngles);

      const id = await saveGeneration(product, audience, tone, newAngles);
      if (id) setGenerationId(id);

      toast({
        title: 'Angles generated!',
        description: '6 marketing angles ready for action',
      });
    } catch (error) {
      console.error('Generation error:', error);
      toast({
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async (angleType: AngleType) => {
    if (!angles) return;

    setRegeneratingAngle(angleType);

    try {
      const { data, error } = await supabase.functions.invoke('generate-angles', {
        body: {
          product: currentProduct,
          audience: currentAudience,
          audienceDetails: currentAudienceDetails,
          targetMarket: currentTargetMarket,
          tone: currentTone,
          regenerateAngle: angleType,
          currentAngles: angles,
        },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      const newAngle = data.angles[angleType];
      setAngles((prev) => prev ? { ...prev, [angleType]: newAngle } : null);

      toast({
        title: 'Regenerated!',
        description: `New ${angleType} angle created`,
      });
    } catch (error) {
      console.error('Regeneration error:', error);
      toast({
        title: 'Regeneration failed',
        description: 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setRegeneratingAngle(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Help Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setShowOnboarding(true)}
        className="fixed bottom-6 right-6 z-40 h-10 w-10 rounded-full border-border shadow-sm hover:shadow-md transition-shadow"
        title="Show tutorial"
      >
        <HelpCircle className="h-5 w-5 text-muted-foreground" />
      </Button>

      {/* Onboarding Tooltips */}
      <OnboardingTooltips
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={handleOnboardingComplete}
      />
      
      <main className="pt-20 pb-16 px-4 max-w-5xl mx-auto">
        <HeroSection />

        {/* Generator Form */}
        <div className="max-w-2xl mx-auto mb-12 bg-card border border-border rounded-lg p-6 shadow-sm">
          <GeneratorForm onGenerate={handleGenerate} isGenerating={isGenerating} />
        </div>

        {/* Loading State */}
        {isGenerating && <LoadingAnimation />}

        {/* Results */}
        {angles && !isGenerating && (
          <div className="space-y-8 animate-fade-in">
            <AnglesGrid
              angles={angles}
              productName={currentProduct}
              targetAudience={currentAudience}
              generationId={generationId}
              regeneratingAngle={regeneratingAngle}
              onRegenerate={handleRegenerate}
            />
            <ExportActions
              angles={angles}
              productName={currentProduct}
              targetAudience={currentAudience}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;