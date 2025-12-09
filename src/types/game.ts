export interface Game {
  _extractedAt: string;
  _sourceId: string;
  _sourceLabel: string;
  _sourceUrl: string;
  title: string;
  url: string | null;
  author: string;
  cover: string;
  price: string | null;
  summary?: string;
  date?: string;
  genre?: string;
  artStyle?: string;
}

export interface GamesData {
  scrapedAt: string;
  count: number;
  items: Game[];
}

// LLM structured output types
export interface GameOverview {
  overview: string;
  statistics: {
    totalGames: number;
    genreBreakdown: Record<string, number>;
    artStyleBreakdown: Record<string, number>;
    priceRange: {
      free: number;
      paid: number;
      averagePrice: string;
    };
  };
  recommendations: Array<{
    title: string;
    reason: string;
  }>;
  insights: string[];
}

export interface GameQuestionResponse {
  answer: string;
  keyPoints: string[];
  relatedInfo: string[];
}
