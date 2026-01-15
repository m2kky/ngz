import { useState, useCallback, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, List, Calendar, Plus, Check, Trash2, MessageCircle, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useToast } from '@/hooks/use-toast';
import { TaskModal } from '@/components/tasks/TaskModal';
import { TaskFilter, TaskFilters } from '@/components/tasks/TaskFilter';
import { TaskListView } from '@/components/tasks/TaskListView';
import { TaskCalendarView } from '@/components/tasks/TaskCalendarView';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask, useUpdateTaskStatus } from '@/hooks/useTasks';
import { useWorkspaceStatuses } from '@/hooks/useWorkspaceStatuses';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Task, CreateTaskInput, UpdateTaskInput } from '@/types/task';

interface Column {
  id: string;
  title: string;
  color: string;
}

const columnDefs: Column[] = [
  { id: 'todo', title: 'tasks.toDo', color: 'bg-foreground-muted' },
  { id: 'inProgress', title: 'tasks.inProgress', color: 'bg-info' },
  { id: 'review', title: 'tasks.review', color: 'bg-warning' },
  { id: 'done', title: 'tasks.done', color: 'bg-success' },
];

const priorityColors: Record<string, string> = {
  urgent: 'priority-urgent',
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low',
};

type ViewType = 'board' | 'list' | 'calendar';

