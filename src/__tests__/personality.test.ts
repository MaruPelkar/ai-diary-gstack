import { mergeTraits, parseTraitDelta, getPersonalitySummary } from '@/lib/personality';
import { PersonalityProfile, DEFAULT_PROFILE, TraitDelta } from '@/lib/types';

describe('mergeTraits', () => {
  const baseDelta: TraitDelta = {
    openness: 70,
    conscientiousness: 60,
    extraversion: 40,
    agreeableness: 80,
    neuroticism: 30,
    topics: ['work', 'health'],
    styleNotes: 'reflective',
    mood: 0.5,
  };

  test('merges traits into default profile', () => {
    const result = mergeTraits({ ...DEFAULT_PROFILE }, baseDelta);
    expect(result.entryCount).toBe(1);
    // First entry has high weight (0.5), so traits should shift significantly
    expect(result.openness).toBeGreaterThan(50);
    expect(result.extraversion).toBeLessThan(50);
  });

  test('accumulates topics', () => {
    const result = mergeTraits({ ...DEFAULT_PROFILE }, baseDelta);
    expect(result.dominantTopics).toContain('work');
    expect(result.dominantTopics).toContain('health');
  });

  test('weight decreases with more entries', () => {
    // Apply same delta repeatedly; each merge should shift less than the previous
    let profile: PersonalityProfile = { ...DEFAULT_PROFILE };
    const delta: TraitDelta = { ...baseDelta, openness: 100 };

    // First merge
    const before1 = profile.openness;
    profile = mergeTraits(profile, delta);
    const shift1 = profile.openness - before1;

    // After many entries, weight should be lower
    for (let i = 0; i < 20; i++) {
      profile = mergeTraits(profile, { ...baseDelta, openness: profile.openness });
    }

    // Now apply the same large delta again
    const before2 = profile.openness;
    profile = mergeTraits(profile, delta);
    const shift2 = profile.openness - before2;

    // After 20+ entries, weight is lower so shift should be smaller
    expect(Math.abs(shift2)).toBeLessThan(Math.abs(shift1));
  });

  test('clamps values to 0-100 range', () => {
    const extremeDelta: TraitDelta = {
      openness: 150, // over max
      conscientiousness: -20, // under min
      extraversion: 50,
      agreeableness: 50,
      neuroticism: 50,
      topics: [],
      styleNotes: '',
      mood: 0,
    };
    const result = mergeTraits({ ...DEFAULT_PROFILE }, extremeDelta);
    expect(result.openness).toBeLessThanOrEqual(100);
    expect(result.openness).toBeGreaterThanOrEqual(0);
    expect(result.conscientiousness).toBeGreaterThanOrEqual(0);
  });

  test('limits topics to 5', () => {
    const manyTopics: TraitDelta = {
      ...baseDelta,
      topics: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
    };
    const result = mergeTraits({ ...DEFAULT_PROFILE }, manyTopics);
    expect(result.dominantTopics.length).toBeLessThanOrEqual(5);
  });

  test('updates writing style', () => {
    const result = mergeTraits({ ...DEFAULT_PROFILE }, baseDelta);
    expect(result.writingStyle).toBe('reflective');
  });
});

describe('parseTraitDelta', () => {
  test('parses valid JSON', () => {
    const json = JSON.stringify({
      openness: 75,
      conscientiousness: 60,
      extraversion: 45,
      agreeableness: 80,
      neuroticism: 30,
      topics: ['coding', 'music'],
      styleNotes: 'creative',
      mood: 0.6,
    });

    const delta = parseTraitDelta(json);
    expect(delta.openness).toBe(75);
    expect(delta.topics).toEqual(['coding', 'music']);
    expect(delta.mood).toBe(0.6);
  });

  test('extracts JSON from surrounding text', () => {
    const raw = 'Here is the analysis: {"openness": 70, "conscientiousness": 50, "extraversion": 50, "agreeableness": 50, "neuroticism": 50, "topics": ["work"], "styleNotes": "direct", "mood": 0.3} That is all.';
    const delta = parseTraitDelta(raw);
    expect(delta.openness).toBe(70);
  });

  test('returns defaults for invalid input', () => {
    const delta = parseTraitDelta('not valid json at all');
    expect(delta.openness).toBe(50);
    expect(delta.topics).toEqual([]);
    expect(delta.mood).toBe(0);
  });

  test('clamps values', () => {
    const json = JSON.stringify({ openness: 200, neuroticism: -50, mood: 5 });
    const delta = parseTraitDelta(json);
    expect(delta.openness).toBe(100);
    expect(delta.neuroticism).toBe(0);
    expect(delta.mood).toBe(1);
  });

  test('handles missing fields gracefully', () => {
    const json = JSON.stringify({ openness: 70 });
    const delta = parseTraitDelta(json);
    expect(delta.openness).toBe(70);
    expect(delta.conscientiousness).toBe(50); // default
    expect(delta.topics).toEqual([]);
  });
});

describe('getPersonalitySummary', () => {
  test('returns starter message for zero entries', () => {
    const summary = getPersonalitySummary({ ...DEFAULT_PROFILE });
    expect(summary).toContain('Start writing');
  });

  test('returns personality description for entries', () => {
    const profile: PersonalityProfile = {
      ...DEFAULT_PROFILE,
      openness: 80,
      extraversion: 25,
      entryCount: 10,
    };
    const summary = getPersonalitySummary(profile);
    expect(summary).toContain('curious');
    expect(summary).toContain('introspective');
    expect(summary).toContain('10 entries');
  });

  test('returns forming message when no traits are extreme', () => {
    const profile: PersonalityProfile = {
      ...DEFAULT_PROFILE,
      entryCount: 2,
    };
    const summary = getPersonalitySummary(profile);
    expect(summary).toContain('still forming');
  });
});
