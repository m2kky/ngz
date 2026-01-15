import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Star, ChevronDown, Globe, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NotificationsDropdown } from '@/components/NotificationsDropdown';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();
  const { user, signOut } = useAuth();

  // Real profile data
  const [profile, setProfile] = useState<{ current_level: number; total_xp: number } | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('current_level, total_xp')
        .eq('id', user.id)
        .single();
      if (data) setProfile(data);
    };
    fetchProfile();
  }, [user]);

  const userLevel = profile?.current_level || 1;
  const userXp = profile?.total_xp || 0;
  const xpToNext = userLevel * 100; // 100 XP per level
  const currentTitle = routeTitles[location.pathname] || 'Dashboard';
  const xpProgress = xpToNext > 0 ? ((userXp % xpToNext) / xpToNext) * 100 : 0;

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const getInitials = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return user?.email?.slice(0, 2).toUpperCase() || 'U';
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-border/50">
      {/* Left: Page Title & Breadcrumb */}
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-foreground">{currentTitle}</h1>
      </div>

      {/* Center: Search */}
      <button className="flex items-center gap-3 px-4 py-2 rounded-full bg-muted/50 border border-border/50 text-foreground-secondary hover:bg-muted transition-colors max-w-md flex-1 mx-8">
        <Search className="w-4 h-4" />
        <span className="text-sm">{t('nav.search')}</span>
        <span className="ml-auto text-xs bg-background px-2 py-1 rounded">⌘K</span>
      </button>

      {/* Right: XP Bar, Notifications, User Menu */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Language Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleLanguage}
          className="text-foreground-secondary hover:text-foreground"
        >
          <Globe className="w-5 h-5" />
        </Button>

        {/* XP Bar */}
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-xs font-medium text-foreground">Level {userLevel}</span>
            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full xp-bar rounded-full transition-all"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>
          <span className="text-xs text-foreground-secondary">{userXp}/{xpToNext} XP</span>
        </div>

        {/* Notifications */}
        <NotificationsDropdown />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 hover:bg-muted/50 rounded-lg p-1 transition-colors">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-accent text-accent-foreground text-xs">{getInitials()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground hidden md:inline">
                {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
              </span>
              <ChevronDown className="w-4 h-4 text-foreground-secondary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass">
            <div className="px-3 py-2">
              <p className="text-sm font-medium text-foreground">
                {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
              </p>
              <p className="text-xs text-foreground-secondary">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => navigate('/profile')}>
              <span>👤</span> {t('user.profile')}
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => navigate('/settings')}>
              <span>⚙️</span> {t('user.workspaceSettings')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" /> {t('auth.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
