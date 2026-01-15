import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Generation, Angles, ComparisonProduct } from '@/types/angles';
import { useToast } from '@/hooks/use-toast';
import { Json } from '@/integrations/supabase/types';

export const useGenerations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGenerations = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('generations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const mapped: Generation[] = (data || []).map(row => ({
        id: row.id,
        user_id: row.user_id,
        product_name: row.product_name,
        target_audience: row.target_audience,
        tone: row.tone,
        results: row.results as unknown as Angles,
        is_comparison: row.is_comparison || false,
        comparison_products: row.comparison_products as unknown as ComparisonProduct[] | null,
        created_at: row.created_at,
      }));
      
      setGenerations(mapped);
    } catch (error) {
      console.error('Error fetching generations:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchGenerations();
  }, [fetchGenerations]);

  const saveGeneration = async (
    productName: string,
    targetAudience: string,
    tone: string,
    results: Angles,
    isComparison = false,
    comparisonProducts: ComparisonProduct[] | null = null
  ): Promise<string | null> => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('generations')
        .insert({
          user_id: user.id,
          product_name: productName,
          target_audience: targetAudience,
          tone,
          results: results as unknown as Json,
          is_comparison: isComparison,
          comparison_products: comparisonProducts as unknown as Json,
        })
        .select('id')
        .single();

      if (error) throw error;
      
      await fetchGenerations();
      return data.id;
    } catch (error) {
      console.error('Error saving generation:', error);
      toast({
        title: 'Error',
        description: 'Failed to save generation',
        variant: 'destructive',
      });
      return null;
    }
  };

  const deleteGeneration = async (id: string) => {
    try {
      const { error } = await supabase
        .from('generations')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setGenerations(prev => prev.filter(g => g.id !== id));
      toast({
        title: 'Deleted',
        description: 'Generation removed from history',
      });
    } catch (error) {
      console.error('Error deleting generation:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete generation',
        variant: 'destructive',
      });
    }
  };

  return {
    generations,
    loading,
    saveGeneration,
    deleteGeneration,
    refetch: fetchGenerations,
  };
};
