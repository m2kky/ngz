import { useTranslation } from 'react-i18next';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, 
  CheckCircle2, 
  Bell, 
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
  Search as SearchIcon,
  Archive,
  Settings,
  UserPlus,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Link2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/contexts/SidebarContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  badge?: number;
}

interface NavSection {
  label: string;
  items: NavItem[];
  adminOnly?: boolean;
}

const navSections: NavSection[] = [
  {
    label: 'nav.focus',
    items: [
      { icon: LayoutGrid, label: 'nav.dashboard', path: '/' },
      { icon: CheckCircle2, label: 'nav.myTasks', path: '/tasks' },
      { icon: Bell, label: 'nav.inbox', path: '/inbox', badge: 3 },
    ],
  },
  {
    label: 'nav.work',
    items: [
      { icon: FolderKanban, label: 'nav.projects', path: '/projects' },
      { icon: PenTool, label: 'nav.contentStudio', path: '/content-studio' },
    ],
  },
  {
    label: 'nav.assets',
    items: [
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
    adminOnly: true,
  },
];

const additionalLinks: NavItem[] = [
  { icon: Calendar, label: 'nav.calendar', path: '/calendar' },
  { icon: Video, label: 'nav.meetings', path: '/meetings' },
  { icon: Target, label: 'nav.goals', path: '/goals' },
  { icon: SearchIcon, label: 'nav.intel', path: '/intel' },
  { icon: Link2, label: 'nav.integrations', path: '/integrations' },
  { icon: Archive, label: 'nav.archives', path: '/archives' },
];

export function Sidebar() {
  const { t } = useTranslation();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();

  const NavItemComponent = ({ item, collapsed }: { item: NavItem; collapsed: boolean }) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;

    const content = (
      <NavLink
        to={item.path}
        className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group"
      >
        {/* Active bubble background */}
        {isActive && (
          <motion.div
            layoutId="sidebarActiveBubble"
            className="absolute inset-0 rounded-xl bg-primary nav-bubble-glow"
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
        
        <Icon className={cn(
          "w-5 h-5 shrink-0 relative z-10 transition-colors",
          isActive ? "text-primary-foreground" : "text-foreground-secondary group-hover:text-foreground"
        )} />
        
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className={cn(
                "text-sm font-medium whitespace-nowrap overflow-hidden relative z-10 transition-colors",
                isActive ? "text-primary-foreground" : "text-foreground-secondary group-hover:text-foreground"
              )}
            >
              {t(item.label)}
            </motion.span>
          )}
        </AnimatePresence>
        
        {item.badge && !collapsed && (
          <span className={cn(
            "ml-auto px-2 py-0.5 text-xs font-medium rounded-full relative z-10",
            isActive 
              ? "bg-primary-foreground/20 text-primary-foreground" 
              : "bg-destructive text-destructive-foreground"
          )}>
            {item.badge}
          </span>
        )}
        {item.badge && collapsed && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full z-20" />
        )}
      </NavLink>
    );

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="glass">
            <span>{t(item.label)}</span>
            {item.badge && (
              <span className="ml-2 px-1.5 py-0.5 text-xs bg-destructive text-destructive-foreground rounded-full">
                {item.badge}
              </span>
            )}
          </TooltipContent>
        </Tooltip>
      );
    }

    return content;
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 280 }}
      transition={{ duration: 0.2 }}
      className="relative flex flex-col h-screen glass border-r border-border/50"
      style={{ borderRadius: '0 24px 24px 0', margin: '16px 0' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">AA</span>
              </div>
              <span className="font-semibold text-foreground truncate">Agency Alpha</span>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="w-8 h-8 text-foreground-secondary hover:text-foreground"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Search */}
      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-3 py-2"
        >
          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-muted/50 border border-border/50 text-foreground-secondary text-sm">
            <SearchIcon className="w-4 h-4" />
            <span>{t('nav.search')}</span>
            <span className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">⌘K</span>
          </div>
        </motion.div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4 no-scrollbar">
        {navSections.map((section) => (
          <div key={section.label}>
            <AnimatePresence>
              {!isCollapsed && (
                <motion.h3
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-1 text-[10px] font-medium text-foreground-muted uppercase tracking-wider"
                >
                  {t(section.label)}
                </motion.h3>
              )}
            </AnimatePresence>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavItemComponent key={item.path} item={item} collapsed={isCollapsed} />
              ))}
            </div>
          </div>
        ))}

        {/* Additional Links */}
        <div className="pt-2 border-t border-border/50">
          {additionalLinks.map((item) => (
            <NavItemComponent key={item.path} item={item} collapsed={isCollapsed} />
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-border/50 p-3 space-y-2">
        {/* Invite Button */}
        <AnimatePresence>
          {!isCollapsed ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Button className="w-full gap-2" variant="outline">
                <UserPlus className="w-4 h-4" />
                {t('nav.inviteNinja')}
              </Button>
            </motion.div>
          ) : (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="w-full">
                  <UserPlus className="w-5 h-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="glass">
                {t('nav.inviteNinja')}
              </TooltipContent>
            </Tooltip>
          )}
        </AnimatePresence>

        {/* User Profile */}
        <div className={cn(
          "flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors",
          isCollapsed && "justify-center"
        )}>
          <Avatar className="w-8 h-8">
            <AvatarImage src="/placeholder.svg" />
            <AvatarFallback className="bg-accent text-accent-foreground text-xs">AM</AvatarFallback>
          </Avatar>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-foreground truncate">Ahmed M.</p>
                <p className="text-xs text-foreground-muted">{t('user.level')} 7</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Settings & Logout */}
        <div className={cn("flex gap-2", isCollapsed && "flex-col")}>
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="flex-1 text-foreground-secondary"
                onClick={() => navigate('/settings')}
              >
                <Settings className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side={isCollapsed ? "right" : "top"} className="glass">
              {t('nav.settings')}
            </TooltipContent>
          </Tooltip>
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="flex-1 text-destructive">
                <LogOut className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side={isCollapsed ? "right" : "top"} className="glass">
              {t('nav.logout')}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </motion.aside>
  );
}
