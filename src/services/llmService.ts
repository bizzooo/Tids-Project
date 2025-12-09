import type { Game, GameOverview } from '../types/game';

export interface LLMRequest {
  games: Game[];
  userPreferences: {
    focusGenre?: string;
    priceRange?: string;
    artStylePreference?: string;
    specificQuestion?: string;
  };
}

export interface GameQuestionRequest {
  game: Game;
  question: string;
}

export interface GameQuestionResponse {
  answer: string;
  keyPoints: string[];
  relatedInfo: string[];
}

export class LLMService {
  private apiKey: string;
  private endpoint: string;
  private model: string;

  constructor(apiKey: string = '') {
    this.apiKey = apiKey;
    // Using Groq API - fast and free tier available
    // Get API key from: https://console.groq.com/keys
    this.endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    this.model = 'llama-3.1-8b-instant'; // Fast, free model
  }

  async generateGameOverview(request: LLMRequest): Promise<GameOverview> {
    const prompt = this.buildPrompt(request);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a game curator assistant. Analyze game collections and provide structured insights. Always respond with valid JSON matching the GameOverview schema.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`OpenAI API error (${response.status}): ${response.statusText}`, errorData);
        
        if (response.status === 429) {
          console.log('Rate limit reached - using mock data instead');
        } else if (response.status === 401) {
          console.log('Authentication failed - check API key - using mock data instead');
        }
        
