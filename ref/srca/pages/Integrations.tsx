import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { 
  Link2, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  ExternalLink,
  RefreshCw,
  Settings2
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useGoogleIntegrations, GoogleService } from '@/hooks/useGoogleIntegrations';
import { toast } from 'sonner';

const GOOGLE_SERVICES: GoogleService[] = [
  'calendar',
  'gmail',
  'drive',
  'sheets',
  'docs',
  'slides',
  'forms',
  'meet',
  'ads',
];

export default function Integrations() {
  const { t } = useTranslation();
  const {
    integrations,
    isLoading,
    connectServices,
    disconnectService,
    isServiceConnected,
    serviceInfo,
  } = useGoogleIntegrations();

  const [connectingService, setConnectingService] = useState<GoogleService | null>(null);

  const handleServiceClick = async (service: GoogleService) => {
    if (isServiceConnected(service)) {
      // Already connected - disconnect
      disconnectService(service);
    } else {
      // Not connected - redirect to Google directly
      setConnectingService(service);
      try {
        await connectServices([service]);
      } finally {
        setConnectingService(null);
      }
    }
  };

  const connectedCount = integrations.filter(i => i.is_active).length;

  return (
    <>
      <Helmet>
        <title>التكاملات | Ninja Platform</title>
        <meta name="description" content="إدارة التكاملات مع خدمات Google والأدوات الخارجية" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <Link2 className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">التكاملات</h1>
            </div>
            <p className="text-muted-foreground">
              ربط حسابك بخدمات Google المختلفة لتحسين إنتاجيتك
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{connectedCount}</p>
                    <p className="text-sm text-muted-foreground">خدمة متصلة</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30">
                    <Settings2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{GOOGLE_SERVICES.length}</p>
                    <p className="text-sm text-muted-foreground">خدمة متاحة</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900/30">
                    <RefreshCw className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">تلقائي</p>
                    <p className="text-sm text-muted-foreground">تحديث التوكن</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Google Services */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🔗</span>
                خدمات Google
              </CardTitle>
              <CardDescription>
                اضغط على أي خدمة للربط مباشرة عبر حساب Google الخاص بك
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {GOOGLE_SERVICES.map((service) => {
                    const info = serviceInfo[service];
                    const isConnected = isServiceConnected(service);
                    const isConnecting = connectingService === service;
                    const integration = integrations.find(i => i.service === service);

                    return (
                      <motion.div
                        key={service}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card 
                          className={`relative cursor-pointer transition-all duration-200 ${
                            isConnected 
                              ? 'border-green-500/50 bg-green-50/50 dark:bg-green-900/10' 
                              : 'hover:border-primary/30 hover:bg-primary/5'
                          } ${isConnecting ? 'opacity-70 pointer-events-none' : ''}`}
                          onClick={() => handleServiceClick(service)}
                        >
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-3xl">{info.icon}</span>
                                <div>
                                  <h3 className="font-semibold">{info.name}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {info.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                {isConnecting ? (
                                  <Badge variant="secondary">
                                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                    جاري الربط...
                                  </Badge>
                                ) : isConnected ? (
                                  <Badge variant="default" className="bg-green-600">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    متصل
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="hover:bg-primary hover:text-primary-foreground transition-colors">
                                    <Link2 className="w-3 h-3 mr-1" />
                                    ربط
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            {isConnected && integration?.last_sync_at && (
                              <div className="mt-4 pt-4 border-t">
                                <p className="text-xs text-muted-foreground">
                                  آخر مزامنة: {new Date(integration.last_sync_at).toLocaleDateString('ar')}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>كيفية الربط</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                <li>اضغط على أي خدمة تريد ربطها</li>
                <li>سيتم توجيهك مباشرة إلى صفحة تسجيل الدخول في Google</li>
                <li>سجل الدخول ووافق على الصلاحيات المطلوبة</li>
                <li>ستتم إعادتك تلقائياً وستظهر الخدمة كـ "متصلة"</li>
              </ol>
              
              <Separator className="my-6" />
              
              <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <span className="text-xl">⚠️</span>
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200">ملاحظة مهمة</p>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    تأكد من تفعيل جميع الـ APIs المطلوبة في Google Cloud Console قبل محاولة الربط.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}
