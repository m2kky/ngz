import { Plus, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import type { Competitor } from '@/hooks/useStrategy';

interface CompetitorEditorProps {
  competitors: Competitor[];
  onChange: (competitors: Competitor[]) => void;
  readOnly?: boolean;
}

export function CompetitorEditor({ competitors, onChange, readOnly = false }: CompetitorEditorProps) {
  const addCompetitor = () => {
    const newCompetitor: Competitor = {
      id: crypto.randomUUID(),
      name: '',
      url: '',
      analysis: '',
    };
    onChange([...competitors, newCompetitor]);
  };

  const updateCompetitor = (id: string, updates: Partial<Competitor>) => {
    onChange(competitors.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const removeCompetitor = (id: string) => {
    onChange(competitors.filter((c) => c.id !== id));
  };

  if (readOnly) {
    return (
      <div className="space-y-3">
        {competitors.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No competitors analyzed.</p>
        ) : (
          competitors.map((competitor) => (
            <Card key={competitor.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground flex items-center gap-2">
                    {competitor.name}
                    {competitor.url && (
                      <a
                        href={competitor.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </h4>
                  {competitor.url && (
                    <p className="text-xs text-muted-foreground mt-1">{competitor.url}</p>
                  )}
                  {competitor.analysis && (
                    <p className="text-sm text-muted-foreground mt-2">{competitor.analysis}</p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {competitors.map((competitor) => (
        <Card key={competitor.id} className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Competitor</Label>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => removeCompetitor(competitor.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid gap-3">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Name</Label>
                <Input
                  value={competitor.name}
                  onChange={(e) => updateCompetitor(competitor.id, { name: e.target.value })}
                  placeholder="Competitor name"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Website URL</Label>
                <Input
                  value={competitor.url}
                  onChange={(e) => updateCompetitor(competitor.id, { url: e.target.value })}
                  placeholder="https://..."
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Competitive Analysis</Label>
                <Textarea
                  value={competitor.analysis}
                  onChange={(e) => updateCompetitor(competitor.id, { analysis: e.target.value })}
                  placeholder="Analyze their strengths, weaknesses, and positioning..."
                  rows={3}
                />
              </div>
            </div>
          </div>
        </Card>
      ))}

      <Button onClick={addCompetitor} variant="outline" className="w-full gap-2">
        <Plus className="w-4 h-4" />
        Add Competitor
      </Button>
    </div>
  );
}
