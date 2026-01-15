import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface GoogleIntegration {
  id: string;
  user_id: string;
  service: string;
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string | null;
  scopes: string[];
  is_active: boolean;
  last_sync_at: string | null;
  created_at: string;
  updated_at: string;
}

export type GoogleService = 'calendar' | 'gmail' | 'drive' | 'sheets' | 'docs' | 'slides' | 'forms' | 'meet' | 'ads';

const SERVICE_INFO: Record<GoogleService, { name: string; icon: string; description: string }> = {
  calendar: {
    name: 'Google Calendar',
    icon: '📅',
    description: 'مزامنة الأحداث والتذكيرات',
  },
  gmail: {
    name: 'Gmail',
    icon: '📧',
    description: 'إدارة البريد الإلكتروني',
  },
  drive: {
    name: 'Google Drive',
    icon: '📁',
    description: 'تخزين ومشاركة الملفات',
  },
  sheets: {
    name: 'Google Sheets',
    icon: '📊',
    description: 'جداول البيانات',
  },
  docs: {
    name: 'Google Docs',
    icon: '📝',
    description: 'المستندات النصية',
  },
  slides: {
    name: 'Google Slides',
    icon: '🎞️',
    description: 'العروض التقديمية',
  },
  forms: {
    name: 'Google Forms',
    icon: '📋',
    description: 'الاستبيانات والنماذج',
  },
  meet: {
    name: 'Google Meet',
    icon: '🎥',
    description: 'الاجتماعات المرئية',
  },
  ads: {
    name: 'Google Ads',
    icon: '📢',
    description: 'إدارة الحملات الإعلانية',
  },
};

export function useGoogleIntegrations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all integrations
  const { data: integrations = [], isLoading, refetch } = useQuery({
    queryKey: ['google-integrations', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('google_integrations')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      return data as GoogleIntegration[];
    },
    enabled: !!user?.id,
  });

  // Get OAuth URL for connecting services
  const connectServices = async (services: GoogleService[]) => {
    if (!user?.id) {
      toast.error('يرجى تسجيل الدخول أولاً');
      return;
    }

    try {
      const redirectUri = `${window.location.origin}/integrations/callback`;
      
      const { data, error } = await supabase.functions.invoke('google-oauth', {
        body: {
          action: 'getAuthUrl',
          services,
          redirectUri,
          userId: user.id,
        },
      });

      if (error) throw error;

      // Store state in sessionStorage for callback
      sessionStorage.setItem('google_oauth_state', JSON.stringify({
        services,
        userId: user.id,
        redirectUri,
      }));

      // Redirect to Google OAuth
      window.location.href = data.authUrl;
    } catch (error: any) {
      console.error('Error connecting services:', error);
      toast.error('فشل في الاتصال بـ Google');
    }
  };

  // Exchange code for tokens (called from callback page)
  const exchangeCode = async (code: string) => {
    const stateStr = sessionStorage.getItem('google_oauth_state');
    if (!stateStr) {
      throw new Error('OAuth state not found');
    }

    const state = JSON.parse(stateStr);
    
    const { data, error } = await supabase.functions.invoke('google-oauth', {
      body: {
        action: 'exchangeCode',
        code,
        services: state.services,
        redirectUri: state.redirectUri,
        userId: state.userId,
      },
    });

    if (error) throw error;

    // Clear state
    sessionStorage.removeItem('google_oauth_state');

    // Refetch integrations
    await refetch();

    return data;
  };

  // Disconnect a service
  const disconnectService = useMutation({
    mutationFn: async (service: GoogleService) => {
      if (!user?.id) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('google_integrations')
        .delete()
        .eq('user_id', user.id)
        .eq('service', service);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-integrations'] });
      toast.success('تم فصل الخدمة بنجاح');
    },
    onError: (error) => {
      console.error('Error disconnecting service:', error);
      toast.error('فشل في فصل الخدمة');
    },
  });

  // Check if a service is connected
  const isServiceConnected = (service: GoogleService): boolean => {
    return integrations.some(i => i.service === service && i.is_active);
  };

  // Get integration for a specific service
  const getIntegration = (service: GoogleService): GoogleIntegration | undefined => {
    return integrations.find(i => i.service === service);
  };

  // Get access token for a service (with auto-refresh)
  const getAccessToken = async (service: GoogleService): Promise<string | null> => {
    const integration = getIntegration(service);
    if (!integration) return null;

    // Check if token is expired
    if (integration.token_expires_at) {
      const expiresAt = new Date(integration.token_expires_at);
      const now = new Date();
      
      // Refresh if token expires in less than 5 minutes
      if (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
        try {
          const { data, error } = await supabase.functions.invoke('google-oauth', {
            body: {
              action: 'refreshToken',
              services: [service],
              userId: user?.id,
            },
          });

          if (error) throw error;
          await refetch();
          return data.accessToken;
        } catch (error) {
          console.error('Error refreshing token:', error);
          return null;
        }
      }
    }

    return integration.access_token;
  };

  return {
    integrations,
    isLoading,
    connectServices,
    exchangeCode,
    disconnectService: disconnectService.mutate,
    isServiceConnected,
    getIntegration,
    getAccessToken,
    serviceInfo: SERVICE_INFO,
    refetch,
  };
}
