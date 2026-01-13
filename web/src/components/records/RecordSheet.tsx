import { Sheet, SheetContent } from "@/components/ui/sheet";
import { RecordHeader } from "./RecordHeader";
import { PropertiesRow } from "./PropertiesRow";
import { RecordBody } from "./RecordBody";
import { CommentsActivity } from "./CommentsActivity";
import { CheckSquare } from "lucide-react";

interface RecordSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
}

export function RecordSheet({ open, onClose, title }: RecordSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-200 sm:max-w-200 p-0 flex flex-col gap-0 border-l bg-background shadow-2xl overflow-hidden" side="right">
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 pb-0">
            <RecordHeader 
              icon={CheckSquare} 
              title={title} 
              breadcrumbs={["Tasks", "Development", "Ninjawy-123"]}
              onClose={onClose}
            />
          </div>
          <PropertiesRow />
          <RecordBody />
        </div>
        <CommentsActivity />
      </SheetContent>
    </Sheet>
  );
}
