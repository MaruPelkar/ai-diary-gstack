import { NextRequest, NextResponse } from 'next/server';
import { getCompanionPrompt, getMockChatResponse } from '@/lib/prompts';
import { PersonalityProfile, DEFAULT_PROFILE } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { message, profile, history } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const userProfile: PersonalityProfile = profile || DEFAULT_PROFILE;
    const apiKey = process.env.ANTHROPIC_API_KEY;

    // Use mock response if no API key
    if (!apiKey) {
      const mockResponse = getMockChatResponse(message, userProfile);
      return NextResponse.json({ response: mockResponse, mock: true });
    }

    const systemPrompt = getCompanionPrompt(userProfile);

    // Build conversation history (last 10 messages for context)
    const messages = (history || []).slice(-10).map((msg: { role: string; content: string }) => ({
      role: msg.role,
      content: msg.content,
    }));
    messages.push({ role: 'user', content: message });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        system: systemPrompt,
        messages,
      }),
    });

    if (!response.ok) {
      console.error('Claude API error:', response.status);
      const mockResponse = getMockChatResponse(message, userProfile);
      return NextResponse.json({ response: mockResponse, mock: true });
    }

    const data = await response.json();
    const aiResponse = data.content?.[0]?.text || getMockChatResponse(message, userProfile);

    return NextResponse.json({ response: aiResponse, mock: false });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 });
  }
}
