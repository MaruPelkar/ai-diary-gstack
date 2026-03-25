import { NextRequest, NextResponse } from 'next/server';
import { getAnalysisPrompt, getMockAnalysis } from '@/lib/prompts';

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (!content || typeof content !== 'string') {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    // Use mock analysis if no API key is configured
    if (!apiKey) {
      const mockResult = getMockAnalysis(content);
      return NextResponse.json({ analysis: mockResult, mock: true });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        system: getAnalysisPrompt(),
        messages: [{ role: 'user', content }],
      }),
    });

    if (!response.ok) {
      console.error('Claude API error:', response.status);
      const mockResult = getMockAnalysis(content);
      return NextResponse.json({ analysis: mockResult, mock: true });
    }

    const data = await response.json();
    const analysis = data.content?.[0]?.text || getMockAnalysis(content);

    return NextResponse.json({ analysis, mock: false });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
