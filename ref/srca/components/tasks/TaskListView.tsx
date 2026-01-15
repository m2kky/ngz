import { motion } from 'framer-motion';
import { MessageCircle, Paperclip, GripVertical } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { Task } from './TaskModal';

interface TaskListViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onToggleComplete: (taskId: string) => void;
}

const priorityColors: Record<string, string> = {
  urgent: 'priority-urgent',
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low',
};

const statusLabels: Record<string, string> = {
  todo: 'للعمل',
  inProgress: 'قيد التنفيذ',
  review: 'للمراجعة',
  done: 'مكتمل',
};

export function TaskListView({ tasks, onTaskClick, onToggleComplete }: TaskListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-2">📋</p>
        <p className="text-foreground-secondary">لا توجد مهام</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b border-border/50">
        <div className="col-span-5">المهمة</div>
        <div className="col-span-2">الحالة</div>
        <div className="col-span-2">الأولوية</div>
        <div className="col-span-2">تاريخ الاستحقاق</div>
        <div className="col-span-1">المشاركون</div>
      </div>

      {/* Tasks */}
      {tasks.map((task, index) => (
        <motion.div
          key={task.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className={cn(
            "grid grid-cols-12 gap-4 px-4 py-3 rounded-lg cursor-pointer transition-colors hover:bg-muted/50 group items-center",
            task.status === 'done' && "opacity-60"
          )}
          onClick={() => onTaskClick(task)}
        >
          {/* Task Title */}
          <div className="col-span-5 flex items-center gap-3">
            <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
            <Checkbox
              checked={task.status === 'done'}
              onCheckedChange={(checked) => {
                onToggleComplete(task.id);
              }}
              onClick={(e) => e.stopPropagation()}
            />
            <div className="min-w-0">
              <p className={cn(
                "font-medium text-foreground truncate",
                task.status === 'done' && "line-through text-muted-foreground"
              )}>
                {task.title}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {task.project}
              </p>
            </div>
          </div>

          {/* Status */}
          <div className="col-span-2">
            <Badge variant="secondary" className="text-xs">
              {statusLabels[task.status] || task.status}
            </Badge>
          </div>

          {/* Priority */}
          <div className="col-span-2">
            <Badge className={cn("text-xs", priorityColors[task.priority])}>
              {task.priority === 'urgent' && '🔴 '}
              {task.priority === 'high' && '🟠 '}
              {task.priority === 'medium' && '🟡 '}
              {task.priority === 'low' && '🟢 '}
              {task.priority}
            </Badge>
          </div>

          {/* Due Date */}
          <div className="col-span-2 text-sm text-muted-foreground">
            📅 {task.dueDate}
          </div>

          {/* Assignees */}
          <div className="col-span-1 flex items-center justify-end gap-2">
            <div className="flex -space-x-2">
              {task.assignees.slice(0, 2).map((assignee, i) => (
                <Avatar key={i} className="w-6 h-6 border-2 border-card">
                  <AvatarFallback className="bg-accent/20 text-accent text-[10px]">{assignee}</AvatarFallback>
                </Avatar>
              ))}
              {task.assignees.length > 2 && (
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] text-foreground-secondary border-2 border-card">
                  +{task.assignees.length - 2}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground opacity-0 group-hover:opacity-100">
              {task.comments > 0 && (
                <span className="flex items-center gap-0.5">
                  <MessageCircle className="w-3 h-3" />
                  {task.comments}
                </span>
              )}
              {task.attachments > 0 && (
                <span className="flex items-center gap-0.5">
                  <Paperclip className="w-3 h-3" />
                  {task.attachments}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
