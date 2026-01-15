import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Mail, Zap } from 'lucide-react';

export const ActionNode = memo(({ data, selected }: any) => {
  return (
    <div className={`w-80 p-4 bg-card/90 backdrop-blur-md rounded-xl border-2 shadow-sm transition-all relative ${selected ? 'border-primary shadow-[0_0_15px_rgba(19,236,91,0.15)]' : 'border-border hover:shadow-md hover:border-primary/50'}`}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-slate-400 !border-2 !border-background" />
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center size-10 rounded-lg bg-primary/20 text-primary shrink-0">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Action</div>
          <h3 className="font-bold text-foreground">{data.label}</h3>
          <p className="text-sm text-muted-foreground mt-1">{data.subtitle}</p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-slate-400 !border-2 !border-background" />
    </div>
  );
});
