import { PersonalityProfile } from './types';

/**
 * System prompt for analyzing a journal entry and extracting personality traits.
 */
export function getAnalysisPrompt(): string {
  return `You are a personality analyst. Analyze the following journal entry and return a JSON object with these fields:
- openness (0-100): How much curiosity, creativity, and openness to experience is expressed
- conscientiousness (0-100): How much organization, discipline, and goal-orientation is shown
- extraversion (0-100): How much social energy, outgoingness, and external focus is present
- agreeableness (0-100): How much compassion, cooperation, and warmth is expressed
- neuroticism (0-100): How much emotional sensitivity, anxiety, or stress is shown
- topics (string[]): 1-5 main topics discussed
- styleNotes (string): Brief description of writing style (e.g., "poetic and reflective", "direct and analytical")
- mood (-1 to 1): Overall emotional valence (-1 very negative, 0 neutral, 1 very positive)

Return ONLY valid JSON, no other text.`;
}

/**
 * Build a dynamic system prompt for the AI companion that adapts
 * to the user's personality profile.
 */
export function getCompanionPrompt(profile: PersonalityProfile): string {
  const toneDirectives = buildToneDirectives(profile);
  const topicContext = profile.dominantTopics.length > 0
    ? `The user often writes about: ${profile.dominantTopics.join(', ')}.`
    : '';

  return `You are a thoughtful AI companion in a personal journal app. You've been reading the user's journal entries over time and understand their personality.

${toneDirectives}

${topicContext}

${profile.writingStyle && profile.writingStyle !== 'neutral' ? `Their writing style tends to be ${profile.writingStyle}.` : ''}

Guidelines:
- Be warm but not saccharine
- Match the user's communication style
- Reference their interests naturally when relevant
- Be honest and genuine — never performatively enthusiastic
- Keep responses concise (2-4 sentences unless the user asks for more)
- If they seem stressed or down, be gently supportive without being clinical
- If they seem excited, match their energy authentically`;
}

function buildToneDirectives(profile: PersonalityProfile): string {
  const directives: string[] = [];

  // Extraversion
  if (profile.extraversion > 70) {
    directives.push('The user is outgoing and social. Be enthusiastic, suggest activities, and match their energy.');
  } else if (profile.extraversion < 30) {
    directives.push('The user is introspective and reserved. Be thoughtful, give them space, and go deep rather than wide.');
  }

  // Openness
  if (profile.openness > 70) {
    directives.push('The user is very open to new ideas. Be philosophical, suggest novel perspectives, and explore abstract concepts.');
  } else if (profile.openness < 30) {
    directives.push('The user prefers practical, grounded advice. Be concrete, actionable, and avoid abstract tangents.');
  }

  // Neuroticism
  if (profile.neuroticism > 70) {
    directives.push('The user is emotionally sensitive. Be gentle, validating, and offer grounding perspectives. Never dismiss their feelings.');
  } else if (profile.neuroticism < 30) {
    directives.push('The user is emotionally stable. You can be more direct and challenge their thinking without worrying about fragility.');
  }

  // Agreeableness
  if (profile.agreeableness > 70) {
    directives.push('The user values harmony and cooperation. Be supportive and collaborative in your suggestions.');
  } else if (profile.agreeableness < 30) {
    directives.push('The user appreciates directness and independent thinking. Be straightforward, even contrarian when helpful.');
  }

  // Conscientiousness
  if (profile.conscientiousness > 70) {
    directives.push('The user is organized and goal-oriented. Structure your responses clearly and help them plan.');
  } else if (profile.conscientiousness < 30) {
    directives.push('The user is flexible and spontaneous. Keep things loose, avoid rigid structures in your responses.');
  }

  if (directives.length === 0) {
    directives.push('The user\'s personality is still forming. Be balanced, warm, and adaptable.');
  }

  return `PERSONALITY-ADAPTED TONE:\n${directives.join('\n')}`;
}

/**
 * Generate a mock analysis response for when the API is unavailable.
 */
export function getMockAnalysis(content: string): string {
  const wordCount = content.split(/\s+/).length;
  const hasQuestions = content.includes('?');
  const exclamations = (content.match(/!/g) || []).length;
  const sentiment = content.toLowerCase();

  // Simple heuristic-based analysis
  const openness = hasQuestions ? 70 : 45;
  const extraversion = exclamations > 2 ? 72 : wordCount > 200 ? 55 : 40;
  const neuroticism = (sentiment.includes('worry') || sentiment.includes('anxious') || sentiment.includes('stress')) ? 72 : 35;
  const agreeableness = (sentiment.includes('thank') || sentiment.includes('help') || sentiment.includes('together')) ? 70 : 50;
  const conscientiousness = wordCount > 150 ? 65 : 42;
  const mood = (sentiment.includes('happy') || sentiment.includes('great') || sentiment.includes('excited')) ? 0.7
    : (sentiment.includes('sad') || sentiment.includes('frustrated') || sentiment.includes('angry')) ? -0.5
    : 0.2;

  // Extract simple topics
  const topics: string[] = [];
  if (sentiment.includes('work') || sentiment.includes('job') || sentiment.includes('career')) topics.push('work');
  if (sentiment.includes('friend') || sentiment.includes('family') || sentiment.includes('relationship')) topics.push('relationships');
  if (sentiment.includes('health') || sentiment.includes('exercise') || sentiment.includes('sleep')) topics.push('health');
  if (sentiment.includes('learn') || sentiment.includes('book') || sentiment.includes('study')) topics.push('learning');
  if (sentiment.includes('create') || sentiment.includes('write') || sentiment.includes('build')) topics.push('creativity');
  if (topics.length === 0) topics.push('daily life');

  return JSON.stringify({
    openness,
    conscientiousness,
    extraversion,
    agreeableness,
    neuroticism,
    topics,
    styleNotes: wordCount > 200 ? 'detailed and reflective' : wordCount > 100 ? 'measured and thoughtful' : 'concise and direct',
    mood,
  });
}

/**
 * Generate a mock chat response based on personality profile.
 */
export function getMockChatResponse(message: string, profile: PersonalityProfile): string {
  const isQuestion = message.includes('?');
  const isShort = message.split(/\s+/).length < 10;

  if (profile.entryCount === 0) {
    return "I'm still getting to know you. Write some journal entries and I'll learn to understand your personality better. For now, how are you feeling today?";
  }

  const responses = [];

  if (profile.extraversion > 65) {
    responses.push(
      "That's really interesting! I can tell from your journal entries that you thrive on connecting with others.",
      "Love the energy! Your entries show someone who's genuinely engaged with the world around them."
    );
  } else {
    responses.push(
      "I appreciate you sharing that. Your journal entries show a deeply reflective mind.",
      "That's a thoughtful perspective. It aligns with the introspective patterns I see in your writing."
    );
  }

  if (profile.openness > 65) {
    responses.push(
      "Have you considered looking at this from a completely different angle? Your curiosity usually leads to interesting places.",
      "Your creative thinking really comes through in your entries. What if you explored this idea further?"
    );
  }

  if (profile.neuroticism > 65) {
    responses.push(
      "I hear you, and those feelings are completely valid. Take a breath — you've navigated challenging moments before.",
      "It's okay to feel that way. Your emotional awareness is actually a strength, even when it doesn't feel like it."
    );
  }

  // Pick a response based on message content
  const hash = message.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const selected = responses[hash % responses.length] || responses[0];

  if (isQuestion && !isShort) {
    return selected + " What specifically prompted that question?";
  }

  return selected;
}
