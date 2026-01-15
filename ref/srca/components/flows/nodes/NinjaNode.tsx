import React, { memo } from 'react';
import { Handle, Position, NodeProps, useEdges, useNodeId } from 'reactflow';
import {
  Play, Activity, AlertCircle, GripVertical, Loader2, CheckCircle2, XCircle,
  Mail, Clock, Zap, ArrowRightCircle, Plus, Settings, Users, Trash2, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useFlowStore } from '@/stores/flowStore';
import { executeNode } from '@/lib/workflow/executor';

const ICON_MAP: Record<string, any> = {
  Mail, Clock, Zap, ArrowRightCircle, Plus, Settings, Users, Trash2, Calendar, Activity, CheckCircle2
};

export const NinjaNode = memo(({ data, selected, id }: NodeProps) => {
  const edges = useEdges();
  // const nodeId = useNodeId(); // redundant if we use 'id' prop

  // Optimized Selectors to prevent unnecessary re-renders
  const status = useFlowStore(state => state.executionStatus[id]) || 'idle';
  const result = useFlowStore(state => state.executionResults[id]);
  const setExecutionStatus = useFlowStore(state => state.setExecutionStatus);
  const setExecutionResult = useFlowStore(state => state.setExecutionResult);

  // Check connectivity for status dot
  const isConnected = edges.some(edge => edge.source === id || edge.target === id);
  const connectionColor = isConnected ? 'bg-[#39FF14]' : 'bg-slate-600'; // Neon Green if connected
  const connectionGlow = isConnected ? 'shadow-[0_0_8px_#39FF14]' : '';

  // Execution State Styling - "Gen Z" Neon
  let borderClass = "border-slate-800 hover:border-slate-600";
  let glowClass = "";

  if (selected) {
    borderClass = "border-[#39FF14] z-50"; // Neon Green
    glowClass = "shadow-[0_0_20px_rgba(57,255,20,0.4)] scale-105";
  } else if (status === 'running') {
    borderClass = "border-[#00F0FF] z-50"; // Cyber Cyan
    glowClass = "shadow-[0_0_20px_rgba(0,240,255,0.4)] scale-105";
  } else if (status === 'success') {
    borderClass = "border-[#39FF14]";
    glowClass = "shadow-[0_0_10px_rgba(57,255,20,0.2)]";
  } else if (status === 'error') {
    borderClass = "border-[#FF00FF]"; // Magenta Error
    glowClass = "shadow-[0_0_10px_rgba(255,0,255,0.4)]";
  }

  const handlePlayClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    // Unit Test Mode
    setExecutionStatus(id, 'running');
    toast.info("Executing single node...");

    // Mock Input Data
    const inputData = { triggeredBy: 'manual_unit_test' };

    const res = await executeNode({ id, data } as any, inputData);

    if (res.success) {
       setExecutionStatus(id, 'success');
       setExecutionResult(id, { status: 'success', output: res.output, timestamp: new Date().toISOString() });
       toast.success("Node executed successfully");
    } else {
       setExecutionStatus(id, 'error');
       toast.error("Node execution failed");
    }
  };

  // Resolve Icon
  const IconComponent = data.icon && ICON_MAP[data.icon] ? ICON_MAP[data.icon] : Activity;

  return (
    <div
      className={cn(
        "relative w-[280px] rounded-2xl border-2 transition-all duration-300 group bg-[#09090b] backdrop-blur-xl", // Deep dark background
        borderClass,
        glowClass
      )}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-[#09090b] !border-2 !border-[#64748b] hover:!border-[#39FF14] transition-colors"
      />

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className={cn("relative p-2 rounded-lg bg-slate-800/50",
             status === 'running' ? "animate-pulse bg-[#00F0FF]/20 text-[#00F0FF]" :
             status === 'success' ? "bg-[#39FF14]/20 text-[#39FF14]" : "text-slate-400"
          )}>
            {status === 'running' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : status === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : status === 'error' ? (
              <XCircle className="w-5 h-5" />
            ) : (
              <IconComponent className="w-5 h-5" />
            )}
          </div>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-100">{data.label}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${connectionColor} ${connectionGlow} transition-all duration-500`} />
             </div>
             <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{data.subtitle}</span>
          </div>
        </div>

        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-slate-500 hover:text-[#39FF14] hover:bg-[#39FF14]/10 rounded-full opacity-0 group-hover:opacity-100 transition-all"
          onClick={handlePlayClick}
          disabled={status === 'running'}
        >
          <Play className="w-4 h-4 fill-current" />
        </Button>
      </div>

      {/* Body / Content */}
      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 font-medium">
          {data.description || "No description provided."}
        </p>

        {/* Live Data Preview */}
        {(status === 'success' && result) ? (
           <div className="bg-[#000000]/80 rounded-lg p-3 font-mono text-[10px] text-[#39FF14] border border-[#39FF14]/30 overflow-hidden shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
               <div className="flex items-center gap-2 text-[10px] text-slate-500 mb-1 border-b border-slate-800 pb-1">
                 <AlertCircle className="w-3 h-3" />
                 <span>Latest Output</span>
               </div>
               <div className="truncate opacity-90">
                 {JSON.stringify(result.output)}
               </div>
           </div>
        ) : (
           <div className="bg-slate-900/40 rounded-lg p-2 font-mono text-[10px] text-slate-500 border border-slate-800/50 overflow-hidden">
             <span className="opacity-50">Waiting for execution...</span>
           </div>
        )}
      </div>

      {/* Footer / Status Bar */}
      <div className="h-1 w-full bg-slate-900 rounded-b-xl overflow-hidden relative">
          {selected && (
             <div className="absolute inset-0 bg-[#39FF14] animate-pulse w-full opacity-50" />
          )}
          {status === 'running' && (
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00F0FF] to-transparent animate-shimmer w-full" />
          )}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-[#09090b] !border-2 !border-[#64748b] hover:!border-[#39FF14] transition-colors"
      />

      {/* Drag Handle Indicator */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
         <GripVertical className="w-5 h-5 text-slate-700" />
      </div>
    </div>
  );
});

NinjaNode.displayName = "NinjaNode";
