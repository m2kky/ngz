import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { 
  ListOrdered, Plus, Trash2, GripVertical, Clock, 
  ChevronDown, ChevronUp, Edit2, CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export interface AgendaItem {
  id: string;
  meeting_id: string;
  title: string;
  description?: string;
  duration_minutes: number;
  presenter?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  position: number;
  notes?: string;
}

interface MeetingAgendaProps {
  meetingId: string;
  items: AgendaItem[];
  onChange?: (items: AgendaItem[]) => void;
  readOnly?: boolean;
  showTimer?: boolean;
}

const statusConfig = {
  pending: { color: 'bg-muted text-muted-foreground', label: 'Pending' },
  in_progress: { color: 'bg-primary/20 text-primary', label: 'In Progress' },
  completed: { color: 'bg-success/20 text-success', label: 'Done' },
  skipped: { color: 'bg-warning/20 text-warning', label: 'Skipped' },
};

function AgendaItemRow({ 
  item, 
  onUpdate, 
  onDelete, 
  readOnly,
  isActive 
}: { 
  item: AgendaItem;
  onUpdate: (updates: Partial<AgendaItem>) => void;
  onDelete: () => void;
  readOnly?: boolean;
  isActive?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDuration, setEditDuration] = useState(item.duration_minutes);

  const handleSave = () => {
    onUpdate({ title: editTitle, duration_minutes: editDuration });
    setIsEditing(false);
    toast.success('Agenda item updated');
  };

  const handleStatusChange = (status: AgendaItem['status']) => {
    onUpdate({ status });
  };

  return (
    <motion.div
      layout
      className={cn(
        "border rounded-lg transition-all",
        isActive ? "border-primary bg-primary/5" : "border-border/50 bg-muted/10",
        item.status === 'completed' && "opacity-60"
      )}
    >
      <div className="flex items-center gap-3 p-3">
        {/* Drag Handle */}
        {!readOnly && (
          <div className="cursor-grab text-muted-foreground hover:text-foreground">
            <GripVertical className="w-4 h-4" />
          </div>
        )}

        {/* Status Indicator */}
        <button
          onClick={() => {
            if (readOnly) return;
            const nextStatus = item.status === 'pending' ? 'in_progress' 
              : item.status === 'in_progress' ? 'completed' 
              : 'pending';
            handleStatusChange(nextStatus);
          }}
          className={cn(
            "w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors",
            item.status === 'completed' ? "bg-success text-white" 
              : item.status === 'in_progress' ? "bg-primary text-white"
              : "border-2 border-muted-foreground/50"
          )}
          disabled={readOnly}
        >
          {item.status === 'completed' && <CheckCircle2 className="w-4 h-4" />}
          {item.status === 'in_progress' && <span className="w-2 h-2 bg-white rounded-full animate-pulse" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="h-8"
                placeholder="Agenda item title"
              />
              <Input
                type="number"
                value={editDuration}
                onChange={(e) => setEditDuration(Number(e.target.value))}
                className="h-8 w-16"
                min={1}
              />
              <Button size="sm" className="h-8" onClick={handleSave}>Save</Button>
              <Button size="sm" variant="ghost" className="h-8" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className={cn(
                "font-medium text-sm",
                item.status === 'completed' && "line-through text-muted-foreground"
              )}>
                {item.title}
              </span>
              {item.presenter && (
                <Badge variant="outline" className="text-[10px]">{item.presenter}</Badge>
              )}
            </div>
          )}
        </div>

        {/* Duration */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <Clock className="w-3 h-3" />
          <span>{item.duration_minutes}m</span>
        </div>

        {/* Actions */}
        {!readOnly && !isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={onDelete}>
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}

        {/* Expand */}
        {item.description && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        )}
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-0 ml-10 space-y-2">
              {item.description && (
                <p className="text-sm text-muted-foreground">{item.description}</p>
              )}
              {item.notes && (
                <div className="p-2 rounded bg-muted/30 text-xs">
                  <strong>Notes:</strong> {item.notes}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function MeetingAgenda({ 
  meetingId, 
  items, 
  onChange, 
  readOnly = false,
  showTimer = false 
}: MeetingAgendaProps) {
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDuration, setNewItemDuration] = useState(5);

  // Calculate total duration
  const totalMinutes = items.reduce((sum, item) => sum + item.duration_minutes, 0);
  const completedMinutes = items
    .filter(i => i.status === 'completed')
    .reduce((sum, item) => sum + item.duration_minutes, 0);

  // Find active item
  const activeItem = items.find(i => i.status === 'in_progress');

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;

    const newItem: AgendaItem = {
      id: Date.now().toString(),
      meeting_id: meetingId,
      title: newItemTitle.trim(),
      duration_minutes: newItemDuration,
      status: 'pending',
      position: items.length,
    };

    onChange?.([...items, newItem]);
    setNewItemTitle('');
    setNewItemDuration(5);
    toast.success('Agenda item added');
  };

  const handleUpdateItem = (id: string, updates: Partial<AgendaItem>) => {
    onChange?.(items.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const handleDeleteItem = (id: string) => {
    onChange?.(items.filter(item => item.id !== id));
    toast.success('Agenda item removed');
  };

  const handleReorder = (newOrder: AgendaItem[]) => {
    const updated = newOrder.map((item, index) => ({ ...item, position: index }));
    onChange?.(updated);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListOrdered className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Meeting Agenda</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{items.length} items</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDuration(totalMinutes)}
          </span>
          {items.some(i => i.status === 'completed') && (
            <>
              <span>•</span>
              <span className="text-success">{Math.round((completedMinutes / totalMinutes) * 100)}% done</span>
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {items.length > 0 && (
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-success"
            initial={{ width: 0 }}
            animate={{ width: `${(completedMinutes / totalMinutes) * 100}%` }}
          />
        </div>
      )}

      {/* Agenda Items */}
      {items.length > 0 ? (
        <div className="space-y-2">
          <Reorder.Group values={items} onReorder={handleReorder}>
            {items
              .sort((a, b) => a.position - b.position)
              .map((item) => (
                <Reorder.Item key={item.id} value={item} className="group">
                  <AgendaItemRow
                    item={item}
                    onUpdate={(updates) => handleUpdateItem(item.id, updates)}
                    onDelete={() => handleDeleteItem(item.id)}
                    readOnly={readOnly}
                    isActive={activeItem?.id === item.id}
                  />
                </Reorder.Item>
              ))}
          </Reorder.Group>
        </div>
      ) : (
        <div className="py-6 border border-dashed rounded-xl text-center">
          <ListOrdered className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">No agenda items</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Add items to plan your meeting</p>
        </div>
      )}

      {/* Add Item */}
      {!readOnly && (
        <div className="flex items-center gap-2 pt-2">
          <Input
            placeholder="Add agenda item..."
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
            className="flex-1"
          />
          <Input
            type="number"
            value={newItemDuration}
            onChange={(e) => setNewItemDuration(Number(e.target.value))}
            className="w-16"
            min={1}
            placeholder="Min"
          />
          <Button onClick={handleAddItem} disabled={!newItemTitle.trim()}>
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
      )}
    </div>
  );
}
