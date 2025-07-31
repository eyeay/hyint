declare module 'vader-sentiment' {
  export interface SentimentResult {
    score: number;
    tokens: string[];
    words: string[];
    positive: string[];
    negative: string[];
  }

  export class SentimentAnalyzer {
    constructor(options?: { language?: string });
    getSentiment(text: string): SentimentResult;
  }

  export const PorterStemmer: {
    stem(token: string): string;
  };
}
