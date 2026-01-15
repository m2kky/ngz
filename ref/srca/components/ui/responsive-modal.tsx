import * as React from 'react';
import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNativeFeatures } from '@/hooks/useNativeFeatures';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ResponsiveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * ResponsiveModal - Uses Dialog on desktop and animated Sheet (bottom) on mobile
 * Provides consistent z-index, focus management, and swipe-to-close on mobile
 */
export function ResponsiveModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: ResponsiveModalProps) {
  const isMobile = useIsMobile();
  const [dragY, setDragY] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const lastHapticThreshold = useRef(0);
  const { hapticImpact, hapticSelection } = useNativeFeatures();

  // Trigger haptic feedback at certain drag thresholds
  const triggerDragHaptic = useCallback((offsetY: number) => {
    const threshold = Math.floor(offsetY / 50) * 50; // Every 50px
    if (threshold > lastHapticThreshold.current && threshold > 0) {
      lastHapticThreshold.current = threshold;
      if (threshold >= 100) {
        // Stronger feedback when close to dismiss threshold
        hapticImpact('medium');
      } else {
        hapticSelection();
      }
    }
  }, [hapticImpact, hapticSelection]);

  const handleDragEnd = useCallback((event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Close if dragged down more than 100px or with high velocity
    if (info.offset.y > 100 || info.velocity.y > 500) {
      hapticImpact('heavy');
      onOpenChange(false);
    }
    setDragY(0);
    lastHapticThreshold.current = 0;
  }, [hapticImpact, onOpenChange]);

  if (isMobile) {
    return (
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onOpenChange(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />

            {/* Bottom Sheet */}
            <motion.div
              ref={contentRef}
              initial={{ y: '100%' }}
              animate={{ y: dragY > 0 ? dragY : 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDrag={(_, info) => {
                if (info.offset.y > 0) {
                  setDragY(info.offset.y);
                  triggerDragHaptic(info.offset.y);
                }
              }}
              onDragEnd={handleDragEnd}
              className={cn(
                'fixed inset-x-0 bottom-0 z-[101] max-h-[90vh] rounded-t-3xl bg-card border-t border-border/50 flex flex-col shadow-2xl',
                className
              )}
            >
              {/* Drag Handle */}
              <div className="flex justify-center py-3 cursor-grab active:cursor-grabbing touch-none">
                <div className="w-10 h-1.5 bg-muted-foreground/40 rounded-full" />
              </div>

              {(title || description) && (
                <div className="px-4 pb-4 border-b border-border/50">
                  {title && <h2 className="text-lg font-semibold text-foreground">{title}</h2>}
                  {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
                </div>
              )}

              <div className="flex-1 overflow-y-auto overscroll-contain">
                {children}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'sm:max-w-[500px] max-h-[85vh] flex flex-col p-0 gap-0',
          className
        )}
      >
        {(title || description) && (
          <DialogHeader className="p-4 pb-4 border-b border-border/50">
            {title && <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>}
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
        )}

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ResponsiveModalBodyProps {
  children: React.ReactNode;
  className?: string;
}

export function ResponsiveModalBody({ children, className }: ResponsiveModalBodyProps) {
  return (
    <div className={cn('p-4 space-y-4', className)}>
      {children}
    </div>
  );
}

interface ResponsiveModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function ResponsiveModalFooter({ children, className }: ResponsiveModalFooterProps) {
  return (
    <div className={cn('flex gap-3 p-4 border-t border-border/50 mt-auto', className)}>
      {children}
    </div>
  );
}
