import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import * as React from "react";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { NinjaAgent } from "@/components/ai/NinjaAgent";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { supabase } from "@/integrations/supabase/client";
import "@/i18n";

// Pages
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Projects from "./pages/Projects";
import Inbox from "./pages/Inbox";
import Dojo from "./pages/Dojo";
import BrandKit from "./pages/BrandKit";
import StrategyHub from "./pages/StrategyHub";
import AdCenter from "./pages/AdCenter";
import AdReports from "./pages/AdReports";
import Squad from "./pages/Squad";
import Calendar from "./pages/Calendar";
import Meetings from "./pages/Meetings";
import Intel from "./pages/Intel";
import Archives from "./pages/Archives";
import ContentStudio from "./pages/ContentStudio";
import FlashReports from "./pages/FlashReports";
import NinjaFlows from "./pages/NinjaFlows";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import NativeDemo from "./pages/NativeDemo";
import NotFound from "./pages/NotFound";
import Integrations from "./pages/Integrations";
import IntegrationsCallback from "./pages/IntegrationsCallback";
import Settings from "./pages/Settings";
import Goals from "./pages/Goals";
import ClientPortal from "./pages/ClientPortal";
import DesktopFlowBuilder from "@/components/flows/DesktopFlowBuilder";
import FlowEditorPage from "./pages/FlowEditorPage";

const queryClient = new QueryClient();

const testFlowData = {
  name: 'Test Flow',
  nodes: [
    { id: '1', type: 'ninjaNode', position: { x: 250, y: 50 }, data: { label: 'Start', icon: 'Zap', status: 'idle' } },
    { id: '2', type: 'ninjaNode', position: { x: 250, y: 350 }, data: { label: 'End', icon: 'CheckCircle2', status: 'idle' } }
  ],
  edges: [
    { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true }
  ]
};

// Protected Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [profile, setProfile] = React.useState<any>(null);
  const [profileLoading, setProfileLoading] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  
  // Fetch user profile to check onboarding status
  React.useEffect(() => {
    async function fetchProfile() {
      if (!user) {
        setProfileLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching profile:', error);
          // Still show onboarding on error
          setShowOnboarding(true);
        } else if (!data) {
          // Profile doesn't exist - new user, show onboarding
          console.log('Profile not found for user, showing onboarding');
          setShowOnboarding(true);
        } else {
          // Profile exists - check is_onboarded
          setProfile(data);
          setShowOnboarding(!data.is_onboarded);
        }
      } catch (error) {
        console.error('Error in fetchProfile:', error);
        // On any error, show onboarding to be safe
        setShowOnboarding(true);
      } finally {
        setProfileLoading(false);
      }
    }
    
    fetchProfile();
  }, [user]);
  
  if (loading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return (
    <>
      {showOnboarding && (
        <OnboardingWizard onComplete={() => setShowOnboarding(false)} />
      )}
      {children}
    </>
  );
}

function AppRoutes() {
  return (
    <>
      <NinjaAgent />
      <Routes>
          {/* Test Route */}
          <Route path="/test-flow" element={<DesktopFlowBuilder initialFlow={testFlowData} onBack={() => {}} />} />

          {/* Public Client Portal - No auth required */}
          <Route path="/shared" element={<ClientPortal />} />

          <Route path="/flows/:id" element={
            <ProtectedRoute>
              <FlowEditorPage />
            </ProtectedRoute>
          } />

          {/* Auth */}
          <Route path="/auth" element={<PageTransition><Auth /></PageTransition>} />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Dashboard /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Dashboard /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/tasks" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Tasks /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/inbox" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Inbox /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/projects" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Projects /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/content-studio" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ContentStudio /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/brand-kit" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><BrandKit /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/strategy-hub" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><StrategyHub /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/dojo" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Dojo /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/ad-center" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><AdCenter /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/ad-reports" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><AdReports /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/flash-reports" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><FlashReports /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/ninja-flows" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><NinjaFlows /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/squad" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Squad /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/calendar" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Calendar /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/meetings" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Meetings /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/intel" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Intel /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/archives" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Archives /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/goals" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Goals /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/integrations" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><Integrations /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/integrations/callback" element={
          <ProtectedRoute>
            <IntegrationsCallback />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <PageTransition><Profile /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/native-demo" element={
          <ProtectedRoute>
            <PageTransition><NativeDemo /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <PageTransition><Settings /></PageTransition>
          </ProtectedRoute>
        } />
        
          {/* 404 */}
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="ninja-theme">
      <AuthProvider>
        <WorkspaceProvider>
          <LanguageProvider>
            <SidebarProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </TooltipProvider>
            </SidebarProvider>
          </LanguageProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
