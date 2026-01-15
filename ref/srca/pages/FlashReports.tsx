import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Download, Share2, FileText, BarChart3, PieChart, TrendingUp, Calendar, CheckCircle2, FileLineChart, ExternalLink, Eye, Star, Clock, Send, Users, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface Report {
  id: string;
  title: string;
  type: 'internal' | 'external';
  generatedAt: string;
  status: 'ready' | 'generating' | 'scheduled';
  metrics: { label: string; value: string; change: string }[];
  // New fields from gap analysis
  client_name?: string;
  report_number?: number;
  period_start?: string;
  period_end?: string;
  executive_summary?: string;
  highlights?: string[];
  challenges?: string[];
  is_shared?: boolean;
  share_token?: string;
  client_viewed_at?: string;
  client_rating?: number;
  sent_at?: string;
  sent_to?: string[];
}

// Sample reports with enhanced data
const sampleReports: Report[] = [
  {
    id: '1',
    title: 'December Performance Report',
    type: 'external',
    generatedAt: 'Dec 25, 2024',
    status: 'ready',
    client_name: 'TechCorp',
    report_number: 12,
    period_start: '2024-12-01',
    period_end: '2024-12-31',
    executive_summary: 'Strong performance across all channels with 45% increase in engagement.',
    highlights: ['45% increase in engagement', 'New campaign launched successfully', 'Organic reach up 30%'],
    is_shared: true,
    client_viewed_at: '2024-12-24T10:30:00',
    client_rating: 5,
    sent_at: '2024-12-25T09:00:00',
    metrics: [
      { label: 'Engagement', value: '12.5K', change: '+45%' },
      { label: 'Reach', value: '156K', change: '+32%' },
      { label: 'Conversions', value: '847', change: '+18%' },
    ],
  },
  {
    id: '2',
    title: 'Weekly Team Update',
    type: 'internal',
    generatedAt: 'Dec 24, 2024',
    status: 'ready',
    period_start: '2024-12-18',
    period_end: '2024-12-24',
    highlights: ['5 projects completed', '12 tasks delivered on time'],
    metrics: [
      { label: 'Tasks Done', value: '24', change: '+8' },
      { label: 'Hours Logged', value: '160h', change: '+10h' },
      { label: 'Efficiency', value: '94%', change: '+5%' },
    ],
  },
  {
    id: '3',
    title: 'Q4 Campaign Analysis',
    type: 'external',
    generatedAt: 'Scheduled',
    status: 'scheduled',
    client_name: 'FashionBrand',
    report_number: 4,
    period_start: '2024-10-01',
    period_end: '2024-12-31',
    is_shared: false,
    metrics: [],
  },
];

// Reports will be fetched/generated and stored in reports table
const initialReports: Report[] = sampleReports;

const reportTypeIcons: Record<string, React.ElementType> = {
  internal: FileText,
  external: BarChart3,
};

