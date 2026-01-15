import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, Calendar, Target, BarChart3, 
  CheckCircle2, AlertCircle, ArrowRight, ExternalLink,
  Star, ThumbsUp, ThumbsDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// This is a public-facing page for clients to view shared reports/strategies
// Accessed via share token without authentication

interface SharedContent {
  type: 'report' | 'strategy';
  token: string;
  title: string;
  subtitle?: string;
  content: any;
  shared_at: string;
  expires_at?: string;
  allow_feedback?: boolean;
}

export default function ClientPortal() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const type = searchParams.get('type');
  
  const [content, setContent] = useState<SharedContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // Simulate fetching shared content
    if (!token) {
      setError('Invalid or missing share token');
      setLoading(false);
      return;
    }

    // Mock data fetch
    setTimeout(() => {
      if (type === 'report') {
        setContent({
          type: 'report',
          token,
          title: 'Monthly Performance Report',
          subtitle: 'December 2024',
          shared_at: new Date().toISOString(),
          allow_feedback: true,
          content: {
            client_name: 'Acme Corp',
            period: 'Dec 1-31, 2024',
            executive_summary: 'Great progress this month with significant improvements in engagement and conversions.',
            highlights: [
              { metric: 'Total Reach', value: '2.5M', change: '+15%' },
              { metric: 'Engagement Rate', value: '4.2%', change: '+0.8%' },
              { metric: 'Conversions', value: '1,234', change: '+22%' },
              { metric: 'Ad Spend ROI', value: '3.2x', change: '+0.5x' },
            ],
            campaigns: [
              { name: 'Holiday Sale', status: 'completed', performance: 95 },
              { name: 'Brand Awareness', status: 'active', performance: 78 },
              { name: 'Lead Gen Q1', status: 'planning', performance: 0 },
            ],
            recommendations: [
              'Increase video content by 30% based on high engagement',
              'Expand to TikTok for younger demographic reach',
              'A/B test new CTA buttons on landing pages',
            ],
          },
        });
      } else if (type === 'strategy') {
        setContent({
          type: 'strategy',
          token,
          title: 'Q1 2025 Digital Strategy',
          subtitle: 'SOSTAC Framework',
          shared_at: new Date().toISOString(),
          allow_feedback: true,
          content: {
            situation: 'Current market position is strong but facing increased competition.',
            objectives: [
              { text: 'Increase market share by 15%', progress: 0 },
              { text: 'Grow social following by 25%', progress: 0 },
              { text: 'Achieve 4.5x ROAS on paid campaigns', progress: 0 },
            ],
            strategy: 'Focus on brand differentiation through thought leadership and community building.',
            tactics: [
              'Weekly blog posts on industry trends',
              'Monthly webinars with Q&A sessions',
              'Influencer partnerships (5 per quarter)',
              'Email nurture sequences for leads',
            ],
            timeline: [
              { phase: 'Phase 1: Foundation', date: 'Jan 1-15' },
              { phase: 'Phase 2: Launch', date: 'Jan 16-31' },
              { phase: 'Phase 3: Scale', date: 'Feb 1-28' },
              { phase: 'Phase 4: Optimize', date: 'Mar 1-31' },
            ],
          },
        });
      } else {
        setError('Invalid content type');
      }
      setLoading(false);
    }, 1000);
  }, [token, type]);

  const handleSubmitFeedback = () => {
    if (!rating) {
      toast.error('Please select a rating');
      return;
    }
    // In real implementation, this would save to DB
    toast.success('Thank you for your feedback!');
    setSubmitted(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <AlertCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
          <h1 className="text-xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-4">
            {error || 'This link is invalid or has expired.'}
          </p>
          <Button variant="outline" onClick={() => navigate('/')}>
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg">{content.title}</h1>
              {content.subtitle && (
                <p className="text-sm text-muted-foreground">{content.subtitle}</p>
              )}
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            Shared {new Date(content.shared_at).toLocaleDateString()}
          </Badge>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {content.type === 'report' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Executive Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground-secondary">{content.content.executive_summary}</p>
              </CardContent>
            </Card>

            {/* Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {content.content.highlights.map((h: any, i: number) => (
                <Card key={i}>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">{h.metric}</p>
                    <p className="text-2xl font-bold">{h.value}</p>
                    <Badge 
                      className={cn(
                        "text-xs mt-1",
                        h.change.startsWith('+') ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"
                      )}
                    >
                      {h.change}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle>Campaigns</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {content.content.campaigns.map((c: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant={c.status === 'completed' ? 'default' : 'outline'}>
                        {c.status}
                      </Badge>
                      <span className="font-medium">{c.name}</span>
                    </div>
                    <div className="flex items-center gap-3 w-1/3">
                      <Progress value={c.performance} className="flex-1" />
                      <span className="text-sm text-muted-foreground w-12 text-right">
                        {c.performance}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRight className="w-5 h-5 text-primary" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {content.content.recommendations.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success mt-0.5 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {content.type === 'strategy' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Objectives */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Objectives
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {content.content.objectives.map((o: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                    <span>{o.text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {content.content.timeline.map((t: any, i: number) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        i === 0 ? "bg-primary" : "bg-muted-foreground/30"
                      )} />
                      <div className="flex-1">
                        <p className="font-medium">{t.phase}</p>
                        <p className="text-sm text-muted-foreground">{t.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tactics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Tactics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {content.content.tactics.map((t: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Feedback Section */}
        {content.allow_feedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12"
          >
            <Card>
              <CardHeader>
                <CardTitle>Your Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-12 h-12 mx-auto text-success mb-4" />
                    <p className="font-medium">Thank you for your feedback!</p>
                    <p className="text-sm text-muted-foreground">We appreciate you taking the time to review.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Star Rating */}
                    <div>
                      <p className="text-sm font-medium mb-2">How would you rate this {content.type}?</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setRating(star)}
                            className={cn(
                              "p-2 rounded transition-colors",
                              rating && rating >= star 
                                ? "text-amber-500" 
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <Star className={cn("w-6 h-6", rating && rating >= star && "fill-current")} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Comment */}
                    <div>
                      <p className="text-sm font-medium mb-2">Additional comments (optional)</p>
                      <Textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Share your thoughts..."
                        rows={3}
                      />
                    </div>

                    <Button onClick={handleSubmitFeedback} className="w-full">
                      Submit Feedback
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Powered by Ninjawy • Shared securely</p>
        </div>
      </footer>
    </div>
  );
}
