import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export interface Property {
  id: string;
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
}

interface PropertiesRowProps {
  properties: Property[];
}

export function PropertiesRow({ properties }: PropertiesRowProps) {
  return (
    <ScrollArea className="w-full whitespace-nowrap border-b bg-muted/30">
      <div className="flex w-max space-x-6 p-4">
        {properties.map((prop) => (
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
