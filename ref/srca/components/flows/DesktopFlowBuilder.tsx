import React, { useRef, useCallback, useState, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  MiniMap,
  useReactFlow,
  Panel,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useFlowStore } from '@/stores/flowStore';
import { NinjaNode } from '@/components/flows/nodes/NinjaNode';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft, Save, Play, Plus, X, Mail, Users, Trash2,
  CheckCircle2, Settings, Zap, ArrowRightCircle, Clock,
  GripVertical, Search, Paperclip, Loader2, Code
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { executeFlow } from '@/lib/workflow/executor';
import { useQuery, useMutation } from '@tanstack/react-query';
import { flowService } from '@/lib/api/flows';
import { useNavigate } from 'react-router-dom';

// Register node types
const nodeTypes = {
  ninjaNode: NinjaNode,
};

interface DesktopFlowBuilderProps {
  initialFlow?: any;
  flowId?: string;
  onBack: () => void;
}

// Sidebar Draggable Item Component
const SidebarItem = ({ type, label, subtitle, iconName, icon: Icon, colorClass }: { type: string, label: string, subtitle: string, iconName: string, icon: any, colorClass: string }) => {
  const onDragStart = (event: React.DragEvent, nodeType: string, nodeLabel: string, nodeSubtitle: string, nodeIcon: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow-label', nodeLabel);
    event.dataTransfer.setData('application/reactflow-subtitle', nodeSubtitle);
    event.dataTransfer.setData('application/reactflow-icon', nodeIcon);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="group flex items-start gap-3 p-3 bg-slate-900/40 border border-slate-800 rounded-xl cursor-grab hover:border-primary/50 hover:bg-slate-800/60 transition-all hover:shadow-[0_0_15px_rgba(var(--primary),0.1)]"
      onDragStart={(event) => onDragStart(event, type, label, subtitle, iconName)}
      draggable
    >
      <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10 group-hover:scale-110 transition-transform`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold text-slate-200">{label}</span>
        <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{subtitle}</span>
      </div>
      <GripVertical className="w-4 h-4 text-slate-700 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

// Flow Wrapper Component to access ReactFlow hooks
const FlowEditor = ({ initialFlow, flowId, onBack }: DesktopFlowBuilderProps) => {
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const {
    nodes, edges, onNodesChange, onEdgesChange, onConnect,
    addNode, setNodes, setEdges, updateNodeData,
    // Execution Actions
    setIsExecuting, setExecutionStatus, setExecutionResult, resetExecution, executionResults, isExecuting,
    // Flow State
    loadFlow, flowName, setFlowName
  } = useFlowStore();
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Fetch Flow Data
  const { data: fetchedFlow, isLoading: isFlowLoading } = useQuery({
    queryKey: ['flow', flowId],
    queryFn: () => flowService.getFlow(flowId!),
    enabled: !!flowId && flowId !== 'new',
  });

  // Load flow into store
  useEffect(() => {
    if (fetchedFlow) {
      loadFlow(fetchedFlow);
    } else if (initialFlow && !flowId) {
      loadFlow({
        id: 'temp',
        user_id: 'temp',
        name: initialFlow.name || 'Untitled Flow',
        nodes: initialFlow.nodes || [],
        edges: initialFlow.edges || [],
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  }, [fetchedFlow, initialFlow, flowId, loadFlow]);

  // Save Mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const { nodes, edges, flowName } = useFlowStore.getState();
      const flowData = { nodes, edges, name: flowName };

      if (flowId && flowId !== 'new') {
        return flowService.updateFlow(flowId, flowData);
      } else {
         return flowService.createFlow(flowData);
      }
    },
    onSuccess: (data) => {
       toast.success("Flow saved successfully");
       if (!flowId || flowId === 'new') {
          if (data?.id) {
            navigate(`/flows/${data.id}`);
          }
       }
    },
    onError: (err) => {
       toast.error("Failed to save flow: " + err.message);
    }
  });

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow'); // e.g. 'ninjaNode'
      const label = event.dataTransfer.getData('application/reactflow-label');
      const subtitle = event.dataTransfer.getData('application/reactflow-subtitle');
      const icon = event.dataTransfer.getData('application/reactflow-icon');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node_${Date.now()}`,
        type: 'ninjaNode', // Always use our custom node
        position,
        data: {
          label: label,
          subtitle: subtitle,
          icon: icon,
          status: 'inactive',
          description: `Configured to trigger on ${label}`
        },
      };

      addNode(newNode);
    },
    [reactFlowInstance, addNode],
  );

  const onNodeClick = (_: React.MouseEvent, node: any) => {
    setSelectedNodeId(node.id);
  };

  const onPaneClick = () => {
    setSelectedNodeId(null);
  }

  const handleSave = () => {
    saveMutation.mutate();
  };

  const handleExecute = async () => {
    if (nodes.length === 0) {
      toast.error("Add nodes to execute.");
      return;
    }

    resetExecution();
    setIsExecuting(true);

    // Set all nodes to 'pending' initially (or running if we want to show immediate action)
    nodes.forEach(n => setExecutionStatus(n.id, 'pending'));

    // Set first node to running for visual feedback
    if(nodes.length > 0) setExecutionStatus(nodes[0].id, 'running');

    try {
      // Pass the status updater to the executor so it updates the UI in real-time
      const response = await executeFlow(nodes, edges, (nodeId, status) => {
         setExecutionStatus(nodeId, status);
      });

      if (response.success) {
        // Update results store with outputs
        Object.entries(response.outputs).forEach(([nodeId, output]) => {
           setExecutionResult(nodeId, {
             status: 'success',
             output: output,
             timestamp: new Date().toISOString()
           });
        });

        toast.success("Workflow execution completed successfully.");
      } else {
        toast.error("Workflow failed: " + response.error);
      }
    } catch (error: any) {
      toast.error("Execution error: " + error.message);
    } finally {
      setIsExecuting(false);
    }
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const selectedNodeResult = selectedNodeId ? executionResults[selectedNodeId] : null;

  if (isFlowLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-full bg-slate-950 text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading Flow...
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-slate-950 text-slate-100 font-sans overflow-hidden relative">

      {/* FLOATING HEADER CONTROLS */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3">
         <Button
            variant="outline"
            size="icon"
            onClick={onBack}
            className="bg-slate-900/50 backdrop-blur-md border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
         >
            <ArrowLeft className="w-5 h-5" />
         </Button>
         <div className="flex flex-col bg-slate-900/50 backdrop-blur-md px-4 py-1.5 rounded-lg border border-slate-800">
             <div className="flex items-center gap-2">
                 <h2 className="text-sm font-bold text-slate-200">
                    {flowName || initialFlow?.name || 'Untitled Ninja Flow'}
                 </h2>
                 <Badge variant="outline" className="border-primary/50 text-primary bg-primary/10 text-[10px] px-1.5 py-0 h-4">BETA</Badge>
             </div>
         </div>
      </div>

      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
         {/* Status Indicator */}
         <div className="flex items-center gap-2 mr-2 bg-slate-900/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 text-[10px] text-slate-400">
             <div className={cn("w-2 h-2 rounded-full", saveMutation.isSuccess ? "bg-green-500" : saveMutation.isPending ? "bg-yellow-500 animate-pulse" : "bg-slate-600")} />
             <span>{saveMutation.isPending ? "Saving..." : saveMutation.isSuccess ? "Saved" : "Ready"}</span>
         </div>

         <Button
             variant="outline"
             className="gap-2 border-slate-700 bg-slate-900/80 backdrop-blur-md hover:bg-slate-800 text-slate-300 shadow-lg"
             onClick={handleSave}
             disabled={isExecuting || saveMutation.isPending}
         >
             {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
             Save
         </Button>
         <Button
             className="gap-2 bg-primary/90 backdrop-blur-md text-primary-foreground hover:bg-primary shadow-[0_0_20px_rgba(var(--primary),0.3)] transition-all hover:scale-105"
             onClick={handleExecute}
             disabled={isExecuting}
         >
             {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
             Execute Flow
         </Button>
      </div>

      {/* MAIN WORKSPACE - Full Screen */}
      <div className="absolute inset-0 z-0">
         <ReactFlow
             nodes={nodes}
             edges={edges}
             onNodesChange={onNodesChange}
             onEdgesChange={onEdgesChange}
             onConnect={onConnect}
             onNodeClick={onNodeClick}
             onPaneClick={onPaneClick}
             onInit={setReactFlowInstance}
             onDrop={onDrop}
             onDragOver={onDragOver}
             nodeTypes={nodeTypes}
             defaultEdgeOptions={{
               type: 'smoothstep',
               animated: true,
               style: { strokeWidth: 2, stroke: '#64748b' },
               markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' }
             }}
             connectionLineType="smoothstep"
             connectionLineStyle={{ stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
             fitView
             className="bg-slate-950"
           >
             <Background color="#334155" gap={20} size={1} variant="dots" />

             {/* Custom Controls Position */}
             <Panel position="bottom-left" className="ml-[300px] mb-4 flex gap-2">
                 {/* MiniMap could go here, or custom zoom buttons */}
             </Panel>

             <Controls className="!bg-slate-900/80 !border-slate-800 !fill-slate-400 !shadow-xl !backdrop-blur-md rounded-lg overflow-hidden [&>button]:!border-slate-800 [&>button:hover]:!bg-slate-800 [&>button:hover]:!fill-white" />
             <MiniMap
               className="!bg-slate-900/80 !border-slate-800 !rounded-lg !shadow-xl !backdrop-blur-md"
               maskColor="rgba(2, 6, 23, 0.7)"
               nodeColor={() => '#3b82f6'}
             />
           </ReactFlow>
      </div>

        {/* LEFT SIDEBAR (Floating Glass) */}
        <aside className="absolute left-4 top-20 bottom-4 w-72 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl z-40 flex flex-col shadow-2xl overflow-hidden pointer-events-auto">
           <div className="p-4 border-b border-slate-800/50 bg-slate-900/50">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                 <Input
                    placeholder="Search nodes..."
                    className="pl-9 bg-slate-950/50 border-slate-800 focus:border-primary/50 text-sm h-9"
                 />
              </div>
           </div>

           <ScrollArea className="flex-1">
             <div className="p-4 space-y-6">

               {/* TRIGGERS */}
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1 border-b border-slate-800/50 pb-2">System Triggers</h4>
                  
                  {/* Task Events */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Task Events</p>
                     <SidebarItem type="ninjaNode" label="Status Changed" subtitle="Event" iconName="Zap" icon={Zap} colorClass="text-yellow-400" />
                     <SidebarItem type="ninjaNode" label="Priority Updated" subtitle="Event" iconName="ArrowRightCircle" icon={ArrowRightCircle} colorClass="text-orange-400" />
                     <SidebarItem type="ninjaNode" label="Task Overdue" subtitle="Time" iconName="Clock" icon={Clock} colorClass="text-red-400" />
                     <SidebarItem type="ninjaNode" label="New Comment" subtitle="Social" iconName="Mail" icon={Mail} colorClass="text-blue-400" />
                  </div>

                  {/* Project Events */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Project Events</p>
                     <SidebarItem type="ninjaNode" label="Project Created" subtitle="Event" iconName="Plus" icon={Plus} colorClass="text-emerald-400" />
                     <SidebarItem type="ninjaNode" label="Milestone Reached" subtitle="Progress" iconName="CheckCircle2" icon={CheckCircle2} colorClass="text-purple-400" />
                  </div>

                  {/* Time & Meetings */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Time & Meetings</p>
                     <SidebarItem type="ninjaNode" label="Meeting Scheduled" subtitle="Event" iconName="Users" icon={Users} colorClass="text-indigo-400" />
                     <SidebarItem type="ninjaNode" label="Meeting Starting" subtitle="Time" iconName="Clock" icon={Clock} colorClass="text-pink-400" />
                  </div>
               </div>

               {/* ACTIONS */}
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1 border-b border-slate-800/50 pb-2">System Actions</h4>

                  {/* Task Operations */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Task Operations</p>
                     <SidebarItem type="ninjaNode" label="Create Task" subtitle="Operation" iconName="Plus" icon={Plus} colorClass="text-emerald-400" />
                     <SidebarItem type="ninjaNode" label="Update Status" subtitle="Operation" iconName="ArrowRightCircle" icon={ArrowRightCircle} colorClass="text-blue-400" />
                     <SidebarItem type="ninjaNode" label="Set Due Date" subtitle="Operation" iconName="Clock" icon={Clock} colorClass="text-orange-400" />
                     <SidebarItem type="ninjaNode" label="Start Timer" subtitle="Time" iconName="Settings" icon={Settings} colorClass="text-cyan-400" />
                  </div>

                  {/* Project Operations */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Project Operations</p>
                     <SidebarItem type="ninjaNode" label="Create Project" subtitle="Operation" iconName="Plus" icon={Plus} colorClass="text-purple-400" />
                     <SidebarItem type="ninjaNode" label="Update Health" subtitle="Metric" iconName="Zap" icon={Zap} colorClass="text-red-400" />
                     <SidebarItem type="ninjaNode" label="Archive Project" subtitle="Operation" iconName="Trash2" icon={Trash2} colorClass="text-slate-400" />
                  </div>

                  {/* Notifications */}
                  <div className="space-y-2">
                     <p className="text-[10px] font-bold text-slate-400/70 uppercase pl-1">Notifications</p>
                     <SidebarItem type="ninjaNode" label="Send In-App" subtitle="Notify" iconName="Mail" icon={Mail} colorClass="text-blue-400" />
                     <SidebarItem type="ninjaNode" label="Push Notification" subtitle="Notify" iconName="Zap" icon={Zap} colorClass="text-yellow-400" />
                  </div>
               </div>

             </div>
           </ScrollArea>
        </aside>

        {/* RIGHT CONFIG SIDEBAR (Animate Presence) */}
        <AnimatePresence mode="wait">
           {selectedNode && (
             <motion.aside
               initial={{ x: 400, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               exit={{ x: 400, opacity: 0 }}
               transition={{ type: "spring", stiffness: 300, damping: 30 }}
               className="absolute right-4 top-20 bottom-4 w-[400px] bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl z-40 shadow-2xl flex flex-col overflow-hidden"
             >
                <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                   <div>
                      <h3 className="text-base font-bold text-white">Configuration</h3>
                      <p className="text-xs text-slate-400">Edit node properties</p>
                   </div>
                   <Button variant="ghost" size="icon" onClick={() => setSelectedNodeId(null)} className="hover:bg-slate-800 text-slate-400">
                      <X className="w-4 h-4" />
                   </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Label</label>
                      <Input
                        value={selectedNode.data.label}
                        className="bg-slate-950 border-slate-800 focus:border-primary"
                        onChange={(e) => {
                           updateNodeData(selectedNode.id, { label: e.target.value });
                        }}
                      />
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Description</label>
                      <textarea
                        className="w-full min-h-[100px] p-3 rounded-md bg-slate-950 border border-slate-800 focus:ring-1 focus:ring-primary focus:outline-none text-sm leading-relaxed resize-none text-slate-200"
                        value={selectedNode.data.description}
                        onChange={(e) => {
                           updateNodeData(selectedNode.id, { description: e.target.value });
                        }}
                      />
                   </div>

                   {/* DEBUG OUTPUT PANEL */}
                   {selectedNodeResult && (
                      <div className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                           <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                              <Code className="w-3 h-3" /> Execution Output
                           </label>
                           <Badge
                              variant="outline"
                              className={cn("text-[10px]",
                                 selectedNodeResult.status === 'success' ? "border-green-500 text-green-500" : "border-red-500 text-red-500"
                              )}
                           >
                              {selectedNodeResult.status.toUpperCase()}
                           </Badge>
                        </div>
                        <div className="bg-black/50 rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-x-auto relative group">
                           <pre className="text-slate-300">
                              {JSON.stringify(selectedNodeResult.output, null, 2)}
                           </pre>
                           <Button
                              variant="ghost"
                              size="sm"
                              className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 hover:bg-slate-700"
                              onClick={() => {
                                 navigator.clipboard.writeText(JSON.stringify(selectedNodeResult.output, null, 2));
                                 toast.success("Copied to clipboard");
                              }}
                           >
                              <Paperclip className="w-3 h-3" />
                           </Button>
                        </div>
                        <p className="text-[10px] text-slate-500 text-right">
                           Executed at {new Date(selectedNodeResult.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                   )}

                   {/* Example Inputs based on type */}
                   <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-3">
                      <div className="flex items-center gap-2 text-primary text-sm font-bold">
                         <Settings className="w-4 h-4" />
                         <span>Node Settings</span>
                      </div>
                      <div className="space-y-2">
                         <label className="text-xs text-slate-500">API Key (Mock)</label>
                         <Input type="password" value="****************" disabled className="bg-slate-900 border-slate-800 h-8 text-xs" />
                      </div>
                   </div>
                </div>

                <div className="p-5 border-t border-slate-800 bg-slate-900/50 flex gap-3">
                   <Button
                      variant="destructive"
                      className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20"
                      onClick={() => {
                        const confirm = window.confirm("Delete this node?");
                        if (confirm) {
                           setNodes(nodes.filter(n => n.id !== selectedNode.id));
                           setEdges(edges.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
                           setSelectedNodeId(null);
                           toast.success("Node deleted");
                        }
                      }}
                   >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                   </Button>
                   <Button className="flex-[2] bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => { toast.success("Configuration saved"); setSelectedNodeId(null); }}>
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Done
                   </Button>
                </div>
             </motion.aside>
           )}
        </AnimatePresence>

    </div>
  );
}

// Main Wrapper for Provider
export default function DesktopFlowBuilder(props: DesktopFlowBuilderProps) {
   return (
      <ReactFlowProvider>
         <FlowEditor {...props} />
      </ReactFlowProvider>
   )
}
