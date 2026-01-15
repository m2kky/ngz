import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const LOADING_STEPS = [
  { text: 'Analyzing audience...', emoji: '🔍' },
  { text: 'Extracting psychology...', emoji: '🧠' },
  { text: 'Crafting narratives...', emoji: '✍️' },
  { text: 'Generating hooks...', emoji: '✨' },
];

export const LoadingAnimation = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16">
      {/* Simple spinner */}
      <div className="mb-6">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>

      {/* Loading text */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-2 text-base font-medium text-foreground"
        >
          <span className="text-lg">{LOADING_STEPS[step].emoji}</span>
          <span>{LOADING_STEPS[step].text}</span>
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex gap-1.5 mt-5">
        {LOADING_STEPS.map((_, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              i === step 
                ? 'bg-foreground scale-125' 
                : 'bg-border'
            }`}
          />
        ))}
      </div>
    </div>
  );
};