import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Clock, AlertTriangle, CheckCircle2, 
  TrendingUp, Calendar, ChevronRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface TeamMemberCapacity {
  id: string;
  user_id: string;
  name: string;
  avatar?: string;
  role?: string;
  available_hours: number; // Total hours available per week
  allocated_hours: number; // Hours already allocated to tasks
  time_off_hours?: number; // Hours on leave/vacation
  tasks_count: number;
  projects_count: number;
  overdue_tasks?: number;
}

export interface WorkloadSummary {
  total_capacity: number;
  total_allocated: number;
  average_utilization: number;
  overloaded_members: number;
  underutilized_members: number;
}

interface WorkloadCapacityProps {
  teamId?: string;
  members: TeamMemberCapacity[];
  summary?: WorkloadSummary;
  weekLabel?: string;
  onMemberClick?: (memberId: string) => void;
}

// Calculate utilization percentage
const getUtilization = (allocated: number, available: number): number => {
  if (available === 0) return 0;
  return Math.round((allocated / available) * 100);
};

// Get status color based on utilization
const getStatusColor = (utilization: number): { bg: string; text: string; status: string } => {
  if (utilization > 100) return { bg: 'bg-destructive/20', text: 'text-destructive', status: 'Overloaded' };
  if (utilization > 85) return { bg: 'bg-warning/20', text: 'text-warning', status: 'Near Capacity' };
  if (utilization < 50) return { bg: 'bg-muted', text: 'text-muted-foreground', status: 'Underutilized' };
  return { bg: 'bg-success/20', text: 'text-success', status: 'Optimal' };
};

function MemberCapacityRow({ 
  member, 
  onClick 
}: { 
  member: TeamMemberCapacity;
  onClick?: () => void;
}) {
  const utilization = getUtilization(member.allocated_hours, member.available_hours);
  const freeHours = Math.max(0, member.available_hours - member.allocated_hours);
  const status = getStatusColor(utilization);

  return (
    <motion.div
      whileHover={{ x: 4 }}
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 p-3 rounded-lg border transition-colors cursor-pointer group",
        "hover:border-primary/30",
        utilization > 100 && "border-destructive/30 bg-destructive/5"
      )}
    >
      {/* Avatar */}
      <Avatar className="w-10 h-10">
        <AvatarFallback className={cn(
          "text-sm",
          status.bg, status.text
        )}>
          {member.avatar || member.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{member.name}</span>
          {member.role && (
            <span className="text-xs text-muted-foreground">{member.role}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
          <span>{member.tasks_count} tasks</span>
          <span>•</span>
          <span>{member.projects_count} projects</span>
          {member.overdue_tasks && member.overdue_tasks > 0 && (
            <>
              <span>•</span>
              <span className="text-destructive flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {member.overdue_tasks} overdue
              </span>
            </>
          )}
        </div>
      </div>

      {/* Hours Display */}
      <div className="text-right shrink-0">
        <div className="text-sm font-medium">
          <span className={utilization > 100 ? 'text-destructive' : 'text-foreground'}>
            {member.allocated_hours}h
          </span>
          <span className="text-muted-foreground"> / {member.available_hours}h</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Progress 
            value={Math.min(100, utilization)} 
            className={cn("h-1.5 w-20", utilization > 100 && "[&>div]:bg-destructive")}
          />
          <Badge className={cn("text-[10px]", status.bg, status.text)}>
            {utilization}%
          </Badge>
        </div>
      </div>

      {/* Time Off Indicator */}
      {member.time_off_hours && member.time_off_hours > 0 && (
        <div className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
          <Calendar className="w-3 h-3" />
          {member.time_off_hours}h off
        </div>
      )}

      {/* Arrow */}
      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </motion.div>
  );
}

export function WorkloadCapacity({ 
  members, 
  summary,
  weekLabel = 'This Week',
  onMemberClick 
}: WorkloadCapacityProps) {
  const [sortBy, setSortBy] = useState<'utilization' | 'hours' | 'name'>('utilization');

  // Calculate summary if not provided
  const calculatedSummary: WorkloadSummary = summary || {
    total_capacity: members.reduce((sum, m) => sum + m.available_hours, 0),
    total_allocated: members.reduce((sum, m) => sum + m.allocated_hours, 0),
    average_utilization: members.length > 0 
      ? Math.round(members.reduce((sum, m) => sum + getUtilization(m.allocated_hours, m.available_hours), 0) / members.length)
      : 0,
    overloaded_members: members.filter(m => getUtilization(m.allocated_hours, m.available_hours) > 100).length,
    underutilized_members: members.filter(m => getUtilization(m.allocated_hours, m.available_hours) < 50).length,
  };

  // Sort members
  const sortedMembers = [...members].sort((a, b) => {
    if (sortBy === 'utilization') {
      return getUtilization(b.allocated_hours, b.available_hours) - getUtilization(a.allocated_hours, a.available_hours);
    }
    if (sortBy === 'hours') {
      return b.allocated_hours - a.allocated_hours;
    }
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Team Workload</h3>
          <Badge variant="outline">{weekLabel}</Badge>
        </div>
        <div className="flex items-center gap-2">
          {['utilization', 'hours', 'name'].map((sort) => (
            <Button
              key={sort}
              variant={sortBy === sort ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 text-xs capitalize"
              onClick={() => setSortBy(sort as typeof sortBy)}
            >
              {sort}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Capacity</p>
                <p className="text-2xl font-bold">{calculatedSummary.total_capacity}h</p>
              </div>
              <Clock className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Allocated</p>
                <p className="text-2xl font-bold">{calculatedSummary.total_allocated}h</p>
              </div>
              <TrendingUp className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Utilization</p>
                <p className={cn(
                  "text-2xl font-bold",
                  calculatedSummary.average_utilization > 100 ? "text-destructive" 
                  : calculatedSummary.average_utilization > 85 ? "text-warning"
                  : "text-success"
                )}>
                  {calculatedSummary.average_utilization}%
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-success/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overloaded</p>
                <p className={cn(
                  "text-2xl font-bold",
                  calculatedSummary.overloaded_members > 0 ? "text-destructive" : "text-foreground"
                )}>
                  {calculatedSummary.overloaded_members}
                </p>
              </div>
              <AlertTriangle className={cn(
                "w-8 h-8",
                calculatedSummary.overloaded_members > 0 ? "text-destructive/40" : "text-muted"
              )} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Members List */}
      <div className="space-y-2">
        {sortedMembers.length > 0 ? (
          sortedMembers.map((member) => (
            <MemberCapacityRow
              key={member.id}
              member={member}
              onClick={() => onMemberClick?.(member.id)}
            />
          ))
        ) : (
          <div className="py-8 text-center">
            <Users className="w-10 h-10 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No team members</p>
          </div>
        )}
      </div>

      {/* Heatmap Preview (Visual) */}
      {members.length > 0 && (
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-3">Capacity Heatmap</h4>
          <div className="flex gap-1">
            {sortedMembers.map((member) => {
              const util = getUtilization(member.allocated_hours, member.available_hours);
              return (
                <div
                  key={member.id}
                  className={cn(
                    "h-8 flex-1 rounded transition-colors cursor-pointer",
                    util > 100 ? "bg-destructive" : util > 85 ? "bg-warning" : util > 50 ? "bg-success" : "bg-muted"
                  )}
                  title={`${member.name}: ${util}%`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1">
            <span>Underutilized</span>
            <span>Optimal</span>
            <span>Near Capacity</span>
            <span>Overloaded</span>
          </div>
        </div>
      )}
    </div>
  );
}
