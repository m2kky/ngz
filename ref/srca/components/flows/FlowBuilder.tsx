import { useState, useEffect } from 'react';
import DesktopFlowBuilder from '@/components/flows/DesktopFlowBuilder';
import MobileFlowBuilder from '@/components/flows/MobileFlowBuilder';

interface FlowBuilderProps {
  initialFlow?: any;
  flowId?: string;
  onBack: () => void;
}

export default function FlowBuilder({ initialFlow, flowId, onBack }: FlowBuilderProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile ? (
    <MobileFlowBuilder initialFlow={initialFlow} onBack={onBack} />
  ) : (
    <DesktopFlowBuilder initialFlow={initialFlow} flowId={flowId} onBack={onBack} />
  );
}
