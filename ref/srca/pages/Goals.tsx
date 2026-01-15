import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, Target, TrendingUp, Calendar, ChevronDown, ChevronRight,
  MoreVertical, Edit2, Trash2, CheckCircle2, AlertTriangle, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { Goal, KeyResult } from '@/types/goal';

// Status colors
const statusColors: Record<string, string> = {
  'on_track': 'bg-green-500/20 text-green-600 border-green-500/30',
  'at_risk': 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30',
  'behind': 'bg-red-500/20 text-red-600 border-red-500/30',
  'completed': 'bg-primary/20 text-primary border-primary/30',
  'draft': 'bg-muted text-muted-foreground border-muted',
  'active': 'bg-blue-500/20 text-blue-600 border-blue-500/30',
  'not_started': 'bg-muted text-muted-foreground border-muted',
  'cancelled': 'bg-red-500/20 text-red-400 border-red-500/30',
};

const statusIcons: Record<string, React.ReactNode> = {
  'on_track': <CheckCircle2 className="w-3 h-3" />,
  'at_risk': <AlertTriangle className="w-3 h-3" />,
  'behind': <AlertTriangle className="w-3 h-3" />,
  'completed': <CheckCircle2 className="w-3 h-3" />,
};

// Sample data - would come from API
const sampleGoals: Goal[] = [];

