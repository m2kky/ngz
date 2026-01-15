import { useState, useMemo } from 'react';
import { 
  BarChart3, TrendingUp, DollarSign, Eye, MousePointer, 
  Target, RefreshCw, Calendar, Download 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAdPlatforms, AdMetric } from '@/hooks/useAdPlatforms';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';
import { format, parseISO, subDays } from 'date-fns';
import { ar } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function AdReports() {
  const [dateRange, setDateRange] = useState('30');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  const { accounts, metrics, isLoading, stats } = useAdPlatforms();

  // Filter metrics by selected account and date range
  const filteredMetrics = useMemo(() => {
    const cutoffDate = subDays(new Date(), parseInt(dateRange));
    return metrics.filter((m) => {
      const dateMatch = parseISO(m.date) >= cutoffDate;
      const accountMatch = selectedAccountId === 'all' || m.account_id === selectedAccountId;
      return dateMatch && accountMatch;
    });
  }, [metrics, dateRange, selectedAccountId]);

  // Aggregate daily data for charts
  const chartData = useMemo(() => {
    const grouped: Record<string, {
      date: string;
      spend: number;
      impressions: number;
      clicks: number;
      conversions: number;
      revenue: number;
    }> = {};

    filteredMetrics.forEach((m) => {
      if (!grouped[m.date]) {
        grouped[m.date] = {
          date: m.date,
          spend: 0,
          impressions: 0,
          clicks: 0,
          conversions: 0,
          revenue: 0,
        };
      }
      grouped[m.date].spend += Number(m.spend);
      grouped[m.date].impressions += m.impressions;
      grouped[m.date].clicks += m.clicks;
      grouped[m.date].conversions += m.conversions;
      grouped[m.date].revenue += Number(m.revenue);
    });

    return Object.values(grouped)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        ...d,
        dateFormatted: format(parseISO(d.date), 'dd MMM', { locale: ar }),
        ctr: d.impressions > 0 ? ((d.clicks / d.impressions) * 100).toFixed(2) : 0,
        roas: d.spend > 0 ? (d.revenue / d.spend).toFixed(2) : 0,
      }));
  }, [filteredMetrics]);

  // Platform breakdown for pie chart
  const platformBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    
    filteredMetrics.forEach((m) => {
      const account = accounts.find((a) => a.id === m.account_id);
      const platform = (account?.platform as any)?.platform || 'unknown';
      breakdown[platform] = (breakdown[platform] || 0) + Number(m.spend);
    });

    return Object.entries(breakdown).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Math.round(value * 100) / 100,
    }));
  }, [filteredMetrics, accounts]);

  // Sync data from Meta API
  const syncMetaData = async () => {
    const metaAccounts = accounts.filter(
      (a) => (a.platform as any)?.platform === 'meta'
    );

    if (metaAccounts.length === 0) {
      toast.error('لا توجد حسابات Meta مرتبطة');
      return;
    }

    setIsSyncing(true);
    try {
      for (const account of metaAccounts) {
        const { data, error } = await supabase.functions.invoke('fetch-meta-insights', {
          body: { 
            account_id: account.id,
            date_preset: dateRange === '7' ? 'last_7d' : dateRange === '30' ? 'last_30d' : 'last_90d'
          },
        });

        if (error) throw error;
        if (!data.success) throw new Error(data.error);
      }
      toast.success('تم تحديث البيانات بنجاح');
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('فشل في تحديث البيانات');
    } finally {
      setIsSyncing(false);
    }
  };

  // Calculate totals from filtered data
  const totals = useMemo(() => {
    return filteredMetrics.reduce(
      (acc, m) => ({
        spend: acc.spend + Number(m.spend),
        impressions: acc.impressions + m.impressions,
        clicks: acc.clicks + m.clicks,
        conversions: acc.conversions + m.conversions,
        revenue: acc.revenue + Number(m.revenue),
      }),
      { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 }
    );
  }, [filteredMetrics]);

  const avgCtr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
  const avgRoas = totals.spend > 0 ? totals.revenue / totals.spend : 0;

  const statsCards = [
    { icon: DollarSign, label: 'الإنفاق', value: `$${totals.spend.toLocaleString()}`, color: 'text-primary' },
    { icon: Eye, label: 'المشاهدات', value: totals.impressions.toLocaleString(), color: 'text-blue-500' },
    { icon: MousePointer, label: 'النقرات', value: totals.clicks.toLocaleString(), color: 'text-green-500' },
    { icon: Target, label: 'التحويلات', value: totals.conversions.toLocaleString(), color: 'text-purple-500' },
    { icon: TrendingUp, label: 'CTR', value: `${avgCtr.toFixed(2)}%`, color: 'text-orange-500' },
    { icon: BarChart3, label: 'ROAS', value: `${avgRoas.toFixed(2)}x`, color: 'text-pink-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">تقارير الإعلانات</h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">آخر 7 أيام</SelectItem>
              <SelectItem value="30">آخر 30 يوم</SelectItem>
              <SelectItem value="90">آخر 90 يوم</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="كل الحسابات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الحسابات</SelectItem>
              {accounts.map((acc) => (
                <SelectItem key={acc.id} value={acc.id}>
                  {acc.account_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button 
            variant="outline" 
            className="gap-2"
            onClick={syncMetaData}
            disabled={isSyncing}
          >
            <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
            تحديث البيانات
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="glass border-border/50">
              <CardContent className="p-4">
                <Skeleton className="h-5 w-5 mb-2" />
                <Skeleton className="h-7 w-20 mb-1" />
                <Skeleton className="h-4 w-14" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statsCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass border-border/50">
                <CardContent className="p-4">
                  <stat.icon className={cn("w-5 h-5 mb-2", stat.color)} />
                  <p className="text-xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Spend Over Time */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">الإنفاق بمرور الوقت</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                لا توجد بيانات متاحة
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="dateFormatted" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'الإنفاق']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="spend" 
                    stroke="#8b5cf6" 
                    fill="url(#spendGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Clicks & Impressions */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">النقرات والمشاهدات</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                لا توجد بيانات متاحة
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="dateFormatted" className="text-xs" />
                  <YAxis yAxisId="left" className="text-xs" />
                  <YAxis yAxisId="right" orientation="right" className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="clicks" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="النقرات"
                    dot={false}
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="impressions" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="المشاهدات"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Conversions Bar Chart */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">التحويلات اليومية</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                لا توجد بيانات متاحة
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="dateFormatted" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar 
                    dataKey="conversions" 
                    fill="#8b5cf6" 
                    radius={[4, 4, 0, 0]}
                    name="التحويلات"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Platform Breakdown */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">توزيع الإنفاق حسب المنصة</CardTitle>
          </CardHeader>
          <CardContent>
            {platformBreakdown.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                لا توجد بيانات متاحة
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={platformBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {platformBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'الإنفاق']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* CTR & ROAS Trend */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">معدل النقر (CTR) والعائد على الإنفاق (ROAS)</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              لا توجد بيانات متاحة
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis dataKey="dateFormatted" className="text-xs" />
                <YAxis yAxisId="left" className="text-xs" />
                <YAxis yAxisId="right" orientation="right" className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="ctr" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  name="CTR %"
                  dot={false}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="roas" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="ROAS"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
