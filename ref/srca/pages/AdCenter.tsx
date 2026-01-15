import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus, BarChart3, TrendingUp, DollarSign, Eye, MousePointer, Link2, Users, FileBarChart, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAdPlatforms } from '@/hooks/useAdPlatforms';
import { PlatformCard } from '@/components/ad-center/PlatformCard';
import { AccountsTable } from '@/components/ad-center/AccountsTable';
import { AddPlatformModal } from '@/components/ad-center/AddPlatformModal';
import { AddAccountModal } from '@/components/ad-center/AddAccountModal';
import { Skeleton } from '@/components/ui/skeleton';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';

type TabType = 'overview' | 'accounts' | 'platforms';

export default function AdCenter() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabType>('overview');
  const [showAddPlatform, setShowAddPlatform] = useState(false);
  const [showAddAccount, setShowAddAccount] = useState(false);

  const { 
    platforms, 
    accounts, 
    isLoading, 
    stats, 
    deletePlatform, 
    deleteAccount,
    syncAll,
    refetchAll
  } = useAdPlatforms();

  const getAccountCountForPlatform = (platformId: string) => {
    return accounts.filter(a => a.platform_id === platformId).length;
  };

  const statsConfig = [
    { 
      icon: DollarSign, 
      label: 'إجمالي الإنفاق', 
      value: `$${stats.totalSpend.toLocaleString()}`, 
      color: 'text-primary' 
    },
    { 
      icon: Eye, 
      label: 'المشاهدات', 
      value: stats.totalImpressions.toLocaleString(), 
      color: 'text-blue-500' 
    },
    { 
      icon: MousePointer, 
      label: 'النقرات', 
      value: stats.totalClicks.toLocaleString(), 
      color: 'text-green-500' 
    },
    { 
      icon: TrendingUp, 
      label: 'التحويلات', 
      value: stats.totalConversions.toLocaleString(), 
      color: 'text-purple-500' 
    },
  ];

  return (
    <PullToRefresh onRefresh={refetchAll} className="space-y-6 min-h-[calc(100vh-80px)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">مركز الإعلانات</h1>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50">
            {(['overview', 'platforms', 'accounts'] as TabType[]).map((t) => (
              <Button
                key={t}
                variant={tab === t ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setTab(t)}
              >
                {t === 'overview' ? 'نظرة عامة' : t === 'platforms' ? 'المنصات' : 'الحسابات'}
              </Button>
            ))}
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => syncAll.mutate()}
              disabled={syncAll.isPending || platforms.length === 0}
            >
              <RefreshCw className={cn("w-4 h-4", syncAll.isPending && "animate-spin")} />
              <span className="hidden sm:inline">مزامنة الآن</span>
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => navigate('/ad-reports')}
            >
              <FileBarChart className="w-4 h-4" />
              <span className="hidden sm:inline">التقارير</span>
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => setShowAddPlatform(true)}>
              <Link2 className="w-4 h-4" />
              <span className="hidden sm:inline">ربط منصة</span>
            </Button>
            <Button className="gap-2" onClick={() => setShowAddAccount(true)}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">إضافة حساب</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="glass border-border/50">
              <CardContent className="p-4">
                <Skeleton className="h-5 w-5 mb-2" />
                <Skeleton className="h-8 w-24 mb-1" />
                <Skeleton className="h-4 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {/* Stats */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {statsConfig.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="glass border-border/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <stat.icon className={cn("w-5 h-5", stat.color)} />
                        </div>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Quick Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="glass border-border/50">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Link2 className="w-5 h-5" />
                      المنصات المرتبطة
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setTab('platforms')}>
                      عرض الكل
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {platforms.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Link2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>لا توجد منصات مرتبطة</p>
                        <Button 
                          variant="link" 
                          className="mt-2"
                          onClick={() => setShowAddPlatform(true)}
                        >
                          ربط منصة جديدة
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {platforms.slice(0, 3).map((platform, i) => (
                          <PlatformCard
                            key={platform.id}
                            platform={platform}
                            accountCount={getAccountCountForPlatform(platform.id)}
                            index={i}
                            onDelete={(id) => deletePlatform.mutate(id)}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="glass border-border/50">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      الحسابات الإعلانية
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setTab('accounts')}>
                      عرض الكل
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {accounts.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>لا توجد حسابات إعلانية</p>
                        <Button 
                          variant="link" 
                          className="mt-2"
                          onClick={() => setShowAddAccount(true)}
                          disabled={platforms.length === 0}
                        >
                          إضافة حساب جديد
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {accounts.slice(0, 4).map((account) => (
                          <div 
                            key={account.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                          >
                            <div>
                              <p className="font-medium text-sm">{account.account_name}</p>
                              <p className="text-xs text-muted-foreground">{account.account_id}</p>
                            </div>
                            <span className="text-xs text-muted-foreground">{account.currency}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {/* Platforms Tab */}
          {tab === 'platforms' && (
            <Card className="glass border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">المنصات المرتبطة</CardTitle>
              </CardHeader>
              <CardContent>
                {platforms.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Link2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg mb-2">لا توجد منصات مرتبطة</p>
                    <p className="text-sm mb-4">اربط منصة إعلانية لبدء متابعة حملاتك</p>
                    <Button onClick={() => setShowAddPlatform(true)}>
                      <Link2 className="w-4 h-4 mr-2" />
                      ربط منصة جديدة
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {platforms.map((platform, i) => (
                      <PlatformCard
                        key={platform.id}
                        platform={platform}
                        accountCount={getAccountCountForPlatform(platform.id)}
                        index={i}
                        onDelete={(id) => deletePlatform.mutate(id)}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Accounts Tab */}
          {tab === 'accounts' && (
            <Card className="glass border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">الحسابات الإعلانية</CardTitle>
              </CardHeader>
              <CardContent>
                <AccountsTable 
                  accounts={accounts} 
                  onDelete={(id) => deleteAccount.mutate(id)} 
                />
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Modals */}
      <AddPlatformModal 
        open={showAddPlatform} 
        onOpenChange={setShowAddPlatform} 
      />
      <AddAccountModal 
        open={showAddAccount} 
        onOpenChange={setShowAddAccount}
        platforms={platforms}
      />
    </PullToRefresh>
  );
}
