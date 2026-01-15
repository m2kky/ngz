export type AngleType = 'fear' | 'logic' | 'greed' | 'status' | 'story' | 'convenience';

export interface Angles {
  fear: string;
  logic: string;
  greed: string;
  status: string;
  story: string;
  convenience: string;
}

export interface AudienceDetails {
  demographics: string;
  painPoints: string;
  desires: string;
  currentSituation: string;
}

export interface Generation {
  id: string;
  user_id: string;
  product_name: string;
  target_audience: string;
  audience_details?: AudienceDetails;
  target_market?: string;
  tone: string;
  results: Angles;
  is_comparison: boolean;
  comparison_products: ComparisonProduct[] | null;
  created_at: string;
}

export interface ComparisonProduct {
  product_name: string;
  target_audience: string;
  audience_details?: AudienceDetails;
  target_market?: string;
  results: Angles;
}

export interface Favorite {
  id: string;
  user_id: string;
  angle_type: AngleType;
  angle_text: string;
  product_name: string;
  target_audience: string;
  source_generation_id: string | null;
  created_at: string;
}

// Notion-style clean colors using neutral tones with subtle accent backgrounds
export const ANGLE_CONFIG: Record<AngleType, { emoji: string; title: string; description: string; color: string }> = {
  fear: {
    emoji: '😱',
    title: 'The Fear Angle',
    description: 'Pain points & FOMO',
    color: 'from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20',
  },
  logic: {
    emoji: '🧠',
    title: 'The Logic Angle',
    description: 'Data & specs',
    color: 'from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20',
  },
  greed: {
    emoji: '💰',
    title: 'The Greed Angle',
    description: 'Money & savings',
    color: 'from-yellow-50 to-green-50 dark:from-yellow-950/20 dark:to-green-950/20',
  },
  status: {
    emoji: '👑',
    title: 'The Status Angle',
    description: 'Ego & exclusivity',
    color: 'from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20',
  },
  story: {
    emoji: '📖',
    title: 'The Story Angle',
    description: 'Narrative hooks',
    color: 'from-indigo-50 to-violet-50 dark:from-indigo-950/20 dark:to-violet-950/20',
  },
  convenience: {
    emoji: '⚡',
    title: 'The Convenience Angle',
    description: 'Ease & speed',
    color: 'from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-emerald-950/20',
  },
};

export const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'aggressive', label: 'Aggressive' },
  { value: 'playful', label: 'Playful' },
  { value: 'luxurious', label: 'Luxurious' },
] as const;

export type Tone = typeof TONES[number]['value'];