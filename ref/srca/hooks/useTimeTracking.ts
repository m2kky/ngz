import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface TimeEntry {
  id: string;
  user_id: string;
  task_id: string;
  description: string | null;
  duration: number;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}

export function useTimeTracking(taskId?: string) {
  const { user } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date | null>(null);

  // Fetch time entries for a task
  const fetchEntries = useCallback(async () => {
    if (!user || !taskId) return;
    
    try {
      const { data, error } = await supabase
        .from('time_entries')
        .select('*')
        .eq('task_id', taskId)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false });

      if (error) throw error;
      setEntries((data as TimeEntry[]) || []);
    } catch (error) {
      console.error('Error fetching time entries:', error);
    } finally {
      setLoading(false);
    }
  }, [user, taskId]);

  useEffect(() => {
    if (taskId) {
      fetchEntries();
    }
  }, [fetchEntries, taskId]);

  // Calculate total tracked time for a task
  const totalTrackedTime = entries.reduce((acc, entry) => acc + entry.duration, 0);

  // Start timer
  const startTimer = useCallback(() => {
    if (isRunning) return;
    
    setIsRunning(true);
    startTimeRef.current = new Date();
    
    intervalRef.current = setInterval(() => {
      if (startTimeRef.current) {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTimeRef.current.getTime()) / 1000);
        setElapsedTime(elapsed);
      }
    }, 1000);
    
    toast.success('Timer started');
  }, [isRunning]);

  // Stop timer and save entry
  const stopTimer = useCallback(async (description?: string) => {
    if (!isRunning || !startTimeRef.current || !user || !taskId) return;
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - startTimeRef.current.getTime()) / 1000);
    
    try {
      const { error } = await supabase
        .from('time_entries')
        .insert({
          user_id: user.id,
          task_id: taskId,
          description: description || null,
          duration,
          started_at: startTimeRef.current.toISOString(),
          ended_at: endTime.toISOString()
        });

      if (error) throw error;
      
      toast.success(`Time logged: ${formatTime(duration)}`);
      fetchEntries();
    } catch (error) {
      console.error('Error saving time entry:', error);
      toast.error('Failed to save time entry');
    }
    
    setIsRunning(false);
    setElapsedTime(0);
    startTimeRef.current = null;
  }, [isRunning, user, taskId, fetchEntries]);

  // Add manual time entry
  const addManualEntry = useCallback(async (duration: number, description?: string) => {
    if (!user || !taskId) return null;
    
    try {
      const now = new Date();
      const startedAt = new Date(now.getTime() - duration * 1000);
      
      const { data, error } = await supabase
        .from('time_entries')
        .insert({
          user_id: user.id,
          task_id: taskId,
          description: description || null,
          duration,
          started_at: startedAt.toISOString(),
          ended_at: now.toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      toast.success('Time entry added');
      fetchEntries();
      return data;
    } catch (error) {
      console.error('Error adding time entry:', error);
      toast.error('Failed to add time entry');
      return null;
    }
  }, [user, taskId, fetchEntries]);

  // Delete time entry
  const deleteEntry = useCallback(async (entryId: string) => {
    try {
      const { error } = await supabase
        .from('time_entries')
        .delete()
        .eq('id', entryId);

      if (error) throw error;
      
      toast.success('Time entry deleted');
      fetchEntries();
      return true;
    } catch (error) {
      console.error('Error deleting time entry:', error);
      toast.error('Failed to delete time entry');
      return false;
    }
  }, [fetchEntries]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    isRunning,
    elapsedTime,
    entries,
    totalTrackedTime,
    loading,
    startTimer,
    stopTimer,
    addManualEntry,
    deleteEntry,
    refetch: fetchEntries
  };
}

// Utility function to format seconds to HH:MM:SS
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

export function formatTimeCompact(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
