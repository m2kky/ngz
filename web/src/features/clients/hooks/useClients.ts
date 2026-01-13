import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useWorkspace } from '@/hooks/useWorkspace';
import type { Database } from '@/types/database.types';

// We need to define Client type manually until we run the migration for clients table
// Once migration is run and types are regenerated, we can use Database['public']['Tables']['clients']['Row']
export type Client = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  status: 'active' | 'inactive' | 'archived';
  primary_contact_name: string | null;
  primary_contact_email: string | null;
  primary_contact_phone: string | null;
  website: string | null;
  created_at: string;
  updated_at: string;
};

export function useClients() {
  const { workspace } = useWorkspace();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchClients() {
      if (!workspace) return;

      try {
        setLoading(true);
        // Note: The 'clients' table might not exist yet if you haven't run the migration.
        // This query will fail gracefully if the table is missing.
        const { data, error } = await supabase
          .from('clients' as any) // Cast to any until types are updated
          .select('*')
          .eq('workspace_id', workspace.id)
          .order('name');

        if (error) throw error;
        setClients(data as Client[]);
      } catch (err: any) {
        console.error('Error fetching clients:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchClients();
  }, [workspace]);

  return { clients, loading, error };
}
