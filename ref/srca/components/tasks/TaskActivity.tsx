import { useState } from 'react';
import { 
  Activity, 
  MessageCircle, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  User, 
  Calendar, 
  Flag,
  ArrowRight,
  Clock,
  Paperclip
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export type ActivityAction = 
  | 'created' 
  | 'updated' 
  | 'status_changed' 
  | 'priority_changed'
  | 'assigned' 
  | 'unassigned'
  | 'due_date_changed'
  | 'comment_added'
  | 'attachment_added'
  | 'completed'
  | 'reopened';

export interface ActivityLogEntry {
  id: string;
  action: ActivityAction;
  field_name?: string;
  old_value?: string;
  new_value?: string;
  performed_by: string;
  performed_by_name?: string;
  performed_at: string;
  metadata?: Record<string, any>;
}

interface TaskActivityProps {
  taskId: string;
  activities: ActivityLogEntry[];
}

const actionIcons: Record<ActivityAction, React.ReactNode> = {
  created: <Activity className="w-4 h-4 text-success" />,
  updated: <Edit3 className="w-4 h-4 text-info" />,
  status_changed: <ArrowRight className="w-4 h-4 text-primary" />,
  priority_changed: <Flag className="w-4 h-4 text-warning" />,
  assigned: <User className="w-4 h-4 text-primary" />,
  unassigned: <User className="w-4 h-4 text-muted-foreground" />,
  due_date_changed: <Calendar className="w-4 h-4 text-info" />,
  comment_added: <MessageCircle className="w-4 h-4 text-primary" />,
  attachment_added: <Paperclip className="w-4 h-4 text-primary" />,
  completed: <CheckCircle2 className="w-4 h-4 text-success" />,
  reopened: <XCircle className="w-4 h-4 text-warning" />,
};

const actionLabels: Record<ActivityAction, string> = {
  created: 'created this task',
  updated: 'updated',
  status_changed: 'changed status',
  priority_changed: 'changed priority',
  assigned: 'assigned',
  unassigned: 'unassigned',
  due_date_changed: 'updated due date',
  comment_added: 'added a comment',
  attachment_added: 'added an attachment',
  completed: 'marked as complete',
  reopened: 'reopened this task',
};

function ActivityItem({ activity }: { activity: ActivityLogEntry }) {
  const timeAgo = formatDistanceToNow(new Date(activity.performed_at), { addSuffix: true });
  
  const renderChange = () => {
    if (activity.old_value && activity.new_value) {
      return (
        <span className="flex items-center gap-1">
          <Badge variant="secondary" className="text-[10px] px-1.5">
            {activity.old_value}
          </Badge>
          <ArrowRight className="w-3 h-3 text-muted-foreground" />
          <Badge variant="default" className="text-[10px] px-1.5">
            {activity.new_value}
          </Badge>
        </span>
      );
    }
    if (activity.new_value) {
      return (
        <Badge variant="secondary" className="text-[10px] px-1.5">
          {activity.new_value}
        </Badge>
      );
    }
    return null;
  };

  return (
    <div className="flex gap-3 py-3 border-b border-border/30 last:border-0">
      {/* Icon */}
      <div className="shrink-0 w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center">
        {actionIcons[activity.action]}
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm text-foreground">
            {activity.performed_by_name || 'Someone'}
          </span>
          <span className="text-sm text-muted-foreground">
            {actionLabels[activity.action]}
          </span>
          {activity.field_name && (
            <span className="text-sm text-muted-foreground">
              {activity.field_name}
            </span>
          )}
          {renderChange()}
        </div>
        <div className="flex items-center gap-1 mt-1 text-[11px] text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{timeAgo}</span>
        </div>
      </div>
    </div>
  );
}

export function TaskActivity({ taskId, activities }: TaskActivityProps) {
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime()
  );

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm font-medium">No activity yet</p>
        <p className="text-xs mt-1">Changes to this task will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">Activity</span>
        <span className="text-xs text-muted-foreground">({activities.length})</span>
      </div>
      
      <div className="max-h-[300px] overflow-y-auto pr-2">
        {sortedActivities.map((activity) => (
          <ActivityItem key={activity.id} activity={activity} />
        ))}
      </div>
    </div>
  );
}
