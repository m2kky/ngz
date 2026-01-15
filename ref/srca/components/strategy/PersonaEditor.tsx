import { useState } from 'react';
import { Plus, Trash2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import type { Persona } from '@/hooks/useStrategy';

interface PersonaEditorProps {
  personas: Persona[];
  onChange: (personas: Persona[]) => void;
  readOnly?: boolean;
}

const PLATFORMS = [
  { value: 'instagram', label: '📷 Instagram' },
  { value: 'facebook', label: '👥 Facebook' },
  { value: 'twitter', label: '🐦 Twitter/X' },
  { value: 'linkedin', label: '💼 LinkedIn' },
  { value: 'tiktok', label: '🎵 TikTok' },
  { value: 'youtube', label: '📺 YouTube' },
  { value: 'other', label: '🌐 Other' },
];

export function PersonaEditor({ personas, onChange, readOnly = false }: PersonaEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addPersona = () => {
    const newPersona: Persona = {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      platform: 'instagram',
    };
    onChange([...personas, newPersona]);
    setEditingId(newPersona.id);
  };

  const updatePersona = (id: string, updates: Partial<Persona>) => {
    onChange(personas.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const removePersona = (id: string) => {
    onChange(personas.filter((p) => p.id !== id));
    if (editingId === id) setEditingId(null);
  };

  if (readOnly) {
    return (
      <div className="space-y-3">
        {personas.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No personas defined.</p>
        ) : (
          personas.map((persona) => (
            <Card key={persona.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground">{persona.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{persona.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Platform: {PLATFORMS.find((p) => p.value === persona.platform)?.label || persona.platform}
                  </p>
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
      {personas.map((persona) => (
        <Card key={persona.id} className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Persona Name</Label>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => removePersona(persona.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <Input
              value={persona.name}
              onChange={(e) => updatePersona(persona.id, { name: e.target.value })}
              placeholder="e.g., Eco-conscious Millennial"
            />

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={persona.description}
                onChange={(e) => updatePersona(persona.id, { description: e.target.value })}
                placeholder="Describe this buyer persona..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Primary Platform</Label>
              <Select
                value={persona.platform}
                onValueChange={(value) => updatePersona(persona.id, { platform: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((platform) => (
                    <SelectItem key={platform.value} value={platform.value}>
                      {platform.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      ))}

      <Button onClick={addPersona} variant="outline" className="w-full gap-2">
        <Plus className="w-4 h-4" />
        Add Persona
      </Button>
    </div>
  );
}
