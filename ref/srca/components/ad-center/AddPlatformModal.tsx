import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Platform, useAdPlatforms } from '@/hooks/useAdPlatforms';
import { Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AddPlatformModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const platformOptions: { value: Platform; label: string; icon: string; description: string }[] = [
  { value: 'meta', label: 'Meta (Facebook/Instagram)', icon: '📘', description: 'Page Access Token من Meta Business Suite' },
  { value: 'google', label: 'Google Ads', icon: '🔍', description: 'OAuth Token من Google Ads API' },
  { value: 'snapchat', label: 'Snapchat Ads', icon: '👻', description: 'Access Token من Snapchat Marketing API' },
  { value: 'tiktok', label: 'TikTok Ads', icon: '🎵', description: 'Access Token من TikTok Marketing API' },
];

export function AddPlatformModal({ open, onOpenChange }: AddPlatformModalProps) {
  const { addPlatform } = useAdPlatforms();
  const [platform, setPlatform] = useState<Platform>('meta');
  const [name, setName] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [refreshToken, setRefreshToken] = useState('');

  const selectedPlatform = platformOptions.find(p => p.value === platform);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !accessToken.trim()) return;

    await addPlatform.mutateAsync({
      platform,
      name: name.trim(),
      access_token: accessToken.trim(),
      refresh_token: refreshToken.trim() || undefined,
    });

    setName('');
    setAccessToken('');
    setRefreshToken('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">ربط منصة إعلانية جديدة</DialogTitle>
          <DialogDescription>
            أدخل بيانات الاتصال للمنصة الإعلانية
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>المنصة</Label>
            <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {platformOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex items-center gap-2">
                      <span>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              {selectedPlatform?.description}
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="name">اسم الاتصال</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: حساب العميل الرئيسي"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="accessToken">Access Token</Label>
            <Input
              id="accessToken"
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="الصق الـ Access Token هنا"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="refreshToken">Refresh Token (اختياري)</Label>
            <Input
              id="refreshToken"
              type="password"
              value={refreshToken}
              onChange={(e) => setRefreshToken(e.target.value)}
              placeholder="الصق الـ Refresh Token هنا"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit" disabled={addPlatform.isPending || !name.trim() || !accessToken.trim()}>
              {addPlatform.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              ربط المنصة
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