// Key Result Item Component
function KeyResultItem({ kr, onUpdate }: { kr: KeyResult; onUpdate?: (kr: KeyResult) => void }) {
  const progressPercent = kr.target_value > 0 
    ? Math.min(100, (kr.current_value / kr.target_value) * 100)
    : 0;

  return (
    <div className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{kr.title}</p>
          {kr.description && (
            <p className="text-xs text-muted-foreground mt-1">{kr.description}</p>
          )}
        </div>
        <Badge variant="outline" className={statusColors[kr.status]}>
          {statusIcons[kr.status]}
          <span className="ml-1 capitalize">{kr.status.replace('_', ' ')}</span>
        </Badge>
      </div>
      
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {kr.current_value}{kr.unit || ''} / {kr.target_value}{kr.unit || ''}
          </span>
          <span className="font-medium text-primary">{Math.round(progressPercent)}%</span>
        </div>
        <Progress value={progressPercent} className="h-1.5" />
      </div>

      {kr.assignee_name && (
        <div className="flex items-center gap-2 pt-1">
          <Avatar className="w-5 h-5">
            <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
              {kr.assignee_name.slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">{kr.assignee_name}</span>
        </div>
      )}
    </div>
  );
}

// Goal Card Component
function GoalCard({ 
  goal, 
  onClick,
  onDelete 
}: { 
  goal: Goal; 
  onClick: () => void;
  onDelete: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const keyResults = goal.key_results || [];
  const completedKRs = keyResults.filter(kr => kr.status === 'completed').length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl overflow-hidden"
    >
      <div 
        className="p-4 cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={onClick}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
              className="p-1 rounded hover:bg-muted/50 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
            <div>
              <h3 className="font-semibold text-foreground">{goal.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {goal.goal_type === 'company' && '🏢'} 
                {goal.goal_type === 'team' && '👥'} 
                {goal.goal_type === 'individual' && '👤'} 
                {goal.goal_type.charAt(0).toUpperCase() + goal.goal_type.slice(1)} Goal
                {goal.owner_name && ` • ${goal.owner_name}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className={statusColors[goal.status]}>
              {goal.status.replace('_', ' ')}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onClick(); }}>
                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); onDelete(); }}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-semibold text-primary">{goal.progress}%</span>
            </div>
            <Progress value={goal.progress} className="h-2" />
          </div>
          {goal.confidence_level !== undefined && (
            <div className="text-center px-3 py-1 rounded-lg bg-muted/30">
              <p className="text-[10px] text-muted-foreground">Confidence</p>
              <p className="text-sm font-bold text-foreground">{goal.confidence_level}%</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              {completedKRs}/{keyResults.length} Key Results
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {goal.timeframe}
            </span>
          </div>
          <span>Due: {new Date(goal.end_date).toLocaleDateString()}</span>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && keyResults.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2 border-t border-border/50 pt-3">
              <p className="text-xs font-medium text-muted-foreground mb-2">Key Results</p>
              {keyResults.map((kr) => (
                <KeyResultItem key={kr.id} kr={kr} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Goals() {
  const { t } = useTranslation();
  const [goals, setGoals] = useState<Goal[]>(sampleGoals);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterTimeframe, setFilterTimeframe] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  // New goal form state
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    goal_type: 'team' as 'company' | 'team' | 'individual',
    timeframe: 'quarterly' as 'annual' | 'quarterly' | 'monthly' | 'custom',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
  });

  const handleCreateGoal = () => {
    if (!newGoal.title.trim()) {
      toast.error('Please enter a goal title');
      return;
    }

    const goal: Goal = {
      id: Date.now().toString(),
      workspace_id: 'default',
      ...newGoal,
      status: 'active',
      progress: 0,
      confidence_level: 70,
      key_results: [],
      created_at: new Date().toISOString(),
    };

    setGoals([...goals, goal]);
    setIsCreateOpen(false);
    setNewGoal({
      title: '',
      description: '',
      goal_type: 'team',
      timeframe: 'quarterly',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
    });
    toast.success('Goal created successfully!');
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
    toast.success('Goal deleted');
  };

  // Filter goals
  const filteredGoals = goals.filter(g => {
    if (filterTimeframe !== 'all' && g.timeframe !== filterTimeframe) return false;
    if (filterType !== 'all' && g.goal_type !== filterType) return false;
    return true;
  });

  // Stats
  const totalGoals = goals.length;
  const onTrackGoals = goals.filter(g => g.status === 'on_track' || g.progress >= 70).length;
  const atRiskGoals = goals.filter(g => g.status === 'at_risk' || (g.progress < 50 && g.progress > 20)).length;
  const avgProgress = totalGoals > 0 
    ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / totalGoals)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Target className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Goals & OKRs</h1>
            <p className="text-sm text-muted-foreground">Track objectives and key results</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select value={filterTimeframe} onValueChange={setFilterTimeframe}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Timeframes</SelectItem>
              <SelectItem value="annual">Annual</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="team">Team</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>

          <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Goal
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="glass border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalGoals}</p>
                <p className="text-xs text-muted-foreground">Total Goals</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{onTrackGoals}</p>
                <p className="text-xs text-muted-foreground">On Track</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{atRiskGoals}</p>
                <p className="text-xs text-muted-foreground">At Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{avgProgress}%</p>
                <p className="text-xs text-muted-foreground">Avg Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals List */}
      {filteredGoals.length > 0 ? (
        <div className="space-y-4">
          {filteredGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onClick={() => setSelectedGoal(goal)}
              onDelete={() => handleDeleteGoal(goal.id)}
            />
          ))}
        </div>
      ) : (
        <Card className="glass border-border/50">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No goals yet</h3>
            <p className="text-muted-foreground mb-6">
              Set your first goal to start tracking progress towards your objectives
            </p>
            <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Goal Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Goal</DialogTitle>
            <DialogDescription>
              Define a clear objective with measurable key results
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Goal Title</Label>
              <Input
                placeholder="e.g., Increase brand awareness by 50%"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe what you want to achieve..."
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Goal Type</Label>
                <Select 
                  value={newGoal.goal_type} 
                  onValueChange={(v) => setNewGoal({ ...newGoal, goal_type: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="company">🏢 Company</SelectItem>
                    <SelectItem value="team">👥 Team</SelectItem>
                    <SelectItem value="individual">👤 Individual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Timeframe</Label>
                <Select 
                  value={newGoal.timeframe} 
                  onValueChange={(v) => setNewGoal({ ...newGoal, timeframe: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="annual">Annual</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={newGoal.start_date}
                  onChange={(e) => setNewGoal({ ...newGoal, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={newGoal.end_date}
                  onChange={(e) => setNewGoal({ ...newGoal, end_date: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateGoal}>
              Create Goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Goal Details Sheet */}
      <Sheet open={!!selectedGoal} onOpenChange={(open) => !open && setSelectedGoal(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selectedGoal && (
            <div className="space-y-6">
              <SheetHeader>
                <SheetTitle className="text-xl">{selectedGoal.title}</SheetTitle>
                <SheetDescription>{selectedGoal.description}</SheetDescription>
              </SheetHeader>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/30 border">
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <Badge variant="outline" className={statusColors[selectedGoal.status]}>
                    {selectedGoal.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="p-3 rounded-lg bg-muted/30 border">
                  <p className="text-xs text-muted-foreground mb-1">Progress</p>
                  <p className="text-lg font-bold text-primary">{selectedGoal.progress}%</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30 border">
                  <p className="text-xs text-muted-foreground mb-1">Timeframe</p>
                  <p className="text-sm font-medium capitalize">{selectedGoal.timeframe}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30 border">
                  <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                  <p className="text-lg font-bold">{selectedGoal.confidence_level || 0}%</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Key Results</h4>
                  <Button variant="ghost" size="sm" className="h-7 gap-1" onClick={() => toast.info('Add Key Result feature coming soon!')}>
                    <Plus className="w-3 h-3" /> Add KR
                  </Button>
                </div>
                
                {selectedGoal.key_results && selectedGoal.key_results.length > 0 ? (
                  <div className="space-y-2">
                    {selectedGoal.key_results.map((kr) => (
                      <KeyResultItem key={kr.id} kr={kr} />
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border border-dashed rounded-xl text-center">
                    <Target className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-sm text-muted-foreground">No key results yet</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      Add measurable outcomes to track progress
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="flex-1" onClick={() => toast.info('Update progress feature coming soon!')}>
                  Update Progress
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => toast.info('Edit goal feature coming soon!')}>
                  Edit Goal
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
