
import { NavigateFunction } from 'react-router-dom';

export interface Tool {
  name: string;
  description: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  execute: (args: any, context: ToolContext) => Promise<string> | string;
}

export interface ToolContext {
  navigate: NavigateFunction;
  showToast: (message: string, type?: 'default' | 'success' | 'error') => void;
}

export const tools: Tool[] = [
  {
    name: 'navigate',
    description: 'Navigate to a specific route in the application. Args: { path: string }',
    execute: async ({ path }, { navigate }) => {
      navigate(path);
      return `Navigated to ${path}`;
    },
  },
  {
    name: 'show_toast',
    description: 'Show a toast notification to the user. Args: { message: string, type: "default" | "success" | "error" }',
    execute: async ({ message, type = 'default' }, { showToast }) => {
      showToast(message, type);
      return `Shown toast: ${message}`;
    },
  },
  {
    name: 'get_current_time',
    description: 'Get the current time.',
    execute: async () => {
      return new Date().toLocaleTimeString();
    },
  },
  // Add more mock tools to demonstrate "scary capabilities"
  {
    name: 'analyze_page',
    description: 'Analyze the current page content.',
    execute: async () => {
      // Mock analysis
      return "I have analyzed the current page. It contains standard dashboard metrics. Performance is optimal.";
    },
  },
  {
    name: 'generate_report',
    description: 'Generate a report for the user. Args: { topic: string }',
    execute: async ({ topic }) => {
      return `Generated a detailed report on ${topic}. (Mock: Report created in background)`;
    }
  }
];

export const findTool = (name: string): Tool | undefined => {
  return tools.find(t => t.name === name);
};
