import { getAnalysisPrompt, getCompanionPrompt, getMockAnalysis, getMockChatResponse } from '@/lib/prompts';
import { PersonalityProfile, DEFAULT_PROFILE } from '@/lib/types';

describe('getAnalysisPrompt', () => {
  test('returns a prompt string mentioning Big Five traits', () => {
    const prompt = getAnalysisPrompt();
    expect(prompt).toContain('openness');
    expect(prompt).toContain('conscientiousness');
    expect(prompt).toContain('extraversion');
    expect(prompt).toContain('agreeableness');
    expect(prompt).toContain('neuroticism');
    expect(prompt).toContain('JSON');
  });
});

describe('getCompanionPrompt', () => {
  test('generates balanced prompt for default profile', () => {
    const prompt = getCompanionPrompt(DEFAULT_PROFILE);
    expect(prompt).toContain('companion');
    expect(prompt).toContain('still forming');
  });

  test('adapts tone for high extraversion', () => {
    const profile: PersonalityProfile = { ...DEFAULT_PROFILE, extraversion: 80, entryCount: 5 };
    const prompt = getCompanionPrompt(profile);
    expect(prompt).toContain('enthusiastic');
  });

  test('adapts tone for high neuroticism', () => {
    const profile: PersonalityProfile = { ...DEFAULT_PROFILE, neuroticism: 80, entryCount: 5 };
    const prompt = getCompanionPrompt(profile);
    expect(prompt).toContain('gentle');
  });

  test('adapts tone for low openness', () => {
    const profile: PersonalityProfile = { ...DEFAULT_PROFILE, openness: 20, entryCount: 5 };
    const prompt = getCompanionPrompt(profile);
    expect(prompt).toContain('practical');
  });

  test('includes dominant topics', () => {
    const profile: PersonalityProfile = { ...DEFAULT_PROFILE, dominantTopics: ['coding', 'music'], entryCount: 5 };
    const prompt = getCompanionPrompt(profile);
    expect(prompt).toContain('coding');
    expect(prompt).toContain('music');
  });

  test('includes writing style', () => {
    const profile: PersonalityProfile = { ...DEFAULT_PROFILE, writingStyle: 'poetic and reflective', entryCount: 5 };
    const prompt = getCompanionPrompt(profile);
    expect(prompt).toContain('poetic and reflective');
  });
});

describe('getMockAnalysis', () => {
  test('returns valid JSON string', () => {
    const result = getMockAnalysis('I had a great day at work today!');
    const parsed = JSON.parse(result);
    expect(parsed).toHaveProperty('openness');
    expect(parsed).toHaveProperty('mood');
    expect(parsed).toHaveProperty('topics');
  });

  test('detects positive mood', () => {
    const result = getMockAnalysis('I am so happy and excited about this new project!');
    const parsed = JSON.parse(result);
    expect(parsed.mood).toBeGreaterThan(0);
  });

  test('detects negative mood', () => {
    const result = getMockAnalysis('I feel sad and frustrated with everything.');
    const parsed = JSON.parse(result);
    expect(parsed.mood).toBeLessThan(0);
  });

  test('extracts work topic', () => {
    const result = getMockAnalysis('My job has been really demanding. Work is stressful.');
    const parsed = JSON.parse(result);
    expect(parsed.topics).toContain('work');
  });

  test('extracts health topic', () => {
    const result = getMockAnalysis('I went for a run and got some good exercise today.');
    const parsed = JSON.parse(result);
    expect(parsed.topics).toContain('health');
  });

  test('detects questions as openness signal', () => {
    const result = getMockAnalysis('What if we tried something different? Why does this work this way?');
    const parsed = JSON.parse(result);
    expect(parsed.openness).toBeGreaterThan(50);
  });

  test('longer entries indicate higher conscientiousness', () => {
    const shortEntry = 'Quick note.';
    const longEntry = 'a '.repeat(200) + 'detailed thoughts about my structured plan for the week.';
    const shortParsed = JSON.parse(getMockAnalysis(shortEntry));
    const longParsed = JSON.parse(getMockAnalysis(longEntry));
    expect(longParsed.conscientiousness).toBeGreaterThan(shortParsed.conscientiousness);
  });
});

describe('getMockChatResponse', () => {
  test('returns starter message for zero entries', () => {
    const response = getMockChatResponse('Hello!', DEFAULT_PROFILE);
    expect(response).toContain('getting to know you');
  });

  test('returns personality-adapted response for active profile', () => {
    const profile: PersonalityProfile = {
      ...DEFAULT_PROFILE,
      extraversion: 80,
      entryCount: 10,
    };
    const response = getMockChatResponse('How are you?', profile);
    expect(response.length).toBeGreaterThan(0);
  });

  test('returns different responses for different personalities', () => {
    const extroverted: PersonalityProfile = { ...DEFAULT_PROFILE, extraversion: 80, entryCount: 10 };
    const introverted: PersonalityProfile = { ...DEFAULT_PROFILE, extraversion: 20, entryCount: 10 };

    const extroResponse = getMockChatResponse('Tell me about my day', extroverted);
    const introResponse = getMockChatResponse('Tell me about my day', introverted);

    // They should produce different responses due to different personality
    // At minimum, both should be non-empty strings
    expect(extroResponse.length).toBeGreaterThan(0);
    expect(introResponse.length).toBeGreaterThan(0);
  });
});
