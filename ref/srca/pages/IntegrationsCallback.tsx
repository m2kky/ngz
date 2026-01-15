import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGoogleIntegrations } from '@/hooks/useGoogleIntegrations';
import { toast } from 'sonner';

export default function IntegrationsCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { exchangeCode } = useGoogleIntegrations();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const error = searchParams.get('error');

      if (error) {
        setStatus('error');
        setErrorMessage(error === 'access_denied' 
          ? 'تم رفض الوصول. يرجى المحاولة مرة أخرى.'
          : `حدث خطأ: ${error}`
        );
        return;
      }

      if (!code) {
        setStatus('error');
        setErrorMessage('لم يتم العثور على كود التفويض');
        return;
      }

      try {
        await exchangeCode(code);
        setStatus('success');
        toast.success('تم ربط الخدمات بنجاح!');
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/integrations');
        }, 2000);
      } catch (error: any) {
        console.error('Callback error:', error);
        setStatus('error');
        setErrorMessage(error.message || 'فشل في ربط الخدمات');
      }
    };

    handleCallback();
  }, [searchParams, exchangeCode, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="w-full max-w-md">
          <CardContent className="pt-8 pb-8">
            <div className="text-center space-y-6">
              {status === 'loading' && (
                <>
                  <div className="flex justify-center">
                    <Loader2 className="w-16 h-16 animate-spin text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold mb-2">جاري ربط الخدمات...</h2>
                    <p className="text-muted-foreground">
                      يرجى الانتظار بينما نقوم بإتمام عملية الربط
                    </p>
                  </div>
                </>
              )}

              {status === 'success' && (
                <>
                  <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-green-100 dark:bg-green-900/30">
                      <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold mb-2">تم الربط بنجاح!</h2>
                    <p className="text-muted-foreground">
                      جاري إعادة التوجيه إلى صفحة التكاملات...
                    </p>
                  </div>
                </>
              )}

              {status === 'error' && (
                <>
                  <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-red-100 dark:bg-red-900/30">
                      <XCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold mb-2">حدث خطأ</h2>
                    <p className="text-muted-foreground mb-4">
                      {errorMessage}
                    </p>
                    <Button onClick={() => navigate('/integrations')}>
                      العودة إلى التكاملات
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
