import { motion } from 'framer-motion';
import { Trash2, MoreVertical, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AdPlatform, Platform } from '@/hooks/useAdPlatforms';
import { cn } from '@/lib/utils';

interface PlatformCardProps {
  platform: AdPlatform;
  accountCount: number;
  index: number;
  onDelete: (id: string) => void;
}

const platformMeta: Record<Platform, { icon: string; color: string; bgColor: string }> = {
  meta: { icon: '📘', color: '#1877f2', bgColor: 'bg-blue-500/10' },
  google: { icon: '🔍', color: '#4285f4', bgColor: 'bg-blue-400/10' },
  snapchat: { icon: '👻', color: '#fffc00', bgColor: 'bg-yellow-500/10' },
  tiktok: { icon: '🎵', color: '#000000', bgColor: 'bg-pink-500/10' },
};

export function PlatformCard({ platform, accountCount, index, onDelete }: PlatformCardProps) {
  const meta = platformMeta[platform.platform];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "p-4 rounded-xl border transition-all",
        platform.is_active 
          ? "bg-muted/30 border-success/30 hover:border-success/50" 
          : "bg-muted/10 border-border/50 hover:border-primary/50"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg", meta.bgColor)}>
            <span className="text-2xl">{meta.icon}</span>
          </div>
          <div>
            <p className="font-medium text-foreground">{platform.name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {platform.platform}
            </p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={() => onDelete(platform.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              حذف المنصة
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {platform.is_active ? (
            <CheckCircle className="h-4 w-4 text-success" />
          ) : (
            <XCircle className="h-4 w-4 text-destructive" />
          )}
          <span className="text-sm text-muted-foreground">
            {accountCount} حساب إعلاني
          </span>
        </div>

        <Badge 
          variant="secondary"
          className={platform.is_active ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}
        >
          {platform.is_active ? 'متصل' : 'غير متصل'}
        </Badge>
      </div>
    </motion.div>
  );
}
