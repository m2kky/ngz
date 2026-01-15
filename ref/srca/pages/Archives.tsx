import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Archive, RotateCcw, Trash2, Search, Filter, FolderKanban, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ArchivedItem {
  id: string;
  type: 'task' | 'project';
  title: string;
  archivedAt: string;
  originalProject?: string;
  completedTasks?: number;
  totalTasks?: number;
}

// Archived items will be fetched from tasks/projects with archived=true
// For now, show empty state for new users
const archivedItems: ArchivedItem[] = [];

type FilterType = 'all' | 'tasks' | 'projects';

function ArchivedItemCard({ item, onRestore, onDelete }: { 
  item: ArchivedItem; 
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const isProject = item.type === 'project';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl p-4 flex items-center justify-between group"
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          isProject ? "bg-accent/20" : "bg-info/20"
        )}>
          {isProject ? (
            <FolderKanban className="w-5 h-5 text-accent" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-info" />
          )}
        </div>
        <div>
          <h4 className="font-semibold text-foreground">{item.title}</h4>
          <div className="flex items-center gap-2 text-sm text-foreground-secondary">
            <span>Archived {item.archivedAt}</span>
            {item.originalProject && (
              <>
                <span>•</span>
                <span>from {item.originalProject}</span>
              </>
            )}
            {item.completedTasks && (
              <>
                <span>•</span>
                <span>{item.completedTasks}/{item.totalTasks} tasks</span>
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="outline" size="sm" className="gap-2" onClick={() => onRestore(item.id)}>
          <RotateCcw className="w-4 h-4" />
          Restore
        </Button>
        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onDelete(item.id)}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}

export default function Archives() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<FilterType>('all');
  const [items, setItems] = useState(archivedItems);
  
  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'tasks') return item.type === 'task';
    if (filter === 'projects') return item.type === 'project';
    return true;
  });
  
  const handleRestore = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    // In real app, would restore the item
  };
  
  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Archive className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Archives</h1>
            <p className="text-sm text-foreground-secondary">{items.length} archived items</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-foreground-secondary">
            <Search className="w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search archives..."
              className="bg-transparent border-none outline-none text-sm w-40"
            />
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(['all', 'tasks', 'projects'] as FilterType[]).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize"
          >
            {f}
          </Button>
        ))}
      </div>

      {/* Archived Items */}
      {filteredItems.length > 0 ? (
        <div className="space-y-3">
          {filteredItems.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ArchivedItemCard 
                item={item} 
                onRestore={handleRestore}
                onDelete={handleDelete}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="glass border-border/50">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No archived items</h3>
            <p className="text-foreground-secondary">Items you archive will appear here</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
