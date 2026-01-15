import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import type { MarketingMix } from '@/hooks/useStrategy';

interface MarketingMixEditorProps {
  mix: MarketingMix;
  onChange: (mix: MarketingMix) => void;
  readOnly?: boolean;
}

const MIX_SECTIONS = [
  { key: 'product' as keyof MarketingMix, label: 'Product', icon: '📦', placeholder: 'Features, quality, design, branding...' },
  { key: 'price' as keyof MarketingMix, label: 'Price', icon: '💰', placeholder: 'Pricing strategy, discounts, payment terms...' },
  { key: 'place' as keyof MarketingMix, label: 'Place', icon: '📍', placeholder: 'Distribution channels, locations, logistics...' },
  { key: 'promotion' as keyof MarketingMix, label: 'Promotion', icon: '📢', placeholder: 'Advertising, PR, social media, campaigns...' },
  { key: 'people' as keyof MarketingMix, label: 'People', icon: '👥', placeholder: 'Staff, customer service, training...' },
  { key: 'process' as keyof MarketingMix, label: 'Process', icon: '⚙️', placeholder: 'Customer journey, service delivery, systems...' },
  { key: 'physicalEvidence' as keyof MarketingMix, label: 'Physical Evidence', icon: '🏪', placeholder: 'Environment, packaging, online presence...' },
];

export function MarketingMixEditor({ mix, onChange, readOnly = false }: MarketingMixEditorProps) {
  const updateSection = (key: keyof MarketingMix, value: string) => {
    onChange({ ...mix, [key]: value });
  };

  if (readOnly) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MIX_SECTIONS.map((section) => (
          <Card key={section.key} className="p-4">
            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <span className="text-xl">{section.icon}</span>
              {section.label}
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {mix[section.key] || <span className="italic">Not defined</span>}
            </p>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {MIX_SECTIONS.map((section) => (
        <div key={section.key} className="space-y-2">
          <Label className="flex items-center gap-2">
            <span className="text-xl">{section.icon}</span>
            {section.label}
          </Label>
          <Textarea
            value={mix[section.key] || ''}
            onChange={(e) => updateSection(section.key, e.target.value)}
            placeholder={section.placeholder}
            rows={3}
          />
        </div>
      ))}
    </div>
  );
}
