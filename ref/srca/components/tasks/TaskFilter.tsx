import { useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface TaskFilters {
  priority: string[];
  project: string[];
  status: string[];
}

interface TaskFilterProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
  projects: string[];
}

const priorityOptions = [
  { value: 'urgent', label: 'عاجل', color: 'bg-destructive' },
  { value: 'high', label: 'مرتفع', color: 'bg-warning' },
  { value: 'medium', label: 'متوسط', color: 'bg-primary' },
  { value: 'low', label: 'منخفض', color: 'bg-success' },
];

const statusOptions = [
  { value: 'todo', label: 'للعمل' },
  { value: 'inProgress', label: 'قيد التنفيذ' },
  { value: 'review', label: 'للمراجعة' },
  { value: 'done', label: 'مكتمل' },
];

export function TaskFilter({ filters, onFiltersChange, projects }: TaskFilterProps) {
  const [open, setOpen] = useState(false);

  const toggleFilter = (type: keyof TaskFilters, value: string) => {
    const current = filters[type];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFiltersChange({ ...filters, [type]: updated });
  };

  const clearFilters = () => {
    onFiltersChange({ priority: [], project: [], status: [] });
  };

  const activeFiltersCount = 
    filters.priority.length + filters.project.length + filters.status.length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 relative">
          <Filter className="w-4 h-4" />
          فلتر
          {activeFiltersCount > 0 && (
            <Badge 
              variant="secondary" 
              className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs bg-primary text-primary-foreground"
            >
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 glass p-0" align="end">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-foreground">الفلاتر</h4>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs">
                <X className="w-3 h-3 mr-1" />
                مسح الكل
              </Button>
            )}
          </div>
        </div>

        <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
          {/* Priority */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-muted-foreground">الأولوية</h5>
            <div className="flex flex-wrap gap-2">
              {priorityOptions.map((option) => {
                const isActive = filters.priority.includes(option.value);
                return (
                  <motion.button
                    key={option.value}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleFilter('priority', option.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    )}
                  >
                    <div className={cn("w-2 h-2 rounded-full", option.color)} />
                    {option.label}
                    {isActive && <Check className="w-3 h-3" />}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-muted-foreground">الحالة</h5>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => {
                const isActive = filters.status.includes(option.value);
                return (
                  <motion.button
                    key={option.value}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleFilter('status', option.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    )}
                  >
                    {option.label}
                    {isActive && <Check className="w-3 h-3" />}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Projects */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-muted-foreground">المشروع</h5>
            <div className="flex flex-wrap gap-2">
              {projects.map((project) => {
                const isActive = filters.project.includes(project);
                return (
                  <motion.button
                    key={project}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleFilter('project', project)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    )}
                  >
                    {project}
                    {isActive && <Check className="w-3 h-3" />}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
