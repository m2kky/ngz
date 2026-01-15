import { Plus, Bolt, Search, History, PersonStanding, FileText, Bell, Package2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Workflow } from './types';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

interface MobileNinjaFlowsProps {
  workflows: Workflow[];
  filter: 'all' | 'active' | 'drafts';
  setFilter: (f: 'all' | 'active' | 'drafts') => void;
  handleCreateFlow: () => void;
  handleEditFlow: (flow: Workflow) => void;
  toggleStatus: (id: string) => void;
}

export const MobileNinjaFlows = ({ 
  workflows, filter, setFilter, handleCreateFlow, handleEditFlow, toggleStatus 
}: MobileNinjaFlowsProps) => {

  // Simulate icon mapping based on flow name or trigger for demo
  const getIcon = (name: string) => {
    if (name.includes('Client')) return <PersonStanding className="w-6 h-6" />;
    if (name.includes('Report')) return <FileText className="w-6 h-6" />;
    if (name.includes('Notification')) return <Bell className="w-6 h-6" />;
    if (name.includes('Inventory')) return <Package2 className="w-6 h-6" />;
    return <Bolt className="w-6 h-6" />;
  };

  const getColor = (name: string) => {
    if (name.includes('Client')) return 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300';
    if (name.includes('Report')) return 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400';
    if (name.includes('Notification')) return 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300';
    if (name.includes('Inventory')) return 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-300';
    return 'bg-primary/20 text-primary';
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark overflow-hidden relative w-full">
      {/* Mobile Header (Sticky) */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md pt-safe-top pb-2 px-4 border-b border-border/10">
         <div className="flex items-center justify-between py-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Automations</h1>
            <button 
              onClick={handleCreateFlow}
              className="group flex items-center justify-center w-10 h-10 rounded-full bg-primary/20 hover:bg-primary/30 active:scale-95 transition-all"
            >
               <Plus className="w-6 h-6 text-primary" />
            </button>
         </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-6">
         {/* Search */}
         <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <input 
               className="block w-full pl-10 pr-3 py-3 border-none rounded-xl bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
               placeholder="Search flows or triggers..."
            />
         </div>

         {/* Stats */}
         <div className="grid grid-cols-2 gap-3">
            <div className="bg-card p-3 rounded-xl border border-border/10">
               <div className="flex items-center gap-2 mb-1">
                  <Bolt className="w-5 h-5 text-primary" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active</span>
               </div>
               <p className="text-2xl font-bold">{workflows.filter(w => w.status === 'active').length}</p>
            </div>
            <div className="bg-card p-3 rounded-xl border border-border/10">
               <div className="flex items-center gap-2 mb-1">
                  <History className="w-5 h-5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Runs Today</span>
               </div>
               <p className="text-2xl font-bold">1,042</p>
            </div>
         </div>

         {/* List Header */}
         <div className="flex justify-between items-end">
             <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-1">All Workflows</h3>
             <button className="text-xs font-medium text-primary">Sort by Date</button>
         </div>

         {/* List Items */}
         <div className="space-y-4">
            {workflows.map((flow, i) => (
               <motion.article 
                 key={flow.id}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: i * 0.05 }}
                 className="bg-card rounded-xl p-4 shadow-sm border border-border/10 transition-colors"
                 onClick={() => handleEditFlow(flow)}
               >
                  <div className="flex items-start justify-between gap-4">
                     <div className="flex gap-3 overflow-hidden">
                        <div className={cn("flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center", getColor(flow.name))}>
                           {getIcon(flow.name)}
                        </div>
                        <div className="flex flex-col min-w-0">
                           <h3 className="text-base font-bold truncate">{flow.name}</h3>
                           <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{flow.description}</p>
                        </div>
                     </div>
                     <div className="flex-shrink-0 pt-1" onClick={(e) => e.stopPropagation()}>
                        <Switch checked={flow.status === 'active'} onCheckedChange={() => toggleStatus(flow.id)} />
                     </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/10 flex items-center gap-4">
                     <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">{flow.lastRun}</span>
                     </div>
                     <div className="flex items-center gap-1.5">
                        <History className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">{flow.runsMonth} runs</span>
                     </div>
                  </div>
               </motion.article>
            ))}
         </div>
         
         <div className="h-6"></div>
      </div>

       {/* Bottom Navigation Simulated (since this is nested in app layout, it might duplicate, but user design requested it) */}
       {/* Usually the main AppLayout handles this, but for strict adherence to Stitch Design Mobile Preview, we ensure structure is simple. */}
    </div>
  );
};
