import { ReactNode } from 'react';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileHeader } from './MobileHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { useSidebar } from '@/contexts/SidebarContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/ThemeProvider';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isCollapsed } = useSidebar();
  const isMobile = useIsMobile();
  const { bgMode, bgValue, bgOverlay } = useTheme();

  // Background Styles
  const backgroundStyle = bgMode === 'image'
    ? { backgroundImage: `url(${bgValue})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : bgMode === 'gradient'
      ? { background: bgValue }
      : {};

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="flex flex-col min-h-screen bg-background relative relative-isolation">
        {/* Background Layer (Mobile) */}
        {bgMode !== 'default' && (
          <div className="fixed inset-0 z-0 pointer-events-none">
            <div className="absolute inset-0 transition-all duration-500" style={backgroundStyle} />
            <div className="absolute inset-0 bg-background transition-all duration-500" style={{ opacity: bgOverlay }} />
          </div>
        )}

        {/* Mobile Header */}
        <MobileHeader showFilter />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 pb-24 relative z-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileBottomNav />
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className={cn("flex h-screen overflow-hidden animated-bg noise-overlay relative", isCollapsed ? "sidebar-collapsed" : "")}>
      {/* Background Layer (Desktop) */}
      {bgMode !== 'default' && (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 transition-all duration-500" style={backgroundStyle} />
          <div className="absolute inset-0 bg-background transition-all duration-500" style={{ opacity: bgOverlay }} />
        </div>
      )}

      {/* Workspace Switcher */}
      <WorkspaceSwitcher />

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10 glass-bg/50">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
