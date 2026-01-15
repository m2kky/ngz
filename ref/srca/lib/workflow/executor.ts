import { Edge, Node } from 'reactflow'; // Using reactflow to match store
import { ExecutionResult, NodeStatus } from '@/types/workflow';

// Topological sort to determine execution order
const getExecutionOrder = (nodes: Node[], edges: Edge[]): Node[] => {
  const adj = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  nodes.forEach(node => {
    adj.set(node.id, []);
    inDegree.set(node.id, 0);
  });

  edges.forEach(edge => {
    if (adj.has(edge.source) && inDegree.has(edge.target)) {
      adj.get(edge.source)?.push(edge.target);
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }
  });

  const queue: string[] = [];
  inDegree.forEach((degree, id) => {
    if (degree === 0) queue.push(id);
  });

  const sorted: Node[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    const node = nodes.find(n => n.id === u);
    if (node) sorted.push(node);

    adj.get(u)?.forEach(v => {
      inDegree.set(v, (inDegree.get(v) || 0) - 1);
      if (inDegree.get(v) === 0) queue.push(v);
    });
  }

  return sorted;
};

/**
 * Execute a single node given specific input data.
 * Used for "Unit Test" / Play button on individual nodes.
 */
export const executeNode = async (
  node: Node,
  inputData: any
): Promise<{ success: boolean; output: any; error?: string }> => {
   try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing

      let output = { ...inputData, processedAt: new Date().toISOString(), node: node.data.label };

      // Mock Logic based on node type
      if (node.data.label?.toLowerCase().includes('trigger')) {
         output = { event: 'manual_trigger', timestamp: Date.now() };
      } else if (node.data.label?.toLowerCase().includes('filter')) {
         output.passed = true;
      } else if (node.data.label?.toLowerCase().includes('http')) {
         output.status = 200;
         output.data = { success: true };
      }

      return { success: true, output };
   } catch (err: any) {
      return { success: false, output: null, error: err.message };
   }
}

// Full Flow Execution with Data Passing
export const executeFlow = async (
  nodes: Node[],
  edges: Edge[],
  updateNodeStatus: (nodeId: string, status: NodeStatus) => void
): Promise<ExecutionResult> => {
  const sortedNodes = getExecutionOrder(nodes, edges);
  const logs: string[] = [];
  const outputs: Record<string, any> = {};

  try {
    logs.push('Starting workflow execution...');

    for (const node of sortedNodes) {
      updateNodeStatus(node.id, 'running');
      logs.push(`Executing node: ${node.data.label} (${node.id})`);

      // 1. Gather Inputs from Parent Nodes
      const incomingEdges = edges.filter(e => e.target === node.id);
      const inputData = incomingEdges.reduce((acc, edge) => {
         // Merge outputs from all parent nodes
         return { ...acc, [edge.source]: outputs[edge.source] };
      }, {});

      // 2. Execute Node Logic
      // Simulate API call / processing delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Mock logic with Data Passing
      let output: any = { timestamp: new Date().toISOString() };

      // Pass through previous data if exists
      if (Object.keys(inputData).length > 0) {
         output = { ...output, ...inputData, processedBy: node.id };
      }

      // Specific Logic Mocks
      const label = (node.data.label || '').toLowerCase();

      if (label.includes('trigger')) {
        output = { ...output, source: 'webhook', payload: { id: Math.floor(Math.random() * 1000) } };
      } else if (label.includes('filter')) {
         // Check payload
         const hasPayload = Object.values(inputData).some((d: any) => d.payload);
         output.passed = hasPayload;
         if (!hasPayload) logs.push(`Filter warning: No payload found in inputs.`);
      } else if (label.includes('slack') || label.includes('email')) {
         output.sent = true;
         output.recipient = 'channel-general';
      }

      outputs[node.id] = output;
      updateNodeStatus(node.id, 'success'); // Changed from 'completed' to match NinjaNode status checks
      logs.push(`Completed node: ${node.data.label}`);
    }

    logs.push('Workflow execution finished successfully.');
    return { success: true, logs, outputs };

  } catch (error: any) {
    logs.push(`Error executing flow: ${error.message}`);
    return { success: false, logs, outputs, error: error.message };
  }
};
