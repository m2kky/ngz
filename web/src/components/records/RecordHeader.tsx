import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Share2, MoreHorizontal, Star, X } from "lucide-react";

interface RecordHeaderProps {
  icon: React.ElementType;
  title: string;
  breadcrumbs?: string[];
  isFavorite?: boolean;
  onClose?: () => void;
}

export function RecordHeader({ icon: Icon, title, breadcrumbs, isFavorite, onClose }: RecordHeaderProps) {
  return (
    <div className="flex flex-col gap-4 pb-4 border-b">
      {/* Top Bar: Breadcrumbs & Actions */}
      <div className="flex items-center justify-between text-muted-foreground">
        <div className="flex items-center gap-2 text-xs">
          {breadcrumbs?.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span>/</span>}
              <span>{crumb}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Star className={`h-4 w-4 ${isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-2" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Title Area */}
      <div className="flex items-start gap-3 px-1">
        <div className="mt-1 p-2 rounded-md bg-secondary text-secondary-foreground">
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        </div>
      </div>
    </div>
  );
}
