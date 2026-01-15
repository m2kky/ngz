import { Link, useLocation } from 'react-router-dom';
import { Sparkles, History, Star, GitCompare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  const { signOut, user } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Generate', icon: Sparkles },
    { to: '/compare', label: 'Compare', icon: GitCompare },
    { to: '/history', label: 'History', icon: History },
    { to: '/favorites', label: 'Favorites', icon: Star },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-xl">🚀</span>
            <span className="text-base font-semibold text-foreground hidden sm:inline">Angle Multiplier</span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      'gap-1.5 h-9 px-3 text-sm font-medium transition-colors rounded-md',
                      isActive
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* User & Logout */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden md:inline truncate max-w-[140px]">
              {user?.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="gap-1.5 h-9 text-muted-foreground hover:text-foreground hover:bg-muted/50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};