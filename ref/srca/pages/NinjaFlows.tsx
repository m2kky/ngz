import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileNinjaFlows } from '@/components/flows/MobileNinjaFlows';
import { DesktopNinjaFlows } from '@/components/flows/DesktopNinjaFlows';
import { Workflow } from '@/components/flows/types';
import { flowService } from '@/lib/api/flows';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export default function NinjaFlows() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'all' | 'active' | 'drafts'>('all');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch flows from DB
  const { data: dbFlows, isLoading } = useQuery({
    queryKey: ['flows'],
    queryFn: flowService.getFlows
  });

  // Map DB flows to UI Workflow type
  const workflows: Workflow[] = (dbFlows || []).map(f => ({
    id: f.id,
    name: f.name,
    description: f.description || '',
    trigger: 'Manual', // Placeholder until trigger logic is implemented
    status: (f.status === 'inactive' ? 'paused' : f.status) as 'active' | 'paused' | 'draft',
    lastRun: '-', // Placeholder
    runsMonth: 0   // Placeholder
  }));

  const handleCreateFlow = () => {
    navigate('/flows/new');
  };

  const handleEditFlow = (flow: Workflow) => {
    navigate(`/flows/${flow.id}`);
  };

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: string }) =>
      flowService.updateFlow(id, { status: status as any }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast.success("Status updated");
    },
    onError: () => {
      toast.error("Failed to update status");
    }
  });

  const toggleStatus = (id: string) => {
    const flow = workflows.find(w => w.id === id);
    if (flow) {
      const newStatus = flow.status === 'active' ? 'inactive' : 'active';
      updateStatusMutation.mutate({ id, status: newStatus });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return isMobile ? (
    <MobileNinjaFlows
      workflows={workflows}
      filter={filter}
      setFilter={setFilter}
      handleCreateFlow={handleCreateFlow}
      handleEditFlow={handleEditFlow}
      toggleStatus={toggleStatus}
    />
  ) : (
    <DesktopNinjaFlows
      workflows={workflows}
      filter={filter}
      setFilter={setFilter}
      handleCreateFlow={handleCreateFlow}
      handleEditFlow={handleEditFlow}
      toggleStatus={toggleStatus}
    />
  );
}
