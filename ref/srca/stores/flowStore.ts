import { create } from 'zustand';
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from 'reactflow';
import { ExecutionResult, NodeStatus, Flow } from '@/types/workflow';

type FlowState = {
  // Metadata
  flowId: string | null;
  flowName: string;

  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (node: Node) => void;
  updateNodeData: (nodeId: string, data: any) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;

  // Actions
  loadFlow: (flow: Flow) => void;
  setFlowId: (id: string | null) => void;
  setFlowName: (name: string) => void;

  // Execution State
  isExecuting: boolean;
  executionStatus: Record<string, NodeStatus>;
  executionResults: Record<string, any>; // Storing detailed results per node
  setIsExecuting: (isExecuting: boolean) => void;
  setExecutionStatus: (nodeId: string, status: NodeStatus) => void;
  setExecutionResult: (nodeId: string, result: any) => void;
  resetExecution: () => void;
};

export const useFlowStore = create<FlowState>()((set, get) => ({
      // Initial State
      flowId: null,
      flowName: 'Untitled Flow',
      nodes: [],
      edges: [],

      // Execution State Initial Values
      isExecuting: false,
      executionStatus: {},
      executionResults: {},

      onNodesChange: (changes: NodeChange[]) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes),
        });
      },
      onEdgesChange: (changes: EdgeChange[]) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },
      onConnect: (connection: Connection) => {
        set({
          edges: addEdge({ ...connection, type: 'smoothstep', animated: true, markerEnd: { type: MarkerType.ArrowClosed }, style: { strokeWidth: 2 } }, get().edges),
        });
      },
      addNode: (node: Node) => {
        set({
          nodes: [...get().nodes, node],
        });
      },
      updateNodeData: (nodeId: string, data: any) => {
        set({
          nodes: get().nodes.map((node) => {
            if (node.id === nodeId) {
              return { ...node, data: { ...node.data, ...data } };
            }
            return node;
          }),
        });
      },
      setNodes: (nodes: Node[]) => set({ nodes }),
      setEdges: (edges: Edge[]) => set({ edges }),

      // Flow Loading
      loadFlow: (flow: Flow) => {
        set({
          flowId: flow.id,
          flowName: flow.name,
          nodes: flow.nodes || [],
          edges: flow.edges || [],
          executionStatus: {},
          executionResults: {},
          isExecuting: false
        });
      },
      setFlowId: (id) => set({ flowId: id }),
      setFlowName: (name) => set({ flowName: name }),

      // Execution Actions
      setIsExecuting: (isExecuting: boolean) => set({ isExecuting }),
      setExecutionStatus: (nodeId: string, status: NodeStatus) => set((state) => ({
        executionStatus: { ...state.executionStatus, [nodeId]: status }
      })),
      setExecutionResult: (nodeId: string, result: any) => set((state) => ({
        executionResults: { ...state.executionResults, [nodeId]: result }
      })),
      resetExecution: () => set({
        executionStatus: {},
        executionResults: {},
        isExecuting: false
      })
}));
