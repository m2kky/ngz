import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, TrendingUp, Lightbulb, Globe, Hash, BarChart2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TrendingTopic {
  id: string;
  topic: string;
  platform: string;
  volume: string;
  change: string;
  changeUp: boolean;
}

interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
}

const trendingTopics: TrendingTopic[] = [
  { id: '1', topic: '#AIMarketing', platform: 'Twitter', volume: '125K', change: '+45%', changeUp: true },
  { id: '2', topic: 'Sustainable Fashion', platform: 'Instagram', volume: '89K', change: '+32%', changeUp: true },
  { id: '3', topic: '#TechInnovation', platform: 'LinkedIn', volume: '67K', change: '+28%', changeUp: true },
  { id: '4', topic: 'Holiday Shopping', platform: 'TikTok', volume: '234K', change: '-5%', changeUp: false },
  { id: '5', topic: '#DigitalTransformation', platform: 'Twitter', volume: '45K', change: '+18%', changeUp: true },
];

const recommendations: AIRecommendation[] = [
  { id: '1', title: 'Leverage AI Content Tools', description: 'Consider using AI-powered content generation for your TechCorp campaign to increase output by 3x.', category: 'Content', priority: 'high' },
  { id: '2', title: 'Optimize Ad Spend', description: 'Your Meta Ads are underperforming on weekends. Shift budget to weekday evenings for better ROI.', category: 'Advertising', priority: 'high' },
  { id: '3', title: 'Engage with Trending Topics', description: 'The #AIMarketing hashtag aligns with your brand. Create content around this trend this week.', category: 'Social', priority: 'medium' },
  { id: '4', title: 'Update Brand Guidelines', description: 'Your brand kit hasn\'t been updated in 3 months. Consider refreshing color palette for Q1.', category: 'Branding', priority: 'low' },
];

const platformColors: Record<string, string> = {
  Twitter: '#1da1f2',
  Instagram: '#e4405f',
  LinkedIn: '#0077b5',
  TikTok: '#000000',
};

export default function Intel() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Search className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Intel</h1>
            <p className="text-sm text-foreground-secondary">Market Intelligence & AI Recommendations</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 text-foreground-secondary w-full md:w-auto">
            <Search className="w-4 h-4 shrink-0" />
            <input 
              type="text" 
              placeholder="Search trends..."
              className="bg-transparent border-none outline-none text-sm w-full md:w-48"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Topics */}
        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Trending Topics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {trendingTopics.map((topic, i) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                    <Hash className="w-5 h-5 text-foreground-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{topic.topic}</p>
                    <Badge 
                      className="mt-1" 
                      style={{ 
                        backgroundColor: `${platformColors[topic.platform]}20`, 
                        color: platformColors[topic.platform] 
                      }}
                    >
                      {topic.platform}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-foreground">{topic.volume}</p>
                  <p className={cn(
                    "text-sm",
                    topic.changeUp ? "text-success" : "text-destructive"
                  )}>
                    {topic.change}
                  </p>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <Lightbulb className="w-5 h-5 text-warning" />
            <CardTitle className="text-lg">AI Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, i) => (
              <motion.div
                key={rec.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-foreground">{rec.title}</h4>
                  <Badge className={cn(
                    rec.priority === 'high' && "priority-high",
                    rec.priority === 'medium' && "priority-medium",
                    rec.priority === 'low' && "priority-low"
                  )}>
                    {rec.priority}
                  </Badge>
                </div>
                <p className="text-sm text-foreground-secondary mb-2">{rec.description}</p>
                <Badge className="bg-muted text-foreground-muted">{rec.category}</Badge>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Platform Overview */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Globe className="w-5 h-5 text-info" />
            Platform Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(platformColors).map(([platform, color], i) => (
              <motion.div
                key={platform}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-xl bg-muted/30 text-center cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <div 
                  className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <BarChart2 className="w-6 h-6" style={{ color }} />
                </div>
                <p className="font-semibold text-foreground">{platform}</p>
                <p className="text-sm text-foreground-secondary">12 active topics</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
