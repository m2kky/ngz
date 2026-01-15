import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export type Platform = 'meta' | 'google' | 'snapchat' | 'tiktok';

export interface AdPlatform {
  id: string;
  user_id: string;
  platform: Platform;
  name: string;
  access_token: string;
  refresh_token?: string;
  token_expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdAccount {
  id: string;
  user_id: string;
  platform_id: string;
  account_id: string;
  account_name: string;
  currency: string;
  timezone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  platform?: AdPlatform;
}

export interface AdMetric {
  id: string;
  user_id: string;
  account_id: string;
  date: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  created_at: string;
}

export function useAdPlatforms() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: platforms = [], isLoading: platformsLoading } = useQuery({
    queryKey: ['ad-platforms', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('ad_platforms')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as AdPlatform[];
    },
    enabled: !!user?.id,
  });

  const { data: accounts = [], isLoading: accountsLoading } = useQuery({
    queryKey: ['ad-accounts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('ad_accounts')
        .select('*, platform:ad_platforms(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as AdAccount[];
    },
    enabled: !!user?.id,
  });

  const { data: metrics = [], isLoading: metricsLoading } = useQuery({
    queryKey: ['ad-metrics', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('ad_metrics')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });
      if (error) throw error;
      return data as AdMetric[];
    },
    enabled: !!user?.id,
  });

  const addPlatform = useMutation({
    mutationFn: async (input: {
      platform: Platform;
      name: string;
      access_token: string;
      refresh_token?: string;
    }) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase
        .from('ad_platforms')
        .insert({
          user_id: user.id,
          platform: input.platform,
          name: input.name,
          access_token: input.access_token,
          refresh_token: input.refresh_token,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ad-platforms'] });
      toast.success('تم إضافة المنصة بنجاح');
    },
    onError: (error: Error) => {
      toast.error('فشل في إضافة المنصة: ' + error.message);
    },
  });

  const deletePlatform = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('ad_platforms')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ad-platforms'] });
      queryClient.invalidateQueries({ queryKey: ['ad-accounts'] });
      toast.success('تم حذف المنصة');
    },
    onError: (error: Error) => {
      toast.error('فشل في حذف المنصة: ' + error.message);
    },
  });

  const addAccount = useMutation({
    mutationFn: async (input: {
      platform_id: string;
      account_id: string;
      account_name: string;
      currency?: string;
      timezone?: string;
    }) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase
        .from('ad_accounts')
        .insert({
          user_id: user.id,
          platform_id: input.platform_id,
          account_id: input.account_id,
          account_name: input.account_name,
          currency: input.currency || 'USD',
          timezone: input.timezone || 'UTC',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ad-accounts'] });
      toast.success('تم إضافة حساب الإعلانات بنجاح');
    },
    onError: (error: Error) => {
      toast.error('فشل في إضافة الحساب: ' + error.message);
    },
  });

  const deleteAccount = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('ad_accounts')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ad-accounts'] });
      toast.success('تم حذف الحساب');
    },
    onError: (error: Error) => {
      toast.error('فشل في حذف الحساب: ' + error.message);
    },
  });

  // Sync all platforms mutation
  const syncAll = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('sync-all-ads');
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ad-platforms'] });
      queryClient.invalidateQueries({ queryKey: ['ad-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['ad-metrics'] });
      toast.success('تم مزامنة البيانات بنجاح');
    },
    onError: (error: Error) => {
      toast.error('فشل في المزامنة: ' + error.message);
    },
  });

  // Refetch all data
  const refetchAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['ad-platforms', user?.id] }),
      queryClient.invalidateQueries({ queryKey: ['ad-accounts', user?.id] }),
      queryClient.invalidateQueries({ queryKey: ['ad-metrics', user?.id] }),
    ]);
  };

  // Calculate aggregated stats
  const totalSpend = metrics.reduce((sum, m) => sum + Number(m.spend), 0);
  const totalImpressions = metrics.reduce((sum, m) => sum + m.impressions, 0);
  const totalClicks = metrics.reduce((sum, m) => sum + m.clicks, 0);
  const totalConversions = metrics.reduce((sum, m) => sum + m.conversions, 0);
  const totalRevenue = metrics.reduce((sum, m) => sum + Number(m.revenue), 0);
  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
  const avgRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;

  return {
    platforms,
    accounts,
    metrics,
    isLoading: platformsLoading || accountsLoading || metricsLoading,
    addPlatform,
    deletePlatform,
    addAccount,
    deleteAccount,
    syncAll,
    refetchAll,
    stats: {
      totalSpend,
      totalImpressions,
      totalClicks,
      totalConversions,
      totalRevenue,
      avgCtr,
      avgRoas,
    },
  };
}
