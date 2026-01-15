import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Users, Plus, X } from 'lucide-react';

interface Step5Props {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step5_SquadInvites({ data, onUpdate, onNext, onBack }: Step5Props) {
  const [emails, setEmails] = useState<string[]>(data.invitedEmails || []);
  const [currentEmail, setCurrentEmail] = useState('');

  const addEmail = () => {
    if (currentEmail.trim() && currentEmail.includes('@') && !emails.includes(currentEmail)) {
      setEmails([...emails, currentEmail.trim()]);
      setCurrentEmail('');
    }
  };

  const removeEmail = (email: string) => setEmails(emails.filter(e => e !== email));

  const handleNext = () => {
    onUpdate({ invitedEmails: emails });
    onNext();
  };

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden space-y-4">
        <div>
          <h1 className="text-xl font-bold">دعوة الفريق</h1>
          <p className="text-xs text-muted-foreground">يمكنك تخطي هذه الخطوة</p>
        </div>
        <div className="flex gap-2">
          <Input value={currentEmail} onChange={(e) => setCurrentEmail(e.target.value)} placeholder="email@example.com" className="h-10 text-sm" onKeyDown={(e) => e.key === 'Enter' && addEmail()} />
          <Button onClick={addEmail} variant="outline" className="h-10"><Plus className="w-4 h-4" /></Button>
        </div>
        {emails.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {emails.map((email) => (
              <div key={email} className="flex items-center gap-1 bg-primary/10 rounded px-2 py-1 text-xs">
                {email} <button onClick={() => removeEmail(email)}><X className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack} className="h-10"><ArrowLeft className="w-4 h-4" /></Button>
          <Button onClick={handleNext} className="flex-1 h-10 text-sm">{emails.length > 0 ? 'دعوة وإكمال' : 'تخطي'}</Button>
        </div>
      </div>

      {/* Desktop - 2 Columns */}
      <div className="hidden lg:block">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">دعوة فريقك</h1>
          <p className="text-muted-foreground">أضف أعضاء الفريق للتعاون معك (اختياري)</p>
        </div>
        <div className="grid grid-cols-2 gap-12">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <Input value={currentEmail} onChange={(e) => setCurrentEmail(e.target.value)} placeholder="البريد الإلكتروني" className="h-12 flex-1" onKeyDown={(e) => e.key === 'Enter' && addEmail()} />
              <Button onClick={addEmail} className="h-12 px-6"><Plus className="w-4 h-4 ml-2" /> إضافة</Button>
            </div>
            {emails.length === 0 && (
              <div className="p-6 rounded-xl border-2 border-dashed text-center">
                <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">لم تضف دعوات بعد</p>
              </div>
            )}
          </div>
          {/* Right Column */}
          <div className="space-y-3">
            {emails.length > 0 && (
              <>
                <Label className="text-lg font-bold">الدعوات ({emails.length})</Label>
                <div className="space-y-2">
                  {emails.map((email) => (
                    <div key={email} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                      <div className="flex items-center gap-3"><Users className="w-4 h-4 text-primary" /><span>{email}</span></div>
                      <button onClick={() => removeEmail(email)} className="text-destructive"><X className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="pb-24" />
        <div className="fixed bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <div className="w-full max-w-4xl flex justify-between">
            <Button variant="outline" onClick={onBack}><ArrowLeft className="ml-2 h-4 w-4 rotate-180" /> رجوع</Button>
            <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-black font-bold px-10 rounded-xl shadow-[0_0_20px_rgba(204,255,0,0.3)]">
              {emails.length > 0 ? 'إرسال والإكمال' : 'تخطي'} <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
