import { Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Angles, ANGLE_CONFIG, AngleType } from '@/types/angles';
import { useToast } from '@/hooks/use-toast';

interface ExportActionsProps {
  angles: Angles;
  productName: string;
  targetAudience: string;
}

export const ExportActions = ({ angles, productName, targetAudience }: ExportActionsProps) => {
  const { toast } = useToast();

  const formatAllAngles = () => {
    const angleTypes = Object.keys(ANGLE_CONFIG) as AngleType[];
    return angleTypes
      .map((type) => {
        const config = ANGLE_CONFIG[type];
        return `${config.emoji} ${config.title}\n${angles[type]}`;
      })
      .join('\n\n');
  };

  const handleCopyAll = () => {
    const text = `Marketing Angles for: ${productName}\nTarget Audience: ${targetAudience}\n\n${formatAllAngles()}`;
    navigator.clipboard.writeText(text);
    toast({
      title: '📋 All copied!',
      description: 'All 6 angles copied to clipboard',
    });
  };

  const handleExport = () => {
    const text = `Marketing Angles for: ${productName}\nTarget Audience: ${targetAudience}\n\n${formatAllAngles()}\n\n---\nGenerated with Angle Multiplier`;
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `angles-${productName.toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: '📥 Exported!',
      description: 'Angles saved as text file',
    });
  };

  return (
    <div className="flex gap-3 justify-center">
      <Button
        variant="outline"
        onClick={handleCopyAll}
        className="gap-2 glass border-border/50 hover:border-primary/50"
      >
        <Copy className="h-4 w-4" />
        Copy All
      </Button>
      <Button
        variant="outline"
        onClick={handleExport}
        className="gap-2 glass border-border/50 hover:border-primary/50"
      >
        <Download className="h-4 w-4" />
        Export as Text
      </Button>
    </div>
  );
};
