import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import type { SWOT } from '@/hooks/useStrategy';

interface SWOTEditorProps {
  swot: SWOT;
  onChange: (swot: SWOT) => void;
  readOnly?: boolean;
}

export function SWOTEditor({ swot, onChange, readOnly = false }: SWOTEditorProps) {
  const updateQuadrant = (key: keyof SWOT, value: string) => {
    // Convert textarea value (line-separated) to array
    const items = value.split('\n').filter((item) => item.trim());
    onChange({ ...swot, [key]: items });
  };

  const getQuadrantValue = (key: keyof SWOT) => {
    return swot[key]?.join('\n') || '';
  };

  if (readOnly) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
          <h4 className="font-semibold text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
            <span className="text-xl">💪</span> Strengths
          </h4>
          <ul className="space-y-1 text-sm">
            {swot.strengths?.length > 0 ? (
              swot.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-muted-foreground italic">No strengths listed</li>
            )}
          </ul>
        </Card>

        {/* Weaknesses */}
        <Card className="p-4 bg-red-500/5 border-red-500/20">
          <h4 className="font-semibold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
            <span className="text-xl">⚠️</span> Weaknesses
          </h4>
          <ul className="space-y-1 text-sm">
            {swot.weaknesses?.length > 0 ? (
              swot.weaknesses.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-muted-foreground italic">No weaknesses listed</li>
            )}
          </ul>
        </Card>

        {/* Opportunities */}
        <Card className="p-4 bg-blue-500/5 border-blue-500/20">
          <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
            <span className="text-xl">🚀</span> Opportunities
          </h4>
          <ul className="space-y-1 text-sm">
            {swot.opportunities?.length > 0 ? (
              swot.opportunities.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-muted-foreground italic">No opportunities listed</li>
            )}
          </ul>
        </Card>

        {/* Threats */}
        <Card className="p-4 bg-orange-500/5 border-orange-500/20">
          <h4 className="font-semibold text-orange-600 dark:text-orange-400 mb-3 flex items-center gap-2">
            <span className="text-xl">⚡</span> Threats
          </h4>
          <ul className="space-y-1 text-sm">
            {swot.threats?.length > 0 ? (
              swot.threats.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-orange-500 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-muted-foreground italic">No threats listed</li>
            )}
          </ul>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Strengths */}
      <div className="space-y-2">
        <Label className="text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
          <span className="text-xl">💪</span> Strengths
        </Label>
        <Textarea
          value={getQuadrantValue('strengths')}
          onChange={(e) => updateQuadrant('strengths', e.target.value)}
          placeholder="Enter each strength on a new line..."
          rows={6}
          className="border-emerald-500/20 focus:border-emerald-500/50"
        />
        <p className="text-xs text-muted-foreground">One item per line</p>
      </div>

      {/* Weaknesses */}
      <div className="space-y-2">
        <Label className="text-red-600 dark:text-red-400 flex items-center gap-2">
          <span className="text-xl">⚠️</span> Weaknesses
        </Label>
        <Textarea
          value={getQuadrantValue('weaknesses')}
          onChange={(e) => updateQuadrant('weaknesses', e.target.value)}
          placeholder="Enter each weakness on a new line..."
          rows={6}
          className="border-red-500/20 focus:border-red-500/50"
        />
        <p className="text-xs text-muted-foreground">One item per line</p>
      </div>

      {/* Opportunities */}
      <div className="space-y-2">
        <Label className="text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <span className="text-xl">🚀</span> Opportunities
        </Label>
        <Textarea
          value={getQuadrantValue('opportunities')}
          onChange={(e) => updateQuadrant('opportunities', e.target.value)}
          placeholder="Enter each opportunity on a new line..."
          rows={6}
          className="border-blue-500/20 focus:border-blue-500/50"
        />
        <p className="text-xs text-muted-foreground">One item per line</p>
      </div>

      {/* Threats */}
      <div className="space-y-2">
        <Label className="text-orange-600 dark:text-orange-400 flex items-center gap-2">
          <span className="text-xl">⚡</span> Threats
        </Label>
        <Textarea
          value={getQuadrantValue('threats')}
          onChange={(e) => updateQuadrant('threats', e.target.value)}
          placeholder="Enter each threat on a new line..."
          rows={6}
          className="border-orange-500/20 focus:border-orange-500/50"
        />
        <p className="text-xs text-muted-foreground">One item per line</p>
      </div>
    </div>
  );
}
