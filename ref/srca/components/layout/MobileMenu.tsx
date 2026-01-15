import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  CheckCircle2,
  FolderKanban,
  PenTool,
  Palette,
  Target,
  Trophy,
  BarChart3,
  Sparkles,
  Zap,
  Users,
  Calendar,
  Video,
  Search,
  Archive,
  Settings,
  LogOut,
  Globe,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    label: 'nav.focus',
    items: [
      { icon: LayoutGrid, label: 'nav.dashboard', path: '/' },
      { icon: CheckCircle2, label: 'nav.myTasks', path: '/tasks' },
      { icon: FolderKanban, label: 'nav.projects', path: '/projects' },
    ],
  },
  {
    label: 'nav.tools',
    items: [
      { icon: PenTool, label: 'nav.contentStudio', path: '/content-studio' },
      { icon: Palette, label: 'nav.brandKit', path: '/brand-kit' },
      { icon: Target, label: 'nav.strategyHub', path: '/strategy-hub' },
      { icon: Trophy, label: 'nav.dojo', path: '/dojo' },
    ],
  },
  {
    label: 'nav.management',
    items: [
      { icon: BarChart3, label: 'nav.adCenter', path: '/ad-center' },
      { icon: Sparkles, label: 'nav.flashReports', path: '/flash-reports' },
      { icon: Zap, label: 'nav.ninjaFlows', path: '/ninja-flows' },
      { icon: Users, label: 'nav.squad', path: '/squad' },
    ],
  },
  {
    label: 'nav.more',
    items: [
      { icon: Calendar, label: 'nav.calendar', path: '/calendar' },
      { icon: Video, label: 'nav.meetings', path: '/meetings' },
      { icon: Search, label: 'nav.intel', path: '/intel' },
      { icon: Archive, label: 'nav.archives', path: '/archives' },
    ],
  },
];

interface MobileMenuProps {
  onClose: () => void;
}

export function MobileMenu({ onClose }: MobileMenuProps) {
  const { t } = useTranslation();
  const { toggleLanguage, language } = useLanguage();

  return (
    <div className="flex flex-col h-full">
      {/* Handle bar */}
      <div className="flex justify-center py-3">
        <div className="w-12 h-1.5 bg-muted rounded-full" />
      </div>

      {/* User Profile */}
      <NavLink
        to="/profile"
        onClick={onClose}
        className="flex items-center gap-4 px-6 py-4 border-b border-border/50 hover:bg-muted/30 transition-colors"
      >
        <Avatar className="w-14 h-14">
          <AvatarImage src="/placeholder.svg" />
          <AvatarFallback className="bg-accent text-accent-foreground text-lg">AM</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground">Ahmed Mohamed</h3>
          <p className="text-sm text-foreground-secondary">Level 7 Ninja • 850 XP</p>
        </div>
        <ChevronRight className="w-5 h-5 text-foreground-muted" />
      </NavLink>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 no-scrollbar">
        {navSections.map((section, sectionIndex) => (
          <motion.div
            key={section.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIndex * 0.05 }}
          >
            <h3 className="px-2 mb-2 text-xs font-medium text-foreground-muted uppercase tracking-wider">
              {t(section.label)}
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        "flex flex-col items-center gap-2 p-3 rounded-xl transition-all",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-foreground-secondary hover:bg-muted"
                      )
                    }
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-[10px] font-medium text-center line-clamp-1">
                      {t(item.label)}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="border-t border-border/50 px-4 py-4 space-y-2">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={toggleLanguage}
          >
            <Globe className="w-4 h-4" />
            {language === 'en' ? 'العربية' : 'English'}
          </Button>
          <NavLink to="/settings" onClick={onClose} className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <Settings className="w-4 h-4" />
              {t('nav.settings')}
            </Button>
          </NavLink>
        </div>
        <Button variant="ghost" className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10">
          <LogOut className="w-4 h-4" />
          {t('auth.logout')}
        </Button>
      </div>
    </div>
  );
}
