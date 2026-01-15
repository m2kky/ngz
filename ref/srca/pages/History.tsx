import { useState } from 'react';
import { Trash2, Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { AnglesGrid } from '@/components/AnglesGrid';
import { useGenerations } from '@/hooks/useGenerations';
import { AngleType, ANGLE_CONFIG } from '@/types/angles';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export const HistoryPage = () => {
  const { generations, loading, deleteGeneration } = useGenerations();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedGeneration = generations.find((g) => g.id === selectedId);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20 pb-16 px-4 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground mb-1">History</h1>
          <p className="text-sm text-muted-foreground">Your past generations</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : generations.length === 0 ? (
          <div className="text-center py-12 border border-border rounded-lg bg-card">
            <Clock className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No generations yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create your first set of marketing angles!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* History List */}
            <div className="space-y-2">
              {generations.map((gen) => (
                <div
                  key={gen.id}
                  onClick={() => setSelectedId(gen.id)}
                  className={cn(
                    'border rounded-lg p-4 cursor-pointer transition-all hover:shadow-sm',
                    selectedId === gen.id 
                      ? 'border-foreground/30 bg-muted/30' 
                      : 'border-border bg-card hover:border-foreground/20'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate text-sm">
                        {gen.product_name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {gen.target_audience}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {gen.tone}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(gen.created_at), 'MMM d, h:mm a')}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGeneration(gen.id);
                        if (selectedId === gen.id) setSelectedId(null);
                      }}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Generation Preview */}
            <div className="lg:col-span-2">
              {selectedGeneration ? (
                <div className="space-y-6">
                  <div className="border border-border rounded-lg p-4 bg-card">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2 text-sm">
                      <span className="font-medium text-foreground">
                        {selectedGeneration.product_name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>{selectedGeneration.target_audience}</span>
                    </div>
                    <div className="flex gap-2">
                      {Object.keys(ANGLE_CONFIG).map((type) => (
                        <span
                          key={type}
                          className="text-base"
                          title={ANGLE_CONFIG[type as AngleType].title}
                        >
                          {ANGLE_CONFIG[type as AngleType].emoji}
                        </span>
                      ))}
                    </div>
                  </div>
                  <AnglesGrid
                    angles={selectedGeneration.results}
                    productName={selectedGeneration.product_name}
                    targetAudience={selectedGeneration.target_audience}
                    generationId={selectedGeneration.id}
                    regeneratingAngle={null}
                    onRegenerate={() => {}}
                  />
                </div>
              ) : (
                <div className="border border-border rounded-lg p-12 text-center h-full flex items-center justify-center bg-card">
                  <div>
                    <p className="text-muted-foreground text-sm">
                      Select a generation to view details
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoryPage;