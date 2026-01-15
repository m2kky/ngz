import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Favorite, AngleType } from '@/types/angles';
import { useToast } from '@/hooks/use-toast';

export const useFavorites = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const mapped: Favorite[] = (data || []).map(row => ({
        id: row.id,
        user_id: row.user_id,
        angle_type: row.angle_type as AngleType,
        angle_text: row.angle_text,
        product_name: row.product_name,
        target_audience: row.target_audience,
        source_generation_id: row.source_generation_id,
        created_at: row.created_at,
      }));
      
      setFavorites(mapped);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const addFavorite = async (
    angleType: AngleType,
    angleText: string,
    productName: string,
    targetAudience: string,
    sourceGenerationId?: string
  ) => {
    if (!user) return;

    // Check if already favorited
    const existing = favorites.find(
      f => f.angle_type === angleType && f.angle_text === angleText
    );
    if (existing) {
      toast({
        title: 'Already saved',
        description: 'This angle is already in your favorites',
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          angle_type: angleType,
          angle_text: angleText,
          product_name: productName,
          target_audience: targetAudience,
          source_generation_id: sourceGenerationId || null,
        });

      if (error) throw error;
      
      await fetchFavorites();
      toast({
        title: '⭐ Added to favorites',
        description: 'Angle saved to your collection',
      });
    } catch (error) {
      console.error('Error adding favorite:', error);
      toast({
        title: 'Error',
        description: 'Failed to save favorite',
        variant: 'destructive',
      });
    }
  };

  const removeFavorite = async (id: string) => {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setFavorites(prev => prev.filter(f => f.id !== id));
      toast({
        title: 'Removed',
        description: 'Angle removed from favorites',
      });
    } catch (error) {
      console.error('Error removing favorite:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove favorite',
        variant: 'destructive',
      });
    }
  };

  const isFavorited = (angleType: AngleType, angleText: string) => {
    return favorites.some(
      f => f.angle_type === angleType && f.angle_text === angleText
    );
  };

  return {
    favorites,
    loading,
    addFavorite,
    removeFavorite,
    isFavorited,
    refetch: fetchFavorites,
  };
};
