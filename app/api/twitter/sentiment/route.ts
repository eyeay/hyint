import { NextResponse } from 'next/server';

const SCRAPER_API_URL = process.env.TWITTER_SCRAPER_URL || 'http://localhost:8000';
const API_KEY = process.env.TWITTER_SCRAPER_API_KEY || 'your-secret-api-key';

export async function GET() {
  try {
    const response = await fetch(`${SCRAPER_API_URL}/tweets/sentiment`, {
      headers: {
        'api_key': API_KEY,
        'Content-Type': 'application/json',
      },
    });
    if (response.ok) {
      const summary = await response.json();
      return NextResponse.json(summary);
    } else {
      return NextResponse.json({ error: 'Failed to fetch sentiment summary' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching sentiment summary' }, { status: 500 });
  }
} 