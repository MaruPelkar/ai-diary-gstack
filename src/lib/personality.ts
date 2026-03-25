import { PersonalityProfile, TraitDelta } from './types';

/**
 * Merge trait deltas into the cumulative personality profile.
 * Uses exponential moving average: new traits have more weight early,
 * less weight as more entries accumulate (profile stabilizes over time).
 */
export function mergeTraits(
  profile: PersonalityProfile,
  delta: TraitDelta
): PersonalityProfile {
  const count = profile.entryCount + 1;
  // Weight decreases as more entries accumulate (min 0.1, max 0.5)
  const weight = Math.max(0.1, 0.5 / Math.sqrt(count));

  const blend = (current: number, deltaVal: number): number => {
    const newValue = current + (deltaVal - current) * weight;
    return Math.round(Math.min(100, Math.max(0, newValue)));
  };

  // Merge topics: keep most recent + historically frequent
  const topicMap = new Map<string, number>();
  profile.dominantTopics.forEach((t) => topicMap.set(t, (topicMap.get(t) || 0) + 1));
  delta.topics.forEach((t) => topicMap.set(t, (topicMap.get(t) || 0) + 2)); // recent topics weighted more
  const sortedTopics = [...topicMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic]) => topic);

  return {
    openness: blend(profile.openness, delta.openness),
    conscientiousness: blend(profile.conscientiousness, delta.conscientiousness),
    extraversion: blend(profile.extraversion, delta.extraversion),
    agreeableness: blend(profile.agreeableness, delta.agreeableness),
    neuroticism: blend(profile.neuroticism, delta.neuroticism),
    dominantTopics: sortedTopics,
    writingStyle: delta.styleNotes || profile.writingStyle,
    entryCount: count,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Parse AI analysis response into structured trait deltas.
 * Expects JSON from the Claude API analysis.
 */
export function parseTraitDelta(raw: string): TraitDelta {
  try {
    // Try to extract JSON from the response
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const parsed = JSON.parse(jsonMatch[0]);

    return {
      openness: clampTrait(parsed.openness ?? 50),
      conscientiousness: clampTrait(parsed.conscientiousness ?? 50),
      extraversion: clampTrait(parsed.extraversion ?? 50),
      agreeableness: clampTrait(parsed.agreeableness ?? 50),
      neuroticism: clampTrait(parsed.neuroticism ?? 50),
      topics: Array.isArray(parsed.topics) ? parsed.topics.slice(0, 5) : [],
      styleNotes: typeof parsed.styleNotes === 'string' ? parsed.styleNotes : '',
      mood: clampMood(parsed.mood ?? 0),
    };
  } catch {
    return {
      openness: 50,
      conscientiousness: 50,
      extraversion: 50,
      agreeableness: 50,
      neuroticism: 50,
      topics: [],
      styleNotes: '',
      mood: 0,
    };
  }
}

function clampTrait(value: number): number {
  return Math.min(100, Math.max(0, Number(value) || 50));
}

function clampMood(value: number): number {
  return Math.min(1, Math.max(-1, Number(value) || 0));
}

/**
 * Generate a personality summary based on the current profile.
 */
export function getPersonalitySummary(profile: PersonalityProfile): string {
  if (profile.entryCount === 0) {
    return 'Start writing journal entries to build your personality profile.';
  }

  const traits: string[] = [];
  if (profile.openness > 65) traits.push('curious and open to new ideas');
  if (profile.openness < 35) traits.push('practical and grounded');
  if (profile.conscientiousness > 65) traits.push('organized and disciplined');
  if (profile.conscientiousness < 35) traits.push('flexible and spontaneous');
  if (profile.extraversion > 65) traits.push('outgoing and social');
  if (profile.extraversion < 35) traits.push('introspective and thoughtful');
  if (profile.agreeableness > 65) traits.push('compassionate and cooperative');
  if (profile.agreeableness < 35) traits.push('independent and analytical');
  if (profile.neuroticism > 65) traits.push('emotionally aware and sensitive');
  if (profile.neuroticism < 35) traits.push('calm and emotionally stable');

  if (traits.length === 0) {
    return `Based on ${profile.entryCount} entries, your personality profile is still forming. Keep writing to see clearer patterns emerge.`;
  }

  const traitStr = traits.length === 1 ? traits[0] : traits.slice(0, -1).join(', ') + ' and ' + traits[traits.length - 1];
  return `Based on ${profile.entryCount} entries, you come across as ${traitStr}.`;
}
