import { useState } from 'react';
import { Plus, Zap, Bolt, Rocket, Clock, ArrowRight, Edit2, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Workflow } from './types';

interface DesktopNinjaFlowsProps {
  workflows: Workflow[];
  filter: 'all' | 'active' | 'drafts';
  setFilter: (f: 'all' | 'active' | 'drafts') => void;
  handleCreateFlow: () => void;
  handleEditFlow: (flow: Workflow) => void;
  toggleStatus: (id: string) => void;
}

export const DesktopNinjaFlows = ({ 
  workflows, filter, setFilter, handleCreateFlow, handleEditFlow, toggleStatus 
}: DesktopNinjaFlowsProps) => {

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark overflow-hidden relative">
      {/* Desktop Header */}
      <header className="flex items-center justify-between p-8 pb-2 shrink-0 z-20 border-b border-border/40">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground text-gradient">Ninja Flows</h1>
          <p className="text-base text-muted-foreground mt-1">Automate your workflow with powerful triggers</p>
        </div>
        <Button
          onClick={handleCreateFlow}
          className="group flex items-center gap-2 bg-primary hover:bg-primary/90 text-black shadow-glow font-bold px-6 py-6 rounded-full text-base"
        >
          <Plus className="w-5 h-5" />
          <span>New Flow</span>
        </Button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-24 space-y-8 p-8">
         {/* Stats */}
         <div className="grid grid-cols-3 gap-6">
            <div className="bg-card/50 glass border border-white/5 p-6 rounded-2xl shadow-sm relative overflow-hidden group hover:border-primary/20 transition-all">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <Bolt className="w-12 h-12" />
               </div>
               <p className="text-muted-foreground text-sm font-semibold mb-1">Active Flows</p>
               <p className="text-4xl font-bold tracking-tight">{workflows.filter(w => w.status === 'active').length}</p>
            </div>
             <div className="bg-card/50 glass border border-white/5 p-6 rounded-2xl shadow-sm relative overflow-hidden group hover:border-primary/20 transition-all">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <Rocket className="w-12 h-12" />
               </div>
               <p className="text-muted-foreground text-sm font-semibold mb-1">Total Runs</p>
               <p className="text-4xl font-bold tracking-tight text-primary">
                 {workflows.reduce((acc, curr) => acc + curr.runsMonth, 0).toLocaleString()}
               </p>
            </div>
         </div>

        {/* Filters */}
        <div className="bg-muted/50 p-1 rounded-full flex gap-1 w-fit">
            {(['all', 'active', 'drafts'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "py-2 px-6 rounded-full text-sm font-bold transition-all",
                  filter === f
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {workflows
            .filter(w => filter === 'all' || (filter === 'active' ? w.status === 'active' : w.status !== 'active'))
            .map((workflow, index) => (
              <motion.div
                key={workflow.id}
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: index * 0.05 }}
                 className="group relative bg-card/40 glass hover:bg-card/60 border border-white/5 rounded-2xl shadow-sm transition-all hover:border-primary/30 hover:shadow-[0_0_20px_rgba(0,0,0,0.2)] flex flex-col cursor-pointer"
                 onClick={() => handleEditFlow(workflow)}
               >
                 <div className="p-6 flex-1">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6">
                       <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                             <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{workflow.name}</h3>
                             <div className={cn("w-2 h-2 rounded-full shadow-[0_0_8px]", workflow.status === 'active' ? "bg-primary shadow-primary" : "bg-yellow-500 shadow-yellow-500")} />
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-1">{workflow.description}</p>
                       </div>
                       
                       <div onClick={(e) => e.stopPropagation()}>
                          <Switch 
                             checked={workflow.status === 'active'} 
                             onCheckedChange={() => toggleStatus(workflow.id)} 
                             className="data-[state=checked]:bg-primary"
                          />
                       </div>
                    </div>

                    {/* Mini Flow Visualization */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-black/20 border border-white/5 mb-4 group-hover:bg-black/30 transition-colors">
                       <div className="flex items-center gap-3 flex-1">
                          <div className="size-10 rounded-lg bg-card border border-white/10 flex items-center justify-center text-orange-400">
                             <Zap className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col min-w-0">
                             <span className="text-[10px] text-muted-foreground uppercase font-bold">Trigger</span>
                             <span className="text-sm font-medium truncate">{workflow.trigger}</span>
                          </div>
                       </div>
                       
                       <div className="text-muted-foreground/50">
                          <ArrowRight className="w-5 h-5" />
                       </div>

                       <div className="flex items-center gap-3 flex-1 justify-end text-right">
                          <div className="flex flex-col min-w-0">
                             <span className="text-[10px] text-muted-foreground uppercase font-bold">Action</span>
                             <span className="text-sm font-medium truncate">Notify</span>
                          </div>
                          <div className="size-10 rounded-lg bg-card border border-white/10 flex items-center justify-center text-purple-400">
                             <Bolt className="w-5 h-5" />
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Footer Stats */}
                 <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between bg-white/5 rounded-b-2xl">
                    <div className="flex gap-4">
                       <div className="flex flex-col">
                          <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Last Run</span>
                          <span className="text-xs font-mono">{workflow.lastRun}</span>
                       </div>
                       <div className="flex flex-col border-l border-white/10 pl-4">
                          <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Runs</span>
                          <span className="text-xs font-mono">{workflow.runsMonth}</span>
                       </div>
                    </div>
                    
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                       <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-foreground">
                          <Edit2 className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-foreground">
                          <MoreVertical className="w-4 h-4" />
                       </Button>
                    </div>
                 </div>
               </motion.div>
             ))}
             
             {/* Add New Logic */}
             <motion.div 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleCreateFlow}
               className="border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-8 gap-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors group min-h-[280px]"
             >
                <div className="w-16 h-16 rounded-full bg-card border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary transition-all shadow-sm">
                   <Plus className="w-8 h-8" />
                </div>
                <div className="text-center">
                   <h3 className="font-bold text-lg group-hover:text-primary transition-colors">New Automation</h3>
                   <p className="text-sm text-muted-foreground">Or start from a template</p>
                </div>
             </motion.div>
          </div>
      </div>
    </div>
  );
};
