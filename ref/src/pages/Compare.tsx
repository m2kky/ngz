import { useState } from 'react';
import { GitCompare, Sparkles, ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Navbar } from '@/components/Navbar';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { AngleCard } from '@/components/AngleCard';
import { supabase } from '@/integrations/supabase/client';
import { useGenerations } from '@/hooks/useGenerations';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';
import { Angles, AngleType, ANGLE_CONFIG, TONES, Tone } from '@/types/angles';

interface CompareProduct {
  product: string;
  audience: string;
  angles: Angles | null;
}

export const ComparePage = () => {
  const { toast } = useToast();
  const { saveGeneration } = useGenerations();
  const { addFavorite, removeFavorite, isFavorited, favorites } = useFavorites();
  const [tone, setTone] = useState<Tone>('professional');
  const [isGenerating, setIsGenerating] = useState(false);
  const [products, setProducts] = useState<CompareProduct[]>([
    { product: '', audience: '', angles: null },
    { product: '', audience: '', angles: null },
  ]);

  const updateProduct = (index: number, field: 'product' | 'audience', value: string) => {
    setProducts((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  const canGenerate = products.every((p) => p.product.trim() && p.audience.trim());

  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      const results = await Promise.all(
        products.map(async (p) => {
          const { data, error } = await supabase.functions.invoke('generate-angles', {
            body: { product: p.product, audience: p.audience, tone },
          });

          if (error) throw error;
          if (data.error) throw new Error(data.error);

          return data.angles as Angles;
        })
      );

      setProducts((prev) =>
        prev.map((p, i) => ({ ...p, angles: results[i] }))
      );

      await saveGeneration(
        products[0].product,
        products[0].audience,
        tone,
        results[0],
        true,
        products.slice(1).map((p, i) => ({
          product_name: p.product,
          target_audience: p.audience,
          results: results[i + 1],
        }))
      );

      toast({
        title: 'Comparison ready!',
        description: 'Side-by-side angles generated',
      });
    } catch (error) {
      console.error('Comparison error:', error);
      toast({
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied!' });
  };

  const handleToggleFavorite = (
    type: AngleType,
    text: string,
    productName: string,
    targetAudience: string
  ) => {
    const fav = favorites.find((f) => f.angle_type === type && f.angle_text === text);
    if (fav) {
      removeFavorite(fav.id);
    } else {
      addFavorite(type, text, productName, targetAudience);
    }
  };

  const handleShareTwitter = (text: string) => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text + '\n\n#MarketingTips')}`,
      '_blank'
    );
  };

  const handleShareLinkedIn = (text: string) => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?summary=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  const hasResults = products.some((p) => p.angles);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-16 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <GitCompare className="h-8 w-8 text-foreground" />
            <h1 className="text-2xl font-semibold text-foreground">Compare Mode</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Generate angles for multiple products side-by-side
          </p>
        </div>

        {/* Input Forms */}
        <div className="border border-border rounded-lg p-6 mb-8 bg-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {products.map((p, index) => (
              <div key={index} className="space-y-4">
                <h3 className="font-medium text-foreground flex items-center gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs flex items-center justify-center">
                    {index + 1}
                  </span>
                  Product {index + 1}
                </h3>
                <div className="space-y-1.5">
                  <Label className="text-xs">Product Name</Label>
                  <Input
                    placeholder="e.g., AI Writing Assistant"
                    value={p.product}
                    onChange={(e) => updateProduct(index, 'product', e.target.value)}
                    className="h-10 bg-background border-border focus:border-foreground focus:ring-0"
                    disabled={isGenerating}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Target Audience</Label>
                  <Input
                    placeholder="e.g., Busy entrepreneurs"
                    value={p.audience}
                    onChange={(e) => updateProduct(index, 'audience', e.target.value)}
                    className="h-10 bg-background border-border focus:border-foreground focus:ring-0"
                    disabled={isGenerating}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-1.5">
              <Label className="text-xs">Tone & Style</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as Tone)} disabled={isGenerating}>
                <SelectTrigger className="h-10 bg-background border-border focus:border-foreground focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleGenerate}
              disabled={!canGenerate || isGenerating}
              className="h-11 px-6 bg-foreground text-background hover:bg-foreground/90 font-medium"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Compare Products
            </Button>
          </div>
        </div>

        {/* Loading */}
        {isGenerating && <LoadingAnimation />}

        {/* Results */}
        {hasResults && !isGenerating && (
          <div className="space-y-8 animate-fade-in">
            {(Object.keys(ANGLE_CONFIG) as AngleType[]).map((angleType) => (
              <div key={angleType} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{ANGLE_CONFIG[angleType].emoji}</span>
                  <h3 className="text-lg font-semibold text-foreground">
                    {ANGLE_CONFIG[angleType].title}
                  </h3>
                  <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map(
                    (p, index) =>
                      p.angles && (
                        <div key={index}>
                          <p className="text-xs text-muted-foreground mb-2">
                            {p.product} → {p.audience}
                          </p>
                          <AngleCard
                            type={angleType}
                            text={p.angles[angleType]}
                            productName={p.product}
                            targetAudience={p.audience}
                            isFavorited={isFavorited(angleType, p.angles[angleType])}
                            onCopy={() => handleCopy(p.angles![angleType])}
                            onRegenerate={() => {}}
                            onToggleFavorite={() =>
                              handleToggleFavorite(angleType, p.angles![angleType], p.product, p.audience)
                            }
                            onShareTwitter={() => handleShareTwitter(p.angles![angleType])}
                            onShareLinkedIn={() => handleShareLinkedIn(p.angles![angleType])}
                          />
                        </div>
                      )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ComparePage;