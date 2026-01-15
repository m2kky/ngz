import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAdPlatforms, AdPlatform } from '@/hooks/useAdPlatforms';
import { Loader2 } from 'lucide-react';

interface AddAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platforms: AdPlatform[];
}

const currencies = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'EGP', 'KWD', 'QAR'];
const timezones = [
  'UTC',
  'Africa/Cairo',
  'Asia/Riyadh',
  'Asia/Dubai',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
];

export function AddAccountModal({ open, onOpenChange, platforms }: AddAccountModalProps) {
  const { addAccount } = useAdPlatforms();
  const [platformId, setPlatformId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState('UTC');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!platformId || !accountId.trim() || !accountName.trim()) return;

    await addAccount.mutateAsync({
      platform_id: platformId,
      account_id: accountId.trim(),
      account_name: accountName.trim(),
      currency,
      timezone,
    });

    setPlatformId('');
    setAccountId('');
    setAccountName('');
    setCurrency('USD');
    setTimezone('UTC');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">إضافة حساب إعلاني</DialogTitle>
          <DialogDescription>
            أضف حساب إعلاني جديد لمتابعة أدائه
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>المنصة المرتبطة</Label>
            <Select value={platformId} onValueChange={setPlatformId} required>
              <SelectTrigger>
                <SelectValue placeholder="اختر منصة" />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.platform})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {platforms.length === 0 && (
              <p className="text-sm text-muted-foreground">
                يجب ربط منصة أولاً قبل إضافة حسابات
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountId">Ad Account ID</Label>
            <Input
              id="accountId"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder="مثال: act_123456789"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountName">اسم الحساب</Label>
            <Input
              id="accountName"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder="مثال: حساب العميل - السعودية"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>العملة</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>المنطقة الزمنية</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button 
              type="submit" 
              disabled={addAccount.isPending || !platformId || !accountId.trim() || !accountName.trim()}
            >
              {addAccount.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              إضافة الحساب
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
