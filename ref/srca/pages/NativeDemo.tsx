import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  Camera, 
  MapPin, 
  FolderOpen, 
  Image, 
  Loader2,
  CheckCircle,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useNativeFeatures } from '@/hooks/useNativeFeatures';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';

export default function NativeDemo() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const native = useNativeFeatures();

  const [loading, setLoading] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const handlePushPermission = async () => {
    setLoading('push');
    const granted = await native.requestPushPermission();
    if (granted) {
      toast({
        title: '✅ تم التفعيل',
        description: 'تم تفعيل الإشعارات بنجاح'
      });
    }
    setLoading(null);
  };

  const handleTakePhoto = async () => {
    setLoading('camera');
    const result = await native.takePhoto();
    if (result?.webPath) {
      setPhoto(result.webPath);
      toast({
        title: '📸 تم التقاط الصورة',
        description: 'تم التقاط الصورة بنجاح'
      });
    }
    setLoading(null);
  };

  const handlePickGallery = async () => {
    setLoading('gallery');
    const result = await native.pickFromGallery();
    if (result?.webPath) {
      setPhoto(result.webPath);
      toast({
        title: '🖼️ تم الاختيار',
        description: 'تم اختيار الصورة بنجاح'
      });
    }
    setLoading(null);
  };

  const handleGetLocation = async () => {
    setLoading('location');
    const position = await native.getCurrentLocation();
    if (position) {
      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      });
      toast({
        title: '📍 تم التحديد',
        description: `الإحداثيات: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
      });
    }
    setLoading(null);
  };

  const handleSaveFile = async () => {
    setLoading('file');
    const testData = JSON.stringify({ message: 'مرحباً من Ninja App!', timestamp: new Date().toISOString() });
    const result = await native.saveFile('ninja-test.json', testData);
    if (result) {
      toast({
        title: '💾 تم الحفظ',
        description: 'تم حفظ الملف بنجاح'
      });
    }
    setLoading(null);
  };

  const features = [
    {
      id: 'push',
      icon: Bell,
      title: 'الإشعارات',
      description: 'تفعيل إشعارات Push',
      action: handlePushPermission,
      status: native.pushToken ? 'active' : 'inactive'
    },
    {
      id: 'camera',
      icon: Camera,
      title: 'الكاميرا',
      description: 'التقاط صورة',
      action: handleTakePhoto
    },
    {
      id: 'gallery',
      icon: Image,
      title: 'المعرض',
      description: 'اختيار من الصور',
      action: handlePickGallery
    },
    {
      id: 'location',
      icon: MapPin,
      title: 'الموقع',
      description: 'تحديد موقعك الحالي',
      action: handleGetLocation
    },
    {
      id: 'file',
      icon: FolderOpen,
      title: 'الملفات',
      description: 'حفظ ملف تجريبي',
      action: handleSaveFile
    }
  ];

  return (
    <div className={`min-h-screen bg-background ${isMobile ? 'pb-24' : ''}`}>
      {/* Header */}
      <div className="bg-gradient-to-br from-accent/20 via-primary/10 to-background p-6">
        <div className="flex items-center gap-4 mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(-1)}
            className="text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">مميزات Native</h1>
            <p className="text-sm text-muted-foreground">
              {native.isNative ? 'التطبيق يعمل كـ Native' : 'يعمل على المتصفح - بعض المميزات محدودة'}
            </p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="p-4 space-y-4">
        {features.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="glass">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </div>
                  </div>
                  {feature.status === 'active' && (
                    <CheckCircle className="w-5 h-5 text-success" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={feature.action}
                  disabled={loading === feature.id}
                  className="w-full"
                  variant={feature.status === 'active' ? 'secondary' : 'default'}
                >
                  {loading === feature.id ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      جاري...
                    </>
                  ) : (
                    <>
                      <feature.icon className="w-4 h-4 mr-2" />
                      {feature.status === 'active' ? 'مُفعّل' : 'تفعيل'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Photo Preview */}
        {photo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="glass overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base">الصورة الملتقطة</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <img 
                  src={photo} 
                  alt="Captured" 
                  className="w-full h-48 object-cover"
                />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Location Preview */}
        {location && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  موقعك الحالي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4 font-mono text-sm">
                  <p>Latitude: {location.lat.toFixed(6)}</p>
                  <p>Longitude: {location.lng.toFixed(6)}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Push Token Display */}
      {native.pushToken && (
        <div className="p-4">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                Push Token
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs font-mono text-muted-foreground break-all">
                {native.pushToken}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
