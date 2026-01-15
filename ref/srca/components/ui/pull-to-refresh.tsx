import { useState, useRef, ReactNode } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNativeFeatures } from '@/hooks/useNativeFeatures';

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh: () => Promise<void>;
  className?: string;
}

export function PullToRefresh({ children, onRefresh, className = '' }: PullToRefreshProps) {
  const isMobile = useIsMobile();
  const { hapticImpact } = useNativeFeatures();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  
  const pullProgress = useTransform(y, [0, 80], [0, 1]);
  const rotation = useTransform(y, [0, 80], [0, 180]);
  const opacity = useTransform(y, [0, 40, 80], [0, 0.5, 1]);
  
  const threshold = 80;
  const lastHapticY = useRef(0);

  const handleDragStart = () => {
    if (containerRef.current?.scrollTop === 0) {
      setIsPulling(true);
    }
  };

  const handleDrag = (_: any, info: PanInfo) => {
    if (!isPulling || isRefreshing) return;
    
    // Only allow pull when at top of scroll
    if (containerRef.current && containerRef.current.scrollTop > 0) {
      y.set(0);
      return;
    }

    const currentY = Math.max(0, Math.min(info.offset.y, 120));
    y.set(currentY);
    
    // Haptic feedback every 20px
    if (currentY - lastHapticY.current >= 20) {
      hapticImpact('light');
      lastHapticY.current = currentY;
    }
    
    // Strong haptic at threshold
    if (currentY >= threshold && lastHapticY.current < threshold) {
      hapticImpact('medium');
    }
  };

  const handleDragEnd = async () => {
    const currentY = y.get();
    
    if (currentY >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      hapticImpact('heavy');
      
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
    
    y.set(0);
    setIsPulling(false);
    lastHapticY.current = 0;
  };

  const indicatorY = useTransform(y, [0, 80], [-40, 20]);

  // Only enable on mobile
  if (!isMobile) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`relative ${className}`}>
      {/* Pull indicator */}
      <motion.div 
        className="absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center"
        style={{ 
          y: indicatorY,
          opacity 
        }}
      >
        <motion.div 
          className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"
          style={{ rotate: rotation }}
        >
          <RefreshCw 
            className={`w-5 h-5 text-primary ${isRefreshing ? 'animate-spin' : ''}`} 
          />
        </motion.div>
      </motion.div>

      <motion.div
        ref={containerRef}
        drag={isPulling || containerRef.current?.scrollTop === 0 ? "y" : false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.5}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        onTouchStart={() => {
          if (containerRef.current?.scrollTop === 0) {
            setIsPulling(true);
          }
        }}
        style={{ y: isRefreshing ? 40 : y }}
        className="touch-pan-y"
      >
        {children}
      </motion.div>
    </div>
  );
}
