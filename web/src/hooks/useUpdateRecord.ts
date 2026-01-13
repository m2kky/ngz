import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { RecordType } from '@/types/record';

export function useUpdateRecord() {
  const [updating, setUpdating] = useState(false);

  const updateRecord = async (
    type: RecordType,
    id: string,
    updates: Record<string, any>
  ) => {
    setUpdating(true);
    try {
      const table = type === 'task' ? 'tasks' : type === 'project' ? 'projects' : 'clients';
      
      const { data, error } = await supabase
        .from(table as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating record:', error);
      throw error;
    } finally {
      setUpdating(false);
    }
  };

  return { updateRecord, updating };
}
