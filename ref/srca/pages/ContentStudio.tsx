import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, PenTool, Image, FileText, Video, LayoutGrid, List, Filter, Sparkles, Clock, Calendar, Eye, Heart, MessageCircle, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Platform icons and colors
const platformConfig: Record<string, { icon: string; color: string; name: string }> = {
  instagram: { icon: '📸', color: 'bg-pink-500/20 text-pink-500', name: 'Instagram' },
  facebook: { icon: '📘', color: 'bg-blue-600/20 text-blue-600', name: 'Facebook' },
  twitter: { icon: '🐦', color: 'bg-sky-500/20 text-sky-500', name: 'X/Twitter' },
  linkedin: { icon: '💼', color: 'bg-blue-700/20 text-blue-700', name: 'LinkedIn' },
  tiktok: { icon: '🎵', color: 'bg-black/20 text-foreground', name: 'TikTok' },
  youtube: { icon: '🎬', color: 'bg-red-500/20 text-red-500', name: 'YouTube' },
};

interface ContentItem {
  id: string;
  type: 'image' | 'video' | 'document' | 'social';
  title: string;
  thumbnail: string;
  status: 'draft' | 'review' | 'approved' | 'scheduled' | 'published';
  createdAt: string;
  author: string;
  project: string;
  // New fields from gap analysis
  platforms?: string[]; // instagram, facebook, twitter, etc.
  scheduled_at?: string;
  timezone?: string;
  engagement?: {
    views?: number;
    likes?: number;
    comments?: number;
    shares?: number;
  };
  hashtags?: string[];
  caption?: string;
}

const contentItems: ContentItem[] = [
  { 
    id: '1', 
    type: 'image', 
    title: 'Holiday Campaign Banner', 
    thumbnail: '🖼️', 
    status: 'approved', 
    createdAt: 'Dec 19', 
    author: 'S', 
    project: 'TechCorp',
    platforms: ['instagram', 'facebook'],
  },
  { 
    id: '2', 
    type: 'video', 
    title: 'Product Launch Teaser', 
    thumbnail: '🎬', 
    status: 'scheduled', 
    createdAt: 'Dec 18', 
    author: 'M', 
    project: 'FashionBrand',
    platforms: ['youtube', 'tiktok'],
    scheduled_at: '2024-12-26T10:00:00',
    timezone: 'UTC+2',
  },
  { 
    id: '3', 
    type: 'social', 
    title: 'Instagram Story Set', 
    thumbnail: '📱', 
    status: 'published', 
    createdAt: 'Dec 17', 
    author: 'A', 
    project: 'StartupXYZ',
    platforms: ['instagram'],
    engagement: { views: 5420, likes: 324, comments: 45, shares: 12 },
    hashtags: ['#startup', '#growth', '#techlife'],
  },
  { 
    id: '4', 
    type: 'document', 
    title: 'Blog Post Draft', 
    thumbnail: '📝', 
    status: 'draft', 
    createdAt: 'Dec 16', 
    author: 'S', 
    project: 'TechCorp',
  },
  { 
    id: '5', 
    type: 'image', 
    title: 'Social Media Graphics', 
    thumbnail: '🎨', 
    status: 'approved', 
    createdAt: 'Dec 15', 
    author: 'L', 
    project: 'LocalBiz',
    platforms: ['instagram', 'facebook', 'twitter'],
  },
  { 
    id: '6', 
    type: 'video', 
    title: 'Tutorial Video', 
    thumbnail: '📹', 
    status: 'draft', 
    createdAt: 'Dec 14', 
    author: 'M', 
    project: 'TechCorp',
    platforms: ['youtube'],
  },
];

const statusColors: Record<string, string> = {
  draft: 'bg-muted text-foreground-muted',
  review: 'bg-warning/20 text-warning',
  approved: 'bg-success/20 text-success',
  scheduled: 'bg-primary/20 text-primary',
  published: 'bg-info/20 text-info',
};

type ViewType = 'grid' | 'list';
type FilterType = 'all' | 'image' | 'video' | 'document' | 'social';

