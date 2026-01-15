import { useState } from 'react';
import { Copy, RefreshCw, Star, Twitter, Linkedin, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AngleType, ANGLE_CONFIG } from '@/types/angles';
import { cn } from '@/lib/utils';

interface AngleCardProps {
  type: AngleType;
  text: string;
  productName: string;
  targetAudience: string;
  isFavorited: boolean;
  isRegenerating?: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
  onToggleFavorite: () => void;
  onShareTwitter: () => void;
  onShareLinkedIn: () => void;
}

export const AngleCard = ({
  type,
  text,
  isFavorited,
  isRegenerating,
  onCopy,
  onRegenerate,
  onToggleFavorite,
  onShareTwitter,
  onShareLinkedIn,
}: AngleCardProps) => {
  const [copied, setCopied] = useState(false);
  const config = ANGLE_CONFIG[type];

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        'group relative rounded-lg p-5 border border-border bg-card transition-all duration-200',
        'hover:shadow-md hover:border-foreground/20',
        `bg-gradient-to-br ${config.color}`
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{config.emoji}</span>
            <h3 className="font-semibold text-foreground text-sm">{config.title}</h3>
          </div>
          <p className="text-xs text-muted-foreground">{config.description}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleFavorite}
          className={cn(
            'h-8 w-8 transition-colors',
            isFavorited ? 'text-yellow-500 hover:text-yellow-600' : 'text-muted-foreground hover:text-yellow-500'
          )}
        >
          <Star className={cn('h-4 w-4', isFavorited && 'fill-current')} />
        </Button>
      </div>

      {/* Content */}
      <div className="min-h-[70px] mb-4">
        {isRegenerating ? (
          <div className="flex items-center justify-center h-full">
            <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <p className="text-foreground text-sm leading-relaxed">{text}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 pt-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="flex-1 gap-1.5 h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRegenerate}
          disabled={isRegenerating}
          className="gap-1.5 h-8 text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', isRegenerating && 'animate-spin')} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onShareTwitter}
          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          <Twitter className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onShareLinkedIn}
          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          <Linkedin className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};