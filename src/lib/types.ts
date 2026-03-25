export interface JournalEntry {
  id: string;
  content: string;
  date: string; // ISO string
  mood?: number; // -1 to 1 (negative to positive)
  aiReflection?: string;
}

export interface PersonalityProfile {
  openness: number; // 0-100
  conscientiousness: number; // 0-100
  extraversion: number; // 0-100
  agreeableness: number; // 0-100
  neuroticism: number; // 0-100
  dominantTopics: string[];
  writingStyle: string;
  entryCount: number;
  lastUpdated: string; // ISO string
}

export interface TraitDelta {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  topics: string[];
  styleNotes: string;
  mood: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const DEFAULT_PROFILE: PersonalityProfile = {
  openness: 50,
  conscientiousness: 50,
  extraversion: 50,
  agreeableness: 50,
  neuroticism: 50,
  dominantTopics: [],
  writingStyle: 'neutral',
  entryCount: 0,
  lastUpdated: new Date().toISOString(),
};

export const TRAIT_LABELS: Record<string, string> = {
  openness: 'Openness',
  conscientiousness: 'Conscientiousness',
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  neuroticism: 'Neuroticism',
};

export const TRAIT_DESCRIPTIONS: Record<string, { low: string; high: string }> = {
  openness: { low: 'Practical, conventional', high: 'Curious, creative' },
  conscientiousness: { low: 'Flexible, spontaneous', high: 'Organized, disciplined' },
  extraversion: { low: 'Reflective, reserved', high: 'Outgoing, energetic' },
  agreeableness: { low: 'Analytical, direct', high: 'Compassionate, cooperative' },
  neuroticism: { low: 'Calm, resilient', high: 'Sensitive, emotionally aware' },
};