function ContentCard({ item }: { item: ContentItem }) {
  // Format scheduled date
  const formatScheduledTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  // Format engagement numbers
  const formatNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass rounded-2xl overflow-hidden card-hover cursor-pointer group"
      onClick={() => toast.info(`Opening ${item.title}`)}
    >
      <div className="aspect-video bg-muted/50 flex items-center justify-center text-6xl relative">
        {item.thumbnail}
        
        {/* Platform badges overlay */}
        {item.platforms && item.platforms.length > 0 && (
          <div className="absolute top-2 left-2 flex gap-1">
            {item.platforms.slice(0, 3).map((platform) => (
              <span 
                key={platform}
                className={cn("text-sm px-1.5 py-0.5 rounded-md", platformConfig[platform]?.color || 'bg-muted')}
                title={platformConfig[platform]?.name}
              >
                {platformConfig[platform]?.icon}
              </span>
            ))}
            {item.platforms.length > 3 && (
              <span className="text-xs px-1.5 py-0.5 rounded-md bg-muted/80 text-foreground">
                +{item.platforms.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Scheduled indicator */}
        {item.status === 'scheduled' && item.scheduled_at && (
          <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1 bg-primary/90 text-primary-foreground px-2 py-1 rounded-md text-xs font-medium">
            <Clock className="w-3 h-3" />
            <span>{formatScheduledTime(item.scheduled_at)}</span>
            {item.timezone && <span className="text-primary-foreground/70">({item.timezone})</span>}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h4 className="font-semibold text-foreground line-clamp-1">{item.title}</h4>
          <Badge className={statusColors[item.status]}>{item.status}</Badge>
        </div>

        {/* Engagement stats for published content */}
        {item.engagement && item.status === 'published' && (
          <div className="flex items-center gap-3 mb-2 text-xs text-muted-foreground">
            {item.engagement.views !== undefined && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" /> {formatNumber(item.engagement.views)}
              </span>
            )}
            {item.engagement.likes !== undefined && (
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" /> {formatNumber(item.engagement.likes)}
              </span>
            )}
            {item.engagement.comments !== undefined && (
              <span className="flex items-center gap-1">
                <MessageCircle className="w-3 h-3" /> {formatNumber(item.engagement.comments)}
              </span>
            )}
            {item.engagement.shares !== undefined && (
              <span className="flex items-center gap-1">
                <Share2 className="w-3 h-3" /> {formatNumber(item.engagement.shares)}
              </span>
            )}
          </div>
        )}

        {/* Hashtags */}
        {item.hashtags && item.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {item.hashtags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-foreground-secondary">
          <span>{item.project}</span>
          <div className="flex items-center gap-2">
            <Avatar className="w-5 h-5">
              <AvatarFallback className="bg-accent/20 text-accent text-[10px]">{item.author}</AvatarFallback>
            </Avatar>
            <span>{item.createdAt}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ContentStudio() {
  const { t } = useTranslation();
  const [view, setView] = useState<ViewType>('grid');
  const [filter, setFilter] = useState<FilterType>('all');
  
  const filteredContent = contentItems.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <PenTool className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Content Studio</h1>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 self-start sm:self-auto">
            <Button 
              variant={view === 'grid' ? 'secondary' : 'ghost'} 
              size="icon"
              onClick={() => setView('grid')}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button 
              variant={view === 'list' ? 'secondary' : 'ghost'} 
              size="icon"
              onClick={() => setView('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          
          <Button variant="outline" className="gap-2" onClick={() => toast.info("AI Generation feature coming soon!")}>
            <Sparkles className="w-4 h-4" />
            AI Generate
          </Button>
          
          <Button className="gap-2" onClick={() => toast.success("Opening content creator...")}>
            <Plus className="w-4 h-4" />
            Create Content
          </Button>
        </div>
      </div>

      {/* Quick Create */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Image, label: 'Image', color: 'bg-info/20 text-info' },
          { icon: Video, label: 'Video', color: 'bg-accent/20 text-accent' },
          { icon: FileText, label: 'Document', color: 'bg-success/20 text-success' },
          { icon: PenTool, label: 'Social Post', color: 'bg-warning/20 text-warning' },
        ].map((type, i) => (
          <motion.button
            key={type.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex items-center gap-3 p-4 rounded-xl ${type.color} transition-all`}
            onClick={() => toast.success(`Creating new ${type.label}...`)}
          >
            <type.icon className="w-5 h-5" />
            <span className="font-medium">New {type.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {(['all', 'image', 'video', 'document', 'social'] as FilterType[]).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize whitespace-nowrap"
          >
            {f}
          </Button>
        ))}
      </div>

      {/* Content Grid */}
      <div className={cn(
        "grid gap-6",
        view === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
      )}>
        {filteredContent.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <ContentCard item={item} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