        // Fall back to mock data
        return this.generateMockOverview(request.games);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      return JSON.parse(content) as GameOverview;
    } catch (error) {
      console.log('LLM Service using mock data due to error:', error instanceof Error ? error.message : 'Unknown error');
      // Return a mock response if API fails
      return this.generateMockOverview(request.games);
    }
  }

  private buildPrompt(request: LLMRequest): string {
    const { games, userPreferences } = request;
    
    const gamesList = games.map(g => 
      `- "${g.title}" by ${g.author} (${g.genre || 'Unknown genre'}, ${g.artStyle || 'Unknown style'}, ${g.price || 'Free'})`
    ).join('\n');

    let prompt = `Analyze the following ${games.length} indie games and provide a comprehensive overview:\n\n${gamesList}\n\n`;

    if (userPreferences.focusGenre) {
      prompt += `Focus particularly on ${userPreferences.focusGenre} games.\n`;
    }
    if (userPreferences.priceRange) {
      prompt += `Consider the price range preference: ${userPreferences.priceRange}.\n`;
    }
    if (userPreferences.artStylePreference) {
      prompt += `Pay special attention to games with ${userPreferences.artStylePreference} art style.\n`;
    }
    if (userPreferences.specificQuestion) {
      prompt += `\nUser's specific question: ${userPreferences.specificQuestion}\n`;
    }

    prompt += `\nProvide a JSON response with the following structure:
{
  "overview": "A 2-3 sentence summary of the game collection",
  "statistics": {
    "totalGames": ${games.length},
    "genreBreakdown": { "Genre": count, ... },
    "artStyleBreakdown": { "Style": count, ... },
    "priceRange": {
      "free": count,
      "paid": count,
      "averagePrice": "estimated average"
    }
  },
  "recommendations": [
    { "title": "Game Title", "reason": "Why this game stands out" }
  ],
  "insights": ["Interesting insight 1", "Interesting insight 2", ...]
}`;

    return prompt;
  }

  private generateMockOverview(games: Game[]): GameOverview {
    const genreBreakdown: Record<string, number> = {};
    const artStyleBreakdown: Record<string, number> = {};
    let freeCount = 0;
    let paidCount = 0;

    games.forEach(game => {
      if (game.genre) {
        genreBreakdown[game.genre] = (genreBreakdown[game.genre] || 0) + 1;
      }
      if (game.artStyle) {
        artStyleBreakdown[game.artStyle] = (artStyleBreakdown[game.artStyle] || 0) + 1;
      }
      if (!game.price) {
        freeCount++;
      } else {
        paidCount++;
      }
    });

    return {
      overview: `This collection features ${games.length} diverse indie games spanning multiple genres and art styles, offering both free and premium experiences.`,
      statistics: {
        totalGames: games.length,
        genreBreakdown,
        artStyleBreakdown,
        priceRange: {
          free: freeCount,
          paid: paidCount,
          averagePrice: paidCount > 0 ? '$8.50' : 'N/A'
        }
      },
      recommendations: games.slice(0, 3).map(game => ({
        title: game.title,
        reason: `Features ${game.genre} gameplay with ${game.artStyle} visuals`
      })),
      insights: [
        `${Object.keys(genreBreakdown)[0]} is the most common genre in this collection`,
        `The collection offers a balanced mix of ${freeCount} free and ${paidCount} paid games`,
        `${Object.keys(artStyleBreakdown)[0]} dominates the visual presentation`
      ]
    };
  }

  async askAboutGame(request: GameQuestionRequest): Promise<GameQuestionResponse> {
    const prompt = this.buildGameQuestionPrompt(request);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a knowledgeable game expert. Answer questions about games based on the information provided. Always respond with valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`Groq API error (${response.status}): ${response.statusText}`, errorData);
        
        if (response.status === 429) {
          console.log('Rate limit reached - using mock data instead');
        } else if (response.status === 401) {
          console.log('Authentication failed - check API key at https://console.groq.com/keys - using mock data instead');
        }
        
        // Fall back to mock data
        return this.generateMockGameResponse(request);
      }

      const data = await response.json();
      console.log('LLM Full Response:', data);
      const content = data.choices[0].message.content;
      console.log('LLM Response Content:', content);
      return JSON.parse(content) as GameQuestionResponse;
    } catch (error) {
      console.log('LLM Service using mock data due to error:', error instanceof Error ? error.message : 'Unknown error');
      return this.generateMockGameResponse(request);
    }
  }

  private buildGameQuestionPrompt(request: GameQuestionRequest): string {
    const { game, question } = request;
    
    let prompt = `Game Information:
- Title: ${game.title}
- Author: ${game.author}
- Genre: ${game.genre || 'Unknown'}
- Art Style: ${game.artStyle || 'Unknown'}
- Price: ${game.price || 'Free'}
${game.summary ? `- Description: ${game.summary}` : ''}

User's Question: ${question}

Provide a JSON response with the following structure:
{
  "answer": "A detailed answer to the user's question (2-5 sentences)",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "relatedInfo": ["Additional relevant info 1", "Additional relevant info 2"]
}`;

    return prompt;
  }

  private generateMockGameResponse(request: GameQuestionRequest): GameQuestionResponse {
    const { game, question } = request;
    const lowerQuestion = question.toLowerCase();
    
    // Generate contextual response based on question keywords
    let answer = `${game.title} by ${game.author} is a ${game.genre} game featuring ${game.artStyle} graphics. `;
    
    if (lowerQuestion.includes('gameplay') || lowerQuestion.includes('play')) {
      answer += `As a ${game.genre} game, it likely offers engaging mechanics typical of the genre. `;
    } else if (lowerQuestion.includes('price') || lowerQuestion.includes('cost') || lowerQuestion.includes('worth')) {
      answer += `It's available for ${game.price || 'free'}, which provides good value for a ${game.genre} experience. `;
    } else if (lowerQuestion.includes('art') || lowerQuestion.includes('graphics') || lowerQuestion.includes('visual')) {
      answer += `The game uses ${game.artStyle} art style, which complements its ${game.genre} gameplay well. `;
    } else if (lowerQuestion.includes('beginner') || lowerQuestion.includes('easy') || lowerQuestion.includes('hard')) {
      answer += `${game.genre} games can vary in difficulty, but this one appears accessible to various skill levels. `;
    } else {
      answer += `The game combines ${game.genre} elements with ${game.artStyle} presentation for a unique experience.`;
    }

    const keyPoints = [
      `${game.genre} genre with ${game.artStyle} visuals`,
      `Created by ${game.author}`,
      `Available for ${game.price || 'free'}`
    ];

    const relatedInfo = [
      `Check out the game at: ${game.url || 'itch.io'}`,
      `Similar games in the ${game.genre} genre might interest you`,
      game.price ? 'Consider wishlisting to watch for sales' : 'Free to play - perfect for trying out the genre'
    ];

    return {
      answer,
      keyPoints,
      relatedInfo
    };
  }
}
