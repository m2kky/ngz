import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Calendar, CheckCircle2, Clock, Flag, 
  ChevronRight, Edit2, Trash2, MoreVertical 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ProjectPhase } from '@/types/project';

interface ProjectPhasesProps {
  projectId: string;
  phases: ProjectPhase[];
  onChange?: (phases: ProjectPhase[]) => void;
  readOnly?: boolean;
}

const statusColors: Record<string, string> = {
  'pending': 'bg-muted text-muted-foreground border-muted',
  'in_progress': 'bg-blue-500/20 text-blue-600 border-blue-500/30',
  'completed': 'bg-green-500/20 text-green-600 border-green-500/30',
  'on_hold': 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30',
};

const statusIcons: Record<string, React.ReactNode> = {
  'pending': <Clock className="w-3 h-3" />,
  'in_progress': <ChevronRight className="w-3 h-3" />,
  'completed': <CheckCircle2 className="w-3 h-3" />,
  'on_hold': <Flag className="w-3 h-3" />,
};

const phaseColors = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#ec4899', // pink
];

export function ProjectPhases({ projectId, phases, onChange, readOnly = false }: ProjectPhasesProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<ProjectPhase | null>(null);
  const [newPhase, setNewPhase] = useState({
    name: '',
    start_date: '',
    end_date: '',
  });

  const handleAdd = () => {
    if (!newPhase.name.trim()) {
      toast.error('Please enter a phase name');
      return;
    }

    const phase: ProjectPhase = {
      id: Date.now().toString(),
      project_id: projectId,
      name: newPhase.name,
      start_date: newPhase.start_date,
      end_date: newPhase.end_date,
      status: 'pending',
      progress: 0,
      position: phases.length,
      color: phaseColors[phases.length % phaseColors.length],
    };

    onChange?.([...phases, phase]);
    setIsAddOpen(false);
    setNewPhase({ name: '', start_date: '', end_date: '' });
    toast.success('Phase added');
  };

  const handleDelete = (id: string) => {
    onChange?.(phases.filter(p => p.id !== id));
    toast.success('Phase deleted');
  };

  const handleStatusChange = (id: string, status: ProjectPhase['status']) => {
    onChange?.(phases.map(p => 
      p.id === id 
        ? { ...p, status, progress: status === 'completed' ? 100 : p.progress }
        : p
    ));
  };

  // Calculate overall phases progress
  const overallProgress = phases.length > 0
    ? Math.round(phases.reduce((sum, p) => sum + p.progress, 0) / phases.length)
    : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Phases / Milestones</span>
          <span className="text-xs text-muted-foreground">({phases.length})</span>
        </div>
        {!readOnly && (
          <Button variant="ghost" size="sm" className="h-7 gap-1" onClick={() => setIsAddOpen(true)}>
            <Plus className="w-3 h-3" /> Add Phase
          </Button>
        )}
      </div>

      {/* Progress Overview */}
      {phases.length > 0 && (
        <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Overall Progress</span>
            <span className="text-sm font-medium text-primary">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-1.5" />
        </div>
      )}

      {/* Phases List */}
      {phases.length > 0 ? (
        <div className="space-y-2">
          <AnimatePresence>
            {phases.map((phase, index) => (
              <motion.div
                key={phase.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-3 rounded-lg bg-muted/20 border border-border/50 hover:border-primary/20 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {/* Color indicator */}
                    <div 
                      className="w-1 h-12 rounded-full mt-1"
                      style={{ backgroundColor: phase.color || phaseColors[index % phaseColors.length] }}
                    />
                    
                    <div>
                      <h4 className="font-medium text-sm text-foreground">{phase.name}</h4>
                      
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        {phase.start_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {phase.start_date}
                            {phase.end_date && ` → ${phase.end_date}`}
                          </span>
                        )}
                        {phase.tasks_count !== undefined && (
                          <span>
                            {phase.completed_tasks_count || 0}/{phase.tasks_count} tasks
                          </span>
                        )}
                      </div>

                      {/* Progress bar */}
                      <div className="mt-2 w-32">
                        <Progress value={phase.progress} className="h-1" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={cn("text-[10px] gap-1", statusColors[phase.status])}
                    >
                      {statusIcons[phase.status]}
                      {phase.status.replace('_', ' ')}
                    </Badge>

                    {!readOnly && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreVertical className="w-3 h-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleStatusChange(phase.id, 'in_progress')}>
                            <ChevronRight className="w-4 h-4 mr-2" /> Start
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(phase.id, 'completed')}>
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Complete
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(phase.id, 'on_hold')}>
                            <Flag className="w-4 h-4 mr-2" /> On Hold
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => handleDelete(phase.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="p-6 border border-dashed rounded-xl text-center">
          <Flag className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">No phases defined</p>
          {!readOnly && (
            <p className="text-xs text-muted-foreground/70 mt-1">
              Add milestones to track project progress
            </p>
          )}
        </div>
      )}

      {/* Add Phase Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Project Phase</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Phase Name</Label>
              <Input
                placeholder="e.g., Research & Planning"
                value={newPhase.name}
                onChange={(e) => setNewPhase({ ...newPhase, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={newPhase.start_date}
                  onChange={(e) => setNewPhase({ ...newPhase, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={newPhase.end_date}
                  onChange={(e) => setNewPhase({ ...newPhase, end_date: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>
              Add Phase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
