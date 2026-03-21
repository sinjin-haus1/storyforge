import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TwitterSubscription, TwitterSubscriptionDocument } from './twitter-subscription.schema';
import { TwitterPost, TwitterPostDocument } from './twitter-post.schema';

export interface TwitterPostData {
  tweetId: string;
  username: string;
  displayName: string;
  text: string;
  retweetCount: number;
  likeCount?: number;
  replyCount?: number;
  permalink: string;
  createdAt: Date;
  hashtags: string[];
  mentions: string[];
  isVerified?: boolean;
}

@Injectable()
export class TwitterService {
  constructor(
    @InjectModel(TwitterSubscription.name)
    private subscriptionModel: Model<TwitterSubscriptionDocument>,
    @InjectModel(TwitterPost.name)
    private postModel: Model<TwitterPostDocument>,
  ) {}

  // Create a new hashtag/keyword subscription
  async createSubscription(
    data: Partial<TwitterSubscription>,
  ): Promise<TwitterSubscriptionDocument> {
    const subscription = new this.subscriptionModel(data);
    return subscription.save();
  }

  // Get all active subscriptions
  async getSubscriptions(): Promise<TwitterSubscriptionDocument[]> {
    return this.subscriptionModel.find({ isActive: true }).exec();
  }

  // Update subscription
  async updateSubscription(
    id: string,
    data: Partial<TwitterSubscription>,
  ): Promise<TwitterSubscriptionDocument | null> {
    return this.subscriptionModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
  }

  // Delete subscription
  async deleteSubscription(id: string): Promise<boolean> {
    const result = await this.subscriptionModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  // Fetch posts by hashtag or keyword (simulated - real API would use Twitter API v2)
  async fetchPosts(
    keyword: string,
    minRetweets: number = 1000,
    limit: number = 25,
  ): Promise<TwitterPostData[]> {
    // In production, this would use Twitter API v2 with OAuth
    // For now, we'll return mock data that simulates Twitter API response
    const mockPosts = this.generateMockTwitterPosts(keyword, minRetweets, limit);
    
    // Store fetched posts
    for (const post of mockPosts) {
      await this.upsertPost(post);
    }
    
    return mockPosts;
  }

  // Generate mock Twitter posts for demonstration
  private generateMockTwitterPosts(
    keyword: string,
    minRetweets: number,
    limit: number,
  ): TwitterPostData[] {
    const storyTemplates = [
      { 
        text: `This is insane! I just discovered something unbelievable about ${keyword}. Thread 🧵👇`,
        retweets: 12500,
        likes: 45000,
      },
      { 
        text: `Everyone needs to know about what happened with ${keyword}. This changed everything!`,
        retweets: 8900,
        likes: 32000,
      },
      { 
        text: `The ${keyword} story that went viral today is mind-blowing. Here's what really happened...`,
        retweets: 6700,
        likes: 28000,
      },
      { 
        text: `I've been following the ${keyword} situation for months. Here's my take. (Not clickbait)`,
        retweets: 4500,
        likes: 18000,
      },
      { 
        text: `Breaking: ${keyword} just revealed something that no one expected. This is huge!`,
        retweets: 15200,
        likes: 52000,
      },
      { 
        text: `The ${keyword} drama continues... Someone just exposed the truth!`,
        retweets: 9200,
        likes: 38000,
      },
      { 
        text: `POV: You just found out the real story behind ${keyword} 😱`,
        retweets: 7800,
        likes: 31000,
      },
      { 
        text: `Unpopular opinion: ${keyword} isn't what people think. Let me explain...`,
        retweets: 3400,
        likes: 12000,
      },
    ];

    const usernames = [
      { username: 'viral_stories', displayName: 'Viral Stories', verified: true },
      { username: 'daily_drama', displayName: 'Daily Drama', verified: false },
      { username: 'tea_spiller', displayName: 'Tea Spiller', verified: true },
      { username: 'story_time_', displayName: 'Story Time', verified: false },
      { username: 'trend_alert', displayName: 'Trend Alert', verified: true },
    ];

    return storyTemplates
      .filter(s => s.retweets >= minRetweets)
      .slice(0, limit)
      .map((s, i) => {
        const user = usernames[i % usernames.length];
        return {
          tweetId: `twitter_${keyword}_${Date.now()}_${i}`,
          username: user.username,
          displayName: user.displayName,
          text: s.text,
          retweetCount: s.retweets,
          likeCount: s.likes,
          replyCount: Math.floor(s.retweets * 0.15),
          permalink: `https://twitter.com/${user.username}/status/123456789`,
          createdAt: new Date(Date.now() - Math.random() * 86400000 * 3),
          hashtags: [keyword.toLowerCase().replace('#', ''), 'viral', 'story'],
          mentions: [],
          isVerified: user.verified,
        };
      });
  }

  // Upsert post to database
  private async upsertPost(post: TwitterPostData): Promise<TwitterPostDocument> {
    return this.postModel
      .findOneAndUpdate(
        { tweetId: post.tweetId },
        { ...post, updatedAt: new Date() },
        { upsert: true, new: true },
      )
      .exec();
  }

  // Get posts from database with filters
  async getPosts(
    keyword?: string,
    minRetweets?: number,
    limit: number = 25,
  ): Promise<TwitterPostDocument[]> {
    const query: any = {};
    
    if (keyword) {
      query.$or = [
        { hashtags: keyword.toLowerCase().replace('#', '') },
        { text: { $regex: keyword, $options: 'i' } },
      ];
    }
    if (minRetweets) query.retweetCount = { $gte: minRetweets };
    
    return this.postModel
      .find(query)
      .sort({ retweetCount: -1 })
      .limit(limit)
      .exec();
  }

  // Mark post as processed
  async markAsProcessed(tweetId: string): Promise<void> {
    await this.postModel
      .findOneAndUpdate(
        { tweetId },
        { isProcessed: true, processedAt: new Date() },
      )
      .exec();
  }

  // Get unprocessed posts for AI processing
  async getUnprocessedPosts(limit: number = 10): Promise<TwitterPostDocument[]> {
    return this.postModel
      .find({ isProcessed: false })
      .sort({ retweetCount: -1 })
      .limit(limit)
      .exec();
  }
}
