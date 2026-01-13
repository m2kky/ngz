import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/useWorkspace";
import { Loader2 } from "lucide-react";

export function DashboardPage() {
  const { workspace, loading } = useWorkspace();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          {workspace && (
            <p className="text-muted-foreground">
              Welcome to <span className="font-semibold text-foreground">{workspace.name}</span>
            </p>
          )}
        </div>
        <Button>New Project</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm h-32 flex items-center justify-center">
          Widget 1
        </div>
        <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm h-32 flex items-center justify-center">
          Widget 2
        </div>
        <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm h-32 flex items-center justify-center">
          Widget 3
        </div>
      </div>
    </div>
  );
}
