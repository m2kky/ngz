import { useState } from 'react';
import { Plus, X, Check, Calendar, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface ChecklistItem {
  id: string;
  title: string;
  is_completed: boolean;
  completed_at?: string;
  assignee_id?: string;
  assignee_name?: string;
  due_date?: string;
  position: number;
  group_name?: string;
}

interface TaskChecklistProps {
  taskId: string;
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  readOnly?: boolean;
}

export function TaskChecklist({ taskId, items, onChange, readOnly = false }: TaskChecklistProps) {
  const [newItemTitle, setNewItemTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const completedCount = items.filter(i => i.is_completed).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;
    
    const newItem: ChecklistItem = {
      id: crypto.randomUUID(),
      title: newItemTitle.trim(),
      is_completed: false,
      position: items.length,
    };
    
    onChange([...items, newItem]);
    setNewItemTitle('');
  };

  const handleToggle = (id: string) => {
    onChange(items.map(item => 
      item.id === id 
        ? { 
            ...item, 
            is_completed: !item.is_completed,
            completed_at: !item.is_completed ? new Date().toISOString() : undefined
          }
        : item
    ));
  };

  const handleDelete = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const handleUpdateTitle = (id: string, title: string) => {
    onChange(items.map(item => 
      item.id === id ? { ...item, title } : item
    ));
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">Checklist</span>
          <span className="text-xs text-muted-foreground">
            {completedCount}/{totalCount}
          </span>
        </div>
        <span className="text-xs font-medium text-primary">{Math.round(progress)}%</span>
      </div>
      
      <Progress value={progress} className="h-2" />

      {/* Checklist Items */}
      <div className="space-y-2">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className={cn(
                "group flex items-center gap-2 p-2 rounded-lg border border-border/50 bg-muted/20",
                "hover:bg-muted/40 transition-colors",
                item.is_completed && "opacity-60"
              )}
            >
              {/* Drag Handle */}
              {!readOnly && (
                <GripVertical className="w-4 h-4 text-muted-foreground/50 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
              
              {/* Checkbox */}
              <Checkbox
                checked={item.is_completed}
                onCheckedChange={() => !readOnly && handleToggle(item.id)}
                disabled={readOnly}
                className="shrink-0"
              />
              
              {/* Title */}
              {editingId === item.id ? (
                <Input
                  autoFocus
                  defaultValue={item.title}
                  className="h-7 text-sm"
                  onBlur={(e) => handleUpdateTitle(item.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleUpdateTitle(item.id, e.currentTarget.value);
                    }
                    if (e.key === 'Escape') {
                      setEditingId(null);
                    }
                  }}
                />
              ) : (
                <span 
                  className={cn(
                    "flex-1 text-sm cursor-pointer",
                    item.is_completed && "line-through text-muted-foreground"
                  )}
                  onClick={() => !readOnly && setEditingId(item.id)}
                >
                  {item.title}
                </span>
              )}
              
              {/* Assignee */}
              {item.assignee_name && (
                <Avatar className="w-5 h-5">
                  <AvatarFallback className="text-[8px] bg-primary/20 text-primary">
                    {item.assignee_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              )}
              
              {/* Due Date */}
              {item.due_date && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.due_date).toLocaleDateString()}
                </span>
              )}
              
              {/* Delete */}
              {!readOnly && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDelete(item.id)}
                >
                  <X className="w-3 h-3 text-destructive" />
                </Button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {items.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Check className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No checklist items yet</p>
          </div>
        )}
      </div>

      {/* Add Item Input */}
      {!readOnly && (
        <div className="flex gap-2">
          <Input
            placeholder="Add new item..."
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
            className="flex-1 h-9 text-sm"
          />
          <Button 
            size="sm" 
            onClick={handleAddItem}
            disabled={!newItemTitle.trim()}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

