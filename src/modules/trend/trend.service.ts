import { Injectable } from '@nestjs/common';

export interface TrendData {
  platform: string;
  topic: string;
  hashtags: string[];
  engagement: number;
  category: string;
}

@Injectable()
export class TrendService {
  private trends: TrendData[] = [];

  async getTrends(platform?: string): Promise<TrendData[]> {
    if (platform) {
      return this.trends.filter(t => t.platform === platform);
    }
    return this.trends;
  }

  async addTrend(trend: TrendData): Promise<TrendData> {
    this.trends.push(trend);
    return trend;
  }

  getFacelessYouTubeTrends(): TrendData[] {
    // Common trending niches for faceless YouTube
    return [
      {
        platform: 'youtube',
        topic: 'True Crime Stories',
        hashtags: ['truecrime', 'mystery', 'unsolved'],
        engagement: 950000,
        category: 'story',
      },
      {
        platform: 'youtube',
        topic: 'Reddit Stories',
        hashtags: ['reddit', 'aita', 'storytime'],
        engagement: 890000,
        category: 'story',
      },
      {
        platform: 'youtube',
        topic: 'Mystery/Unexplained',
        hashtags: ['mystery', 'unsolved', 'glitch'],
        engagement: 780000,
        category: 'story',
      },
      {
        platform: 'youtube',
        topic: 'Moral Dilemmas',
        hashtags: ['moral', 'ethical', 'debate'],
        engagement: 650000,
        category: 'discussion',
      },
      {
        platform: 'youtube',
        topic: 'Life Lessons',
        hashtags: ['life', 'lessons', 'motivation'],
        engagement: 720000,
        category: 'educational',
      },
    ];
  }
}
