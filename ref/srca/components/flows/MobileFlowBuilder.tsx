import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Edit2, CheckCircle2, Zap, Mail, AlertTriangle, ChevronRight, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// Simple steps for mobile list view
const initialSteps = [
  { id: '1', type: 'trigger', title: 'Every Monday', subtitle: '9:00 AM', icon: Zap, color: 'text-blue-500 bg-blue-500/10' },
  { id: '2', type: 'action', title: 'Send Email', subtitle: 'Report to Client', icon: Mail, color: 'text-green-500 bg-green-500/10' },
];

interface MobileFlowBuilderProps {
  initialFlow?: any;
  onBack: () => void;
}

export default function MobileFlowBuilder({ initialFlow, onBack }: MobileFlowBuilderProps) {
  const [steps, setSteps] = useState(initialSteps);
  const [flowName, setFlowName] = useState('Client Weekly Report');
  const [isActive, setIsActive] = useState(true);

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark overflow-hidden relative">
       {/* Sticky Header */}
       <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-background/95 backdrop-blur-md border-b border-border/10">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
             <ArrowLeft className="w-6 h-6" />
          </Button>
          <h2 className="text-lg font-bold">Edit Flow</h2>
          <Button variant="ghost" size="icon" className="text-destructive rounded-full">
             <Trash2 className="w-5 h-5" />
          </Button>
       </header>

       {/* Main Content */}
       <div className="flex-1 overflow-y-auto pb-24 px-4 pt-4 space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Flow Name</label>
             <Input 
                value={flowName} 
                onChange={(e) => setFlowName(e.target.value)}
                className="text-lg font-bold border-none bg-card px-4 h-12" 
             />
          </div>

          {/* Active Toggle */}
          <div className="bg-card rounded-xl p-4 flex items-center justify-between shadow-sm border border-border/10">
             <div>
                <p className="font-bold">Flow Active</p>
                <p className="text-xs text-muted-foreground">Turn off to pause automation</p>
             </div>
             <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <div className="h-px bg-border/10 my-4" />

          {/* Flow Timeline */}
          <div className="relative pl-4">
             {/* Vertical Line */}
             <div className="absolute left-[29px] top-6 bottom-0 w-0.5 bg-border/20 z-0" />

             {/* Steps */}
             <div className="space-y-6 relative z-10">
                {steps.map((step, i) => (
                   <div key={step.id} className="relative">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 pl-14">{step.type}</p>
                      
                      <div className="flex gap-4 items-start">
                         <div className={cn("flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-4 border-background z-10", step.color)}>
                            <step.icon className="w-5 h-5" />
                         </div>
                         
                         <div className="flex-1 bg-card rounded-xl p-4 border border-border/10 shadow-sm relative group active:scale-[0.98] transition-all">
                             <div className="flex justify-between items-start mb-1">
                                <span className={cn("text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-background/50", step.color.split(' ')[0])}>
                                   {step.title.split(' ')[0]}
                                </span>
                                <Edit2 className="w-4 h-4 text-muted-foreground" />
                             </div>
                             <h4 className="font-bold text-base">{step.title}</h4>
                             <p className="text-sm text-muted-foreground">{step.subtitle}</p>
                         </div>
                      </div>
                   </div>
                ))}

                 {/* Add Step */}
                 <div className="pl-[2px]">
                    <button className="flex items-center gap-3 group mt-2">
                       <div className="w-10 h-10 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center ml-0.5 text-muted-foreground group-hover:border-primary group-hover:text-primary transition-colors bg-background">
                          <Plus className="w-5 h-5" />
                       </div>
                       <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">Add step</span>
                    </button>
                 </div>
             </div>
          </div>
       </div>

       {/* Sticky Footer */}
       <div className="absolute bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-md border-t border-border/10 z-20">
          <Button className="w-full h-12 text-base font-bold rounded-xl shadow-lg shadow-primary/20 bg-primary text-black hover:bg-primary/90">
             <CheckCircle2 className="w-5 h-5 mr-2" />
             Update Flow
          </Button>
       </div>
    </div>
  );
}
