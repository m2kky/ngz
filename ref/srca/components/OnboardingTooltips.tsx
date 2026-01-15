import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TooltipStep {
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

const tooltipSteps: TooltipStep[] = [
  {
    target: 'product',
    title: '🛍️ Product / Service',
    content: 'اكتب اسم المنتج أو الخدمة بتاعتك. كل ما كنت محدد أكتر، النتايج هتكون أحسن!',
    position: 'bottom',
  },
  {
    target: 'targetMarket',
    title: '🌍 Target Market',
    content: 'حدد المنطقة الجغرافية المستهدفة. مثلاً: مصر، السعودية، أو الخليج.',
    position: 'bottom',
  },
  {
    target: 'audience',
    title: '👥 Target Audience',
    content: 'وصف سريع لجمهورك المستهدف. مين اللي عايز تبيعله؟',
    position: 'bottom',
  },
  {
    target: 'advanced-toggle',
    title: '📊 تفاصيل إضافية',
    content: 'دوس هنا لفتح خانات تانية تساعد الـ AI يفهم جمهورك أكتر: الديموغرافيكس، المشاكل، الأهداف.',
    position: 'bottom',
  },
  {
    target: 'tone',
    title: '🎨 Tone & Style',
    content: 'اختار نبرة الكلام: احترافي، ودي، عاجل... حسب طبيعة البراند بتاعك.',
    position: 'top',
  },
  {
    target: 'generate-button',
    title: '✨ Generate Magic',
    content: 'دوس هنا وهيطلعلك 6 angles مختلفة كل واحد منهم بيخاطب نفسية مختلفة!',
    position: 'top',
  },
];

interface OnboardingTooltipsProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const OnboardingTooltips = ({ isOpen, onClose, onComplete }: OnboardingTooltipsProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const calculatePosition = useCallback(() => {
    const step = tooltipSteps[currentStep];
    const element = document.getElementById(step.target);
    
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const tooltipWidth = isMobile ? window.innerWidth - 32 : 320; // w-80 = 320px
    const tooltipHeight = 180; // Approximate height
    const padding = 16;
    const arrowSize = 12;

    // For mobile: always position tooltip in center of screen, below or above element
    if (isMobile) {
      const elementCenterY = rect.top + rect.height / 2;
      const viewportHeight = window.innerHeight;
      
      // Decide if tooltip goes above or below
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      let top: number;
      
      if (spaceBelow >= tooltipHeight + padding) {
        // Position below
        top = rect.bottom + window.scrollY + arrowSize;
      } else if (spaceAbove >= tooltipHeight + padding) {
        // Position above
        top = rect.top + window.scrollY - tooltipHeight - arrowSize;
      } else {
        // Position in center of viewport
        top = window.scrollY + (viewportHeight - tooltipHeight) / 2;
      }

      setTooltipStyle({
        position: 'absolute',
        top: `${top}px`,
        left: '50%',
        transform: 'translateX(-50%)',
        width: `calc(100vw - ${padding * 2}px)`,
        maxWidth: '320px',
      });
    } else {
      // Desktop positioning
      let top = 0;
      let left = 0;
      let transform = '';

      const scrollTop = window.scrollY;
      const scrollLeft = window.scrollX;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      switch (step.position) {
        case 'bottom':
          top = rect.bottom + scrollTop + arrowSize;
          left = rect.left + scrollLeft + rect.width / 2;
          transform = 'translateX(-50%)';
          break;
        case 'top':
          top = rect.top + scrollTop - tooltipHeight - arrowSize;
          left = rect.left + scrollLeft + rect.width / 2;
          transform = 'translateX(-50%)';
          break;
        case 'left':
          top = rect.top + scrollTop + rect.height / 2;
          left = rect.left + scrollLeft - tooltipWidth - arrowSize;
          transform = 'translateY(-50%)';
          break;
        case 'right':
          top = rect.top + scrollTop + rect.height / 2;
          left = rect.right + scrollLeft + arrowSize;
          transform = 'translateY(-50%)';
          break;
      }

      // Boundary checks for desktop
      // Prevent going off left edge
      if (left - tooltipWidth / 2 < padding) {
        left = padding + tooltipWidth / 2;
      }
      // Prevent going off right edge
      if (left + tooltipWidth / 2 > viewportWidth - padding) {
        left = viewportWidth - padding - tooltipWidth / 2;
      }

      setTooltipStyle({
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        transform,
        width: '320px',
      });
    }
  }, [currentStep, isMobile]);

  useEffect(() => {
    if (!isOpen) return;

    const step = tooltipSteps[currentStep];
    const element = document.getElementById(step.target);

    if (element) {
      // Scroll element into view first
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Wait for scroll to complete, then calculate position
      const timer = setTimeout(() => {
        calculatePosition();
      }, 300);

      // Add highlight
      element.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');

      return () => {
        clearTimeout(timer);
      };
    }
  }, [isOpen, currentStep, calculatePosition]);

  // Handle resize
  useEffect(() => {
    if (!isOpen) return;

    const handleResize = () => {
      calculatePosition();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isOpen, calculatePosition]);

  // Cleanup highlights on unmount or close
  useEffect(() => {
    if (!isOpen) {
      tooltipSteps.forEach((step) => {
        const el = document.getElementById(step.target);
        if (el) {
          el.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');
        }
      });
    }
  }, [isOpen]);

  const handleNext = () => {
    // Remove highlight from current
    const currentEl = document.getElementById(tooltipSteps[currentStep].target);
    if (currentEl) {
      currentEl.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');
    }

    if (currentStep < tooltipSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      // Remove highlight from current
      const currentEl = document.getElementById(tooltipSteps[currentStep].target);
      if (currentEl) {
        currentEl.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');
      }
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    // Remove all highlights
    tooltipSteps.forEach((step) => {
      const el = document.getElementById(step.target);
      if (el) {
        el.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');
      }
    });
    setCurrentStep(0);
    onComplete();
  };

  const handleClose = () => {
    // Remove all highlights
    tooltipSteps.forEach((step) => {
      const el = document.getElementById(step.target);
      if (el) {
        el.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-background', 'z-50', 'relative');
      }
    });
    setCurrentStep(0);
    onClose();
  };

  if (!isOpen) return null;

  const step = tooltipSteps[currentStep];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40" 
        onClick={handleClose} 
      />

      {/* Tooltip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed z-50"
          style={tooltipStyle}
        >
          <div className="bg-card rounded-xl p-4 shadow-xl border border-border">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
                <h4 className="font-semibold text-foreground text-sm sm:text-base">{step.title}</h4>
              </div>
              <button
                onClick={handleClose}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
              {step.content}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2">
              {/* Progress dots */}
              <div className="flex items-center gap-1">
                {tooltipSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      index === currentStep 
                        ? 'bg-primary' 
                        : index < currentStep 
                        ? 'bg-primary/50' 
                        : 'bg-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              
              <div className="flex gap-2">
                {currentStep > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handlePrev}
                    className="h-8 px-2 sm:px-3"
                  >
                    <ChevronLeft className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">السابق</span>
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={handleNext}
                  className="h-8 px-3 sm:px-4 bg-primary hover:bg-primary/90"
                >
                  {currentStep === tooltipSteps.length - 1 ? 'خلاص!' : 'التالي'}
                  {currentStep < tooltipSteps.length - 1 && (
                    <ChevronRight className="h-4 w-4 sm:ml-1" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};