// Sortable Task Card for Drag & Drop
function SortableTaskCard({ 
  task, 
  onClick 
}: { 
  task: Task; 
  onClick: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      whileHover={{ y: -2 }}
      className="glass p-4 rounded-xl cursor-pointer card-hover group"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm font-medium text-foreground line-clamp-2 flex-1">{task.title}</h4>
      </div>
      
      {task.description && (
        <p className="text-xs text-foreground-secondary mb-3 line-clamp-2">{task.description}</p>
      )}
      
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <Badge className={cn("text-xs", priorityColors[task.priority])}>
          {task.priority === 'urgent' && '🔴'} 
          {task.priority === 'high' && '🟠'} 
          {task.priority === 'medium' && '🟡'} 
          {task.priority === 'low' && '🟢'} 
          {task.priority}
        </Badge>
        {task.xp_reward && (
          <Badge className="text-xs bg-yellow-500/20 text-yellow-600 border-yellow-500/30">
            ⭐ {task.xp_reward} XP
          </Badge>
        )}
        <span className="text-xs text-foreground-muted">📅 {task.dueDate}</span>
        {task.progress_percentage !== undefined && (
          <span className="text-xs text-foreground-muted">{task.progress_percentage}%</span>
        )}
      </div>
      
      <div className="flex items-center gap-2 text-xs text-foreground-secondary mb-3">
        <span>📁 {task.project}</span>
        {task.task_number && (
          <span className="text-foreground-muted">#{task.task_number}</span>
        )}
        {(task.estimated_hours || task.actual_hours) && (
          <span className="text-foreground-muted">
            ⏱️ {task.actual_hours ? `${task.actual_hours}h` : '0h'} / {task.estimated_hours ? `${task.estimated_hours}h` : '-'}
          </span>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {task.assignees.slice(0, 3).map((assignee, i) => (
            <Avatar key={i} className="w-6 h-6 border-2 border-card">
              <AvatarFallback className="bg-accent/20 text-accent text-[10px]">{assignee}</AvatarFallback>
            </Avatar>
          ))}
          {task.assignees.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] text-foreground-secondary border-2 border-card">
              +{task.assignees.length - 3}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 text-foreground-muted">
          {task.comments > 0 && <span className="flex items-center gap-1">💬 {task.comments}</span>}
          {task.attachments > 0 && <span className="flex items-center gap-1">📎 {task.attachments}</span>}
          {task.subtasks_count && task.subtasks_count > 0 && (
            <span className="flex items-center gap-1">📋 {task.completed_subtasks_count || 0}/{task.subtasks_count}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Kanban Column with Drag & Drop
function KanbanColumn({ 
  column, 
  tasks, 
  onTaskClick,
  onAddTask 
}: { 
  column: Column; 
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: string) => void;
}) {
  const { t } = useTranslation();
  
  return (
    <div className="flex-1 min-w-[280px] max-w-[320px]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", column.color)} />
          <h3 className="font-semibold text-foreground">{t(column.title)}</h3>
          <span className="text-sm text-foreground-muted">({tasks.length})</span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="w-6 h-6"
          onClick={() => onAddTask(column.id)}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[200px]">
          {tasks.map((task) => (
            <SortableTaskCard 
              key={task.id} 
              task={task} 
              onClick={() => onTaskClick(task)}
            />
          ))}
          
          <Button 
            variant="ghost" 
            className="w-full justify-start text-foreground-muted hover:text-foreground"
            onClick={() => onAddTask(column.id)}
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('tasks.addTask')}
          </Button>
        </div>
      </SortableContext>
    </div>
  );
}

// Swipeable Mobile Task Card (Stitch Design)
function SwipeableTaskCard({ 
  task, 
  onComplete, 
  onDelete,
  onClick 
}: { 
  task: Task; 
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: () => void;
}) {
  const x = useMotionValue(0);
  const backgroundLeft = useTransform(x, [0, 100], ['rgba(204, 255, 0, 0)', 'rgba(204, 255, 0, 0.2)']);
  const backgroundRight = useTransform(x, [-100, 0], ['rgba(239, 68, 68, 0.2)', 'rgba(239, 68, 68, 0)']);
  const iconLeftOpacity = useTransform(x, [0, 60], [0, 1]);
  const iconRightOpacity = useTransform(x, [-60, 0], [1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      onComplete(task.id);
    } else if (info.offset.x < -100) {
      onDelete(task.id);
    }
  };

  const priorityColorClass = {
    urgent: 'bg-destructive',
    high: 'bg-primary',
    medium: 'bg-orange-400',
    low: 'bg-blue-400'
  }[task.priority] || 'bg-primary';

  const priorityLabel = {
    urgent: 'Urgent',
    high: 'High Priority',
    medium: 'Medium Priority',
    low: 'Low Priority'
  }[task.priority] || 'Priority';

  return (
    <div className="relative overflow-hidden rounded-[2rem] shadow-sm">
      {/* Swipe Backgrounds */}
      <motion.div 
        className="absolute inset-0 flex items-center justify-between px-6 z-0"
        style={{ background: backgroundLeft }}
      >
        <motion.div style={{ opacity: iconLeftOpacity }} className="flex items-center gap-2 text-primary dark:text-primary">
          <Check className="w-8 h-8 p-1 bg-primary text-black rounded-full" />
        </motion.div>
      </motion.div>
      <motion.div 
        className="absolute inset-0 flex items-center justify-end px-6 z-0"
        style={{ background: backgroundRight }}
      >
        <motion.div style={{ opacity: iconRightOpacity }} className="flex items-center gap-2 text-destructive">
          <Trash2 className="w-8 h-8 p-1 bg-destructive text-white rounded-full" />
        </motion.div>
      </motion.div>

      {/* Main Card Content */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        style={{ x }}
        onDragEnd={handleDragEnd}
        onClick={onClick}
        className="relative bg-card/60 glass border border-white/10 p-5 rounded-[2rem] z-10 active:scale-[0.99] transition-transform"
      >
        {/* Priority Strip */}
        <div className={cn("absolute left-0 top-0 bottom-0 w-1.5", priorityColorClass)} />
        
        <div className="pl-3 flex justify-between items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn("h-2 w-2 rounded-full animate-pulse", priorityColorClass)} />
              <span className={cn("text-xs font-bold uppercase tracking-wider",
                task.priority === 'urgent' ? 'text-destructive' :
                  task.priority === 'high' ? 'text-primary' :
                    task.priority === 'medium' ? 'text-orange-400' : 'text-blue-400'
              )}>
                {priorityLabel}
              </span>
            </div>

            <h3 className="text-lg font-bold leading-tight mb-1">{task.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{task.description || task.project}</p>
          </div>

          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-white/10 -mt-1 -mr-2 text-muted-foreground">
            <div className="flex gap-0.5">
              <div className="w-1 h-1 bg-current rounded-full" />
              <div className="w-1 h-1 bg-current rounded-full" />
              <div className="w-1 h-1 bg-current rounded-full" />
            </div>
          </Button>
        </div>

        <div className="flex items-center justify-between pl-3 mt-4 border-t border-white/5 pt-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">{task.dueDate || 'No Date'}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {task.assignees.slice(0, 3).map((assignee, i) => (
                <Avatar key={i} className="w-8 h-8 border-2 border-background">
                  <AvatarFallback className="bg-muted text-[10px]">{assignee}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            {(task.comments > 0 || task.attachments > 0) && (
              <div className="flex gap-2 text-muted-foreground text-xs font-bold">
                {task.comments > 0 && <span>{task.comments} 💬</span>}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Mobile Kanban (Stitch Design)
function MobileKanban({ 
  tasks, 
  onComplete, 
  onDelete,
  onTaskClick,
  onRefresh
}: { 
  tasks: Task[]; 
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onTaskClick: (task: Task) => void;
  onRefresh: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('todo');

  const columns = columnDefs.map(col => ({
    ...col,
    tasks: tasks.filter(t => t.status === col.id)
  }));

  // Initialize with All tab + columns
  const allTabs = [
    { id: 'all', title: 'tasks.all', color: 'bg-primary' },
    ...columns
  ];

  const currentTasks = activeTab === 'all'
    ? tasks
    : columns.find(col => col.id === activeTab)?.tasks || [];
  
  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Pill Tabs */}
      <div className="sticky top-0 z-10 w-full overflow-x-auto no-scrollbar pl-6 py-4 bg-background/50 backdrop-blur-sm">
        <div className="flex gap-3 pr-6">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('all')}
            className={cn(
              "flex h-10 shrink-0 items-center justify-center rounded-full px-6 transition-all shadow-sm",
              activeTab === 'all'
                ? "bg-primary text-black font-bold shadow-glow"
                : "bg-card/50 glass border border-white/10 text-muted-foreground hover:bg-white/10"
            )}
          >
            All
          </motion.button>

          {columns.map((column) => (
            <motion.button
              key={column.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(column.id)}
              className={cn(
                "flex h-10 shrink-0 items-center justify-center rounded-full px-6 transition-all border border-transparent min-w-fit",
                activeTab === column.id
                  ? "bg-primary text-black font-bold shadow-glow"
                  : "bg-card/50 glass border-white/10 text-muted-foreground hover:bg-white/10"
              )}
            >
              {t(column.title)}
              <span className={cn(
                "ml-2 px-1.5 py-0.5 text-[10px] rounded-full",
                activeTab === column.id ? "bg-black/20 text-black" : "bg-white/10 text-white"
              )}>
                {column.tasks.length}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Tasks List */}
      <div className="flex-1 px-6 pb-24 space-y-4 mt-2">
        {currentTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <span className="text-4xl mb-4">🎉</span>
            <p className="text-lg font-bold">{t('tasks.allCaughtUp')}</p>
            <p className="text-sm">No tasks in this list</p>
          </div>
        ) : (
          currentTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <SwipeableTaskCard 
                task={task}
                onComplete={onComplete}
                onDelete={onDelete}
                onClick={() => onTaskClick(task)}
              />
            </motion.div>
            ))
          )}
      </div>
    </div>
  );
}

export default function Tasks() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [view, setView] = useState<ViewType>('board');
  const [filters, setFilters] = useState<TaskFilters>({ priority: [], project: [], status: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<string | null>(null);
  const isMobile = useIsMobile();

  // Workspace
  const { workspaceId, isLoading: workspaceLoading } = useWorkspace();
  
  // Fetch statuses for dynamic columns
  const { data: statuses, isLoading: statusesLoading } = useWorkspaceStatuses();
  
  // Tasks hook with React Query
  const { tasks, isLoading: tasksLoading, refetch } = useTasks();
  
  // Mutations
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const updateStatusMutation = useUpdateTaskStatus();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const projects = useMemo(() => 
    [...new Set(tasks.map(t => t.project))],
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filters.priority.length && !filters.priority.includes(task.priority)) return false;
      if (filters.project.length && !filters.project.includes(task.project)) return false;
      if (filters.status.length && !filters.status.includes(task.status)) return false;
      return true;
    });
  }, [tasks, filters]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Check if dropped on a column
    const targetColumn = columnDefs.find(col => col.id === over.id);
    if (targetColumn) {
      if (activeTask.status !== targetColumn.id) {
        updateTask(activeTask.id, { status: targetColumn.id });
      }
      return;
    }

    // Check if dropped on another task
    const overTask = tasks.find(t => t.id === over.id);
    if (overTask && activeTask.status_id !== overTask.status_id && overTask.status_id) {
      updateStatusMutation.mutate({ id: activeTask.id, statusId: overTask.status_id });
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleAddTask = (statusId?: string) => {
    setSelectedTask(null);
    setNewTaskStatus(statusId || null);
    setModalMode('create');
    setModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (modalMode === 'create') {
      const createData: Omit<CreateTaskInput, 'workspace_id'> = {
        title: taskData.title || '',
        description: taskData.description || undefined,
        status_id: newTaskStatus || taskData.status_id || undefined,
        priority_id: taskData.priority_id || undefined,
        project_id: taskData.project_id || undefined,
        assignee_id: taskData.assignee_id || undefined,
        due_date: taskData.due_date || undefined,
      };
      createTaskMutation.mutate(createData);
    } else if (selectedTask?.id) {
      const updateData: UpdateTaskInput = {
        title: taskData.title,
        description: taskData.description,
        status_id: taskData.status_id,
        priority_id: taskData.priority_id,
        project_id: taskData.project_id,
        assignee_id: taskData.assignee_id,
        due_date: taskData.due_date,
      };
      updateTaskMutation.mutate({ id: selectedTask.id, updates: updateData });
    }
  };

  const handleDeleteTask = async (id: string) => {
    deleteTaskMutation.mutate(id);
  };

  const handleCompleteTask = async (id: string) => {
    // Find the "Done" status
    const doneStatus = statuses?.find(s => s.is_completed);
    if (doneStatus) {
      updateStatusMutation.mutate({ id, statusId: doneStatus.id });
      toast({ title: 'تم! ✅', description: 'تم إكمال المهمة' });
    }
  };

  const handleToggleComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task || !statuses) return;
    
    const doneStatus = statuses.find(s => s.is_completed);
    const todoStatus = statuses.find(s => s.is_default) || statuses[0];
    
    if (task.status_obj?.is_completed && todoStatus) {
      updateStatusMutation.mutate({ id, statusId: todoStatus.id });
    } else if (doneStatus) {
      updateStatusMutation.mutate({ id, statusId: doneStatus.id });
    }
  };

  // Refresh handler for pull-to-refresh
  const handleRefresh = async () => {
    await refetch();
    toast({ title: 'تم التحديث', description: 'تم تحديث المهام' });
  };

  // Mobile Layout
  if (isMobile) {
    return (
      <>
        <div className="flex flex-col h-full bg-background-light dark:bg-background-dark min-h-[calc(100vh-80px)] relative">
          {/* Sticky Header (Stitch Design) */}
          <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-lg border-b border-white/5">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">My Tasks</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-full bg-card/20 hover:bg-card/40 active:scale-95 transition-all border border-white/5"
            >
              <List className="w-6 h-6" />
            </Button>
          </header>

          <PullToRefresh onRefresh={handleRefresh} className="space-y-4 flex-1">
            <MobileKanban
              tasks={filteredTasks}
              onComplete={handleCompleteTask}
              onDelete={handleDeleteTask}
              onTaskClick={handleTaskClick}
              onRefresh={handleRefresh}
            />
          </PullToRefresh>

          {/* Floating Action Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAddTask()}
            className="fixed bottom-24 right-6 z-40 h-14 w-14 rounded-full bg-primary text-black shadow-glow flex items-center justify-center font-bold"
          >
            <Plus className="w-6 h-6" />
          </motion.button>
        </div>

        <TaskModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          task={selectedTask}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          mode={modalMode}
        />
      </>
    );
  }

  // Desktop Layout
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t('tasks.title')}</h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50">
              <Button 
                variant={view === 'board' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setView('board')}
                className="gap-2"
              >
                <LayoutGrid className="w-4 h-4" />
                {t('tasks.board')}
              </Button>
              <Button 
                variant={view === 'list' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setView('list')}
                className="gap-2"
              >
                <List className="w-4 h-4" />
                {t('tasks.list')}
              </Button>
              <Button 
                variant={view === 'calendar' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setView('calendar')}
              >
                <Calendar className="w-4 h-4" />
              </Button>
            </div>
            
            <TaskFilter 
              filters={filters} 
              onFiltersChange={setFilters}
              projects={projects}
            />
            
            <Button className="gap-2" onClick={() => handleAddTask()}>
              <Plus className="w-4 h-4" />
              {t('tasks.createTask')}
            </Button>
          </div>
        </div>

        {/* Kanban Board */}
        {view === 'board' && (
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {columnDefs.map((column) => (
              <KanbanColumn 
                key={column.id} 
                column={column}
                tasks={filteredTasks.filter(t => t.status === column.id)}
                onTaskClick={handleTaskClick}
                onAddTask={handleAddTask}
              />
            ))}
          </div>
        )}
        
        {/* List View */}
        {view === 'list' && (
          <div className="glass rounded-xl border-border/50 overflow-hidden">
            <TaskListView 
              tasks={filteredTasks}
              onTaskClick={handleTaskClick}
              onToggleComplete={handleToggleComplete}
            />
          </div>
        )}
        
        {/* Calendar View */}
        {view === 'calendar' && (
          <TaskCalendarView 
            tasks={filteredTasks}
            onTaskClick={handleTaskClick}
            onDayClick={(date) => {
              setNewTaskStatus('todo');
              setSelectedTask(null);
              setModalMode('create');
              setModalOpen(true);
            }}
          />
        )}

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId ? (
            <div className="glass p-4 rounded-xl opacity-80">
              {tasks.find(t => t.id === activeId)?.title}
            </div>
          ) : null}
        </DragOverlay>
      </div>

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        task={selectedTask}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        mode={modalMode}
      />
    </DndContext>
  );
}