function ReportCard({ report }: { report: Report }) {
  const Icon = reportTypeIcons[report.type];
  
  const handleDownload = (format: 'pdf' | 'pptx') => {
     // Mock Download
     toast.success(`Downloading ${report.title} as ${format.toUpperCase()}`);
     // Here you would use jspdf or pptxgenjs to actually generate the file
  };

  const handleShare = () => {
    if (report.share_token) {
      navigator.clipboard.writeText(`${window.location.origin}/reports/${report.share_token}`);
      toast.success('Share link copied to clipboard!');
    } else {
      toast.info('Generating share link...');
    }
  };

  const formatPeriod = () => {
    if (!report.period_start || !report.period_end) return null;
    const start = new Date(report.period_start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const end = new Date(report.period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${start} - ${end}`;
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-5 card-hover cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
               <h3 className="font-semibold text-foreground">{report.title}</h3>
               <Badge variant="outline" className="text-[10px] capitalize">{report.type}</Badge>
               {report.report_number && (
                 <Badge variant="secondary" className="text-[10px]">#{report.report_number}</Badge>
               )}
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              {report.client_name && (
                <span className="text-sm text-primary font-medium">{report.client_name}</span>
              )}
              {formatPeriod() && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {formatPeriod()}
                </span>
              )}
            </div>
          </div>
        </div>
        {report.status === 'ready' ? (
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => handleDownload('pdf')} title="Download PDF">
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => handleDownload('pptx')} title="Download Presentation">
               <FileLineChart className="w-4 h-4" />
            </Button>
            {report.type === 'external' && (
              <Button variant="outline" size="icon" onClick={handleShare} title="Share with client">
                <Share2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        ) : report.status === 'scheduled' ? (
          <Badge className="bg-info/20 text-info"><Clock className="w-3 h-3 mr-1" /> Scheduled</Badge>
        ) : (
          <Badge className="bg-warning/20 text-warning">Generating...</Badge>
        )}
      </div>

      {/* Sharing Status for External Reports */}
      {report.type === 'external' && report.is_shared && (
        <div className="flex items-center gap-3 mb-3 p-2 rounded-lg bg-success/10 border border-success/20">
          <Eye className="w-4 h-4 text-success" />
          <div className="flex-1">
            <p className="text-xs text-success font-medium">Shared & Viewed</p>
            {report.client_viewed_at && (
              <p className="text-[10px] text-muted-foreground">
                Viewed {new Date(report.client_viewed_at).toLocaleDateString()}
              </p>
            )}
          </div>
          {report.client_rating && (
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={cn(
                    "w-3 h-3",
                    i < report.client_rating! ? "text-yellow-500 fill-yellow-500" : "text-muted"
                  )} 
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Highlights */}
      {report.highlights && report.highlights.length > 0 && (
        <div className="mb-3">
          <div className="flex flex-wrap gap-1">
            {report.highlights.slice(0, 2).map((highlight, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                ✓ {highlight}
              </span>
            ))}
            {report.highlights.length > 2 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                +{report.highlights.length - 2} more
              </span>
            )}
          </div>
        </div>
      )}
      
      {report.status === 'ready' && report.metrics.length > 0 && (
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/50">
          {report.metrics.map((metric, i) => (
            <div key={i} className="text-center">
              <p className="text-lg font-bold text-foreground">{metric.value}</p>
              <p className="text-xs text-foreground-muted">{metric.label}</p>
              <p className="text-xs text-success">{metric.change}</p>
            </div>
          ))}
        </div>
      )}
      
      {report.status === 'generating' && (
        <div className="pt-4">
          <Progress value={65} className="h-2" />
          <p className="text-xs text-foreground-muted mt-2">Processing data... 65%</p>
        </div>
      )}
    </motion.div>
  );
}

export default function FlashReports() {
  const { t } = useTranslation();
  const [reports, setReports] = useState(initialReports);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generateConfig, setGenerateConfig] = useState({
     type: 'internal' as 'internal' | 'external',
     dateRange: '7d',
     project: 'all',
     metrics: {
        tasks: true,
        hours: true,
        budget: false,
        ads: false
     }
  });

  const handleGenerate = () => {
     setIsGenerateOpen(false);
     const newId = crypto.randomUUID();

     // Add placeholder "Generating..." report
     const newReport: Report = {
        id: newId,
        title: generateConfig.type === 'internal' ? 'New Status Report' : 'New Performance Report',
        type: generateConfig.type,
        generatedAt: 'Just now',
        status: 'generating',
        metrics: []
     };
     setReports([newReport, ...reports]);

     // Simulate completion after 2 seconds
     setTimeout(() => {
        setReports(prev => prev.map(r => r.id === newId ? {
           ...r,
           status: 'ready',
           metrics: [
             { label: 'New Metric 1', value: '100', change: '+5%' },
             { label: 'New Metric 2', value: '200', change: '+10%' },
             { label: 'Score', value: 'A+', change: '' }
           ]
        } : r));
        toast.success("Report generated successfully");
     }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Flash Reports</h1>
            <p className="text-sm text-foreground-secondary">Data-Driven Insights & Client Reports</p>
          </div>
        </div>
        
        <Button className="gap-2 w-full md:w-auto" onClick={() => setIsGenerateOpen(true)}>
          <Sparkles className="w-4 h-4" />
          Generate New Report
        </Button>
      </div>

      {/* Generator Dialog */}
      <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
        <DialogContent className="sm:max-w-[500px]">
           <DialogHeader>
              <DialogTitle>Generate Flash Report</DialogTitle>
              <DialogDescription>Select data sources and metrics for your report.</DialogDescription>
           </DialogHeader>

           <div className="grid gap-6 py-4">
              <div className="space-y-3">
                 <Label>Report Type</Label>
                 <RadioGroup defaultValue="internal" onValueChange={(v) => setGenerateConfig({...generateConfig, type: v as any})} className="flex gap-4">
                    <div className={`flex items-center space-x-2 border p-3 rounded-lg flex-1 cursor-pointer ${generateConfig.type === 'internal' ? 'border-primary bg-primary/10' : ''}`}>
                       <RadioGroupItem value="internal" id="internal" />
                       <Label htmlFor="internal" className="cursor-pointer">
                          <span className="font-semibold block">Internal Status</span>
                          <span className="text-xs text-muted-foreground">Team progress & tasks</span>
                       </Label>
                    </div>
                    <div className={`flex items-center space-x-2 border p-3 rounded-lg flex-1 cursor-pointer ${generateConfig.type === 'external' ? 'border-primary bg-primary/10' : ''}`}>
                       <RadioGroupItem value="external" id="external" />
                       <Label htmlFor="external" className="cursor-pointer">
                          <span className="font-semibold block">External Performance</span>
                          <span className="text-xs text-muted-foreground">Ads & Analytics</span>
                       </Label>
                    </div>
                 </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Date Range</Label>
                    <select
                       className="w-full h-10 px-3 rounded-md border border-input bg-background"
                       value={generateConfig.dateRange}
                       onChange={(e) => setGenerateConfig({...generateConfig, dateRange: e.target.value})}
                    >
                       <option value="7d">Last 7 Days</option>
                       <option value="30d">Last 30 Days</option>
                       <option value="90d">Last Quarter</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <Label>Project / Client</Label>
                    <select
                       className="w-full h-10 px-3 rounded-md border border-input bg-background"
                       value={generateConfig.project}
                       onChange={(e) => setGenerateConfig({...generateConfig, project: e.target.value})}
                    >
                       <option value="all">All Projects</option>
                       <option value="techcorp">TechCorp</option>
                       <option value="fashionbrand">FashionBrand</option>
                    </select>
                 </div>
              </div>

              <div className="space-y-3">
                 <Label>Include Metrics</Label>
                 <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                       <Checkbox id="m-tasks" checked={generateConfig.metrics.tasks} onCheckedChange={(c) => setGenerateConfig(p => ({...p, metrics: {...p.metrics, tasks: !!c}}))} />
                       <label htmlFor="m-tasks" className="text-sm">Task Completion</label>
                    </div>
                    <div className="flex items-center space-x-2">
                       <Checkbox id="m-hours" checked={generateConfig.metrics.hours} onCheckedChange={(c) => setGenerateConfig(p => ({...p, metrics: {...p.metrics, hours: !!c}}))} />
                       <label htmlFor="m-hours" className="text-sm">Hours Logged</label>
                    </div>
                    <div className="flex items-center space-x-2">
                       <Checkbox id="m-budget" checked={generateConfig.metrics.budget} onCheckedChange={(c) => setGenerateConfig(p => ({...p, metrics: {...p.metrics, budget: !!c}}))} />
                       <label htmlFor="m-budget" className="text-sm">Budget Usage</label>
                    </div>
                    <div className="flex items-center space-x-2">
                       <Checkbox id="m-ads" checked={generateConfig.metrics.ads} onCheckedChange={(c) => setGenerateConfig(p => ({...p, metrics: {...p.metrics, ads: !!c}}))} />
                       <label htmlFor="m-ads" className="text-sm">Ad Performance</label>
                    </div>
                 </div>
              </div>
           </div>

           <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsGenerateOpen(false)}>Cancel</Button>
              <Button onClick={handleGenerate}>
                 <Sparkles className="w-4 h-4 mr-2" /> Generate Report
              </Button>
           </div>
        </DialogContent>
      </Dialog>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {reports.map((report, i) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <ReportCard report={report} />
          </motion.div>
        ))}
      </div>

      {/* Scheduled Reports */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-info" />
            Scheduled Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { title: 'Weekly Performance Report', schedule: 'Every Monday at 9:00 AM', next: 'Dec 23' },
              { title: 'Monthly Campaign Summary', schedule: '1st of every month', next: 'Jan 1' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-foreground-secondary">{item.schedule}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-foreground-muted">Next: {item.next}</p>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
