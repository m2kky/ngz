import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export type PropertyType = 'text' | 'select' | 'date' | 'custom';

export interface PropertyOption {
  label: string;
  value: string;
  color?: string;
}

export interface Property {
  id: string;
  label: string;
  value: any;
  icon: React.ElementType;
  type?: PropertyType;
  options?: PropertyOption[];
  onUpdate?: (value: any) => void;
  readonly?: boolean;
}

interface PropertiesRowProps {
  properties: Property[];
}

export function PropertiesRow({ properties }: PropertiesRowProps) {
  const renderValue = (prop: Property) => {
    if (prop.readonly) {
      return prop.value;
    }

    switch (prop.type) {
      case 'select':
        return (
          <Select 
            value={typeof prop.value === 'string' ? prop.value : undefined} 
            onValueChange={prop.onUpdate}
          >
            <SelectTrigger className="h-7 px-2 text-xs border-0 bg-transparent hover:bg-muted focus:ring-0 focus:ring-offset-0 w-fit min-w-[100px] shadow-none">
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {prop.options?.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      case 'date':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"ghost"}
                className={cn(
                  "h-7 px-2 text-xs border-0 bg-transparent hover:bg-muted justify-start text-left font-normal w-fit min-w-[100px]",
                  !prop.value && "text-muted-foreground"
                )}
              >
                {prop.value ? format(new Date(prop.value), "MMM d, yyyy") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={prop.value ? new Date(prop.value) : undefined}
                onSelect={(date) => prop.onUpdate && prop.onUpdate(date ? format(date, 'yyyy-MM-dd') : null)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      default:
        return prop.value;
    }
  };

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
              {renderValue(prop)}
            </div>
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
