import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, Rocket } from 'lucide-react';
import Confetti from 'react-confetti';
import { useState, useEffect } from 'react';

interface Step6Props {
  data: any;
  onComplete: () => void;
  loading: boolean;
}

export function Step6_Completion({ data, onComplete, loading }: Step6Props) {
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const achievements = [
    { label: 'مساحة عمل' },
    { label: 'مشروع واحد' },
    { label: 'مهمة واحدة' },
    { label: '+50 XP' },
  ];

  return (
    <>
      {showConfetti && <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={200} />}

      {/* Mobile */}
      <div className="lg:hidden text-center space-y-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-7xl">🎉</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }} className="w-24 h-24 mx-auto rounded-full bg-primary flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-black">+50</div>
            <div className="text-xs text-black/80">XP</div>
          </div>
        </motion.div>
        <div>
          <h1 className="text-2xl font-bold">تم الإعداد! 🚀</h1>
          <p className="text-sm text-muted-foreground">مرحباً في {data.workspaceName || 'مساحتك'}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {achievements.map((a, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.1 }} className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 text-xs">
              <Check className="w-3 h-3 text-primary" /> {a.label}
            </motion.div>
          ))}
        </div>
        <Button onClick={onComplete} disabled={loading} className="w-full h-12">
          {loading ? 'جاري...' : 'الذهاب للوحة التحكم'}
        </Button>
      </div>

      {/* Desktop */}
      <div className="hidden lg:block text-center">
        <div className="max-w-2xl mx-auto space-y-10">
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }} className="text-9xl">🎉</motion.div>
          
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }} className="relative w-40 h-40 mx-auto">
            <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full animate-pulse" />
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center shadow-2xl">
              <div className="text-center">
                <div className="text-5xl font-bold text-black">+50</div>
                <div className="text-sm font-semibold text-black/80">XP</div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <h1 className="text-6xl font-black mb-4">تم الإعداد بنجاح! 🚀</h1>
            <p className="text-2xl text-muted-foreground">مرحباً بك في <span className="text-primary font-semibold">{data.workspaceName || 'مساحة العمل'}</span></p>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="max-w-sm mx-auto space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Level 1 → Level 2</span>
              <span className="text-primary font-semibold">50/100 XP</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: '50%' }} transition={{ delay: 0.9, duration: 1 }} className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full" />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="flex justify-center gap-4">
            {achievements.map((a, i) => (
              <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 font-medium">
                <Check className="w-4 h-4 text-primary" /> {a.label}
              </div>
            ))}
          </motion.div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-background/90 backdrop-blur border-t z-10 flex justify-center">
          <Button onClick={onComplete} disabled={loading} className="bg-primary hover:bg-primary/90 text-black text-xl font-bold py-4 px-16 rounded-xl shadow-[0_0_30px_rgba(204,255,0,0.4)] h-auto">
            {loading ? 'جاري التحميل...' : (
              <span className="flex items-center gap-3">الذهاب للوحة التحكم <Rocket className="w-6 h-6" /></span>
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
