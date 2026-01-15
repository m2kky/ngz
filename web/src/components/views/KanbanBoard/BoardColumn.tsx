import { useDroppable } from "@dnd-kit/core";
import type { Task } from "@/features/tasks/types";
import { BoardCard } from "./BoardCard";
import { cn } from "@/lib/utils";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

interface BoardColumnProps {
  id: string;
  title: string;
  tasks: Task[];
}

export function BoardColumn({ id, title, tasks }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div className="flex-none w-80 flex flex-col h-full rounded-lg bg-[#191919] border border-[#2c2c2c]">
      {/* Column Header */}
      <div className="p-3 flex items-center justify-between border-b border-[#2c2c2c]">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm text-foreground/90">{title}</h3>
          <span className="text-xs text-muted-foreground bg-[#2c2c2c] px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Droppable Area */}
      <div 
        ref={setNodeRef}
        className={cn(
          "flex-1 p-2 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-secondary",
          isOver && "bg-[#2c2c2c]/30"
        )}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <BoardCard key={task.id} task={task} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="h-24 border-2 border-dashed border-[#2c2c2c] rounded-lg flex items-center justify-center text-xs text-muted-foreground/50">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}
