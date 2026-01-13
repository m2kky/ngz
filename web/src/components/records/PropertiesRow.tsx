import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { User, Calendar, Tag, AlertCircle } from "lucide-react";

interface Property {
  id: string;
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
}

const mockProperties: Property[] = [
  { id: 'status', label: 'Status', value: <span className="px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-600 text-xs font-medium">In Progress</span>, icon: AlertCircle },
  { id: 'owner', label: 'Owner', value: <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-blue-500" /><span className="text-sm">Ahmed</span></div>, icon: User },
  { id: 'due_date', label: 'Due Date', value: <span className="text-sm">Oct 24, 2024</span>, icon: Calendar },
  { id: 'priority', label: 'Priority', value: <span className="text-sm">High</span>, icon: Tag },
];

export function PropertiesRow() {
  return (
    <ScrollArea className="w-full whitespace-nowrap border-b bg-muted/30">
      <div className="flex w-max space-x-6 p-4">
        {mockProperties.map((prop) => (
          <div key={prop.id} className="flex flex-col gap-1 min-w-25">
            <div className="flex items-center gap-2 text-muted-foreground">
              <prop.icon className="h-3.5 w-3.5" />
              <span className="text-xs font-medium uppercase tracking-wider">{prop.label}</span>
            </div>
            <div className="h-8 flex items-center">
              {prop.value}
            </div>
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
