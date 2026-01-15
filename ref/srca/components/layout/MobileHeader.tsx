import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const routeTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/tasks': 'My Tasks',
  '/inbox': 'Inbox',
  '/projects': 'Projects',
  '/content-studio': 'Content Studio',
  '/brand-kit': 'Brand Kit',
  '/strategy-hub': 'Strategy Hub',
  '/dojo': 'Dojo',
  '/ad-center': 'Ad Center',
  '/flash-reports': 'Flash Reports',
  '/ninja-flows': 'Ninja Flows',
  '/squad': 'Squad',
  '/calendar': 'Calendar',
  '/meetings': 'Meetings',
  '/intel': 'Intel',
  '/archives': 'Archives',
  '/settings': 'Settings',
};

interface MobileHeaderProps {
  showFilter?: boolean;
  onFilterClick?: () => void;
}

export function MobileHeader({ showFilter, onFilterClick }: MobileHeaderProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const currentTitle = routeTitles[location.pathname] || 'Dashboard';

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 lg:hidden"
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" />
      <div className="relative flex items-center justify-between h-14 px-4">
        {/* Left: Avatar */}
        <button onClick={() => navigate('/profile')}>
          <Avatar className="w-8 h-8">
            <AvatarImage src="/placeholder.svg" />
            <AvatarFallback className="bg-accent text-accent-foreground text-xs">AM</AvatarFallback>
          </Avatar>
        </button>

        {/* Center: Title */}
        <h1 className="text-lg font-bold text-foreground">{currentTitle}</h1>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
           {/* Filter removed as requested */}
        </div>
      </div>
    </motion.header>
  );
}
