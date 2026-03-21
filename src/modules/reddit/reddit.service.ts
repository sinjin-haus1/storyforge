import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RedditSubscription, RedditSubscriptionDocument } from './reddit-subscription.schema';
import { RedditPost, RedditPostDocument } from './reddit-post.schema';

export interface RedditPostData {
  postId: string;
  subreddit: string;
  title: string;
  selftext?: string;
  author: string;
  upvotes: number;
  upvoteRatio?: number;
  numComments?: number;
  url?: string;
  permalink: string;
  createdUtc: Date;
  tags?: string[];
}

@Injectable()
export class RedditService implements OnModuleInit {
  private redditApiUrl = 'https://www.reddit.com';

  constructor(
    @InjectModel(RedditSubscription.name)
    private subscriptionModel: Model<RedditSubscriptionDocument>,
    @InjectModel(RedditPost.name)
    private postModel: Model<RedditPostDocument>,
  ) {}

  async onModuleInit() {
    // Initialize if needed
  }

  // Create a new subreddit subscription
  async createSubscription(
    data: Partial<RedditSubscription>,
  ): Promise<RedditSubscriptionDocument> {
    const subscription = new this.subscriptionModel(data);
    return subscription.save();
  }

  // Get all subscriptions
  async getSubscriptions(): Promise<RedditSubscriptionDocument[]> {
    return this.subscriptionModel.find({ isActive: true }).exec();
  }

  // Update subscription
  async updateSubscription(
    id: string,
    data: Partial<RedditSubscription>,
  ): Promise<RedditSubscriptionDocument | null> {
    return this.subscriptionModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
  }

  // Delete subscription
  async deleteSubscription(id: string): Promise<boolean> {
    const result = await this.subscriptionModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  // Fetch posts from a subreddit (simulated for now - real API would need OAuth)
  async fetchSubredditPosts(
    subreddit: string,
    minUpvotes: number = 100,
    limit: number = 25,
  ): Promise<RedditPostData[]> {
    // In production, this would use Reddit API with OAuth
    // For now, we'll return mock data that simulates Reddit API response
    const mockPosts = this.generateMockRedditPosts(subreddit, minUpvotes, limit);
    
    // Store fetched posts
    for (const post of mockPosts) {
      await this.upsertPost(post);
    }
    
    return mockPosts;
  }

  // Generate mock Reddit posts for demonstration
  private generateMockRedditPosts(
    subreddit: string,
    minUpvotes: number,
    limit: number,
  ): RedditPostData[] {
    const storyTemplates = [
      { title: "I caught my neighbor doing something illegal", upvotes: 4500 },
      { title: "AITA for not inviting my estranged father to my wedding", upvotes: 8200 },
      { title: "My boss asked me to do something extremely unethical", upvotes: 12000 },
      { title: "I discovered my best friend's dark secret", upvotes: 6700 },
      { title: "The strangest thing happened at work today", upvotes: 3400 },
      { title: "My family has been keeping a huge secret", upvotes: 15000 },
      { title: "I found evidence of corporate fraud at my company", upvotes: 9200 },
      { title: "A stranger saved my life and then disappeared", upvotes: 11000 },
      { title: "My roommate has been living a double life", upvotes: 5600 },
      { title: "The conspiracy theory turned out to be true", upvotes: 18000 },
    ];

    return storyTemplates
      .filter(s => s.upvotes >= minUpvotes)
      .slice(0, limit)
      .map((s, i) => ({
        postId: `reddit_${subreddit}_${Date.now()}_${i}`,
        subreddit: subreddit.replace('r/', ''),
        title: s.title,
        selftext: `This is the full story about ${s.title.toLowerCase()}. It all started when...`,
        author: `throwaway_account_${i}`,
        upvotes: s.upvotes,
        upvoteRatio: 0.85,
        numComments: Math.floor(s.upvotes * 0.1),
        url: `https://reddit.com/r/${subreddit}/comments/abc123`,
        permalink: `/r/${subreddit}/comments/abc123/`,
        createdUtc: new Date(Date.now() - Math.random() * 86400000 * 7),
        tags: this.extractTags(s.title),
      }));
  }

  // Extract tags from post title
  private extractTags(title: string): string[] {
    const tags = [];
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('aita') || lowerTitle.includes('am i the')) tags.push('aita');
    if (lowerTitle.includes('confession')) tags.push('confession');
    if (lowerTitle.includes('secret')) tags.push('secret');
    if (lowerTitle.includes('illegal') || lowerTitle.includes('fraud')) tags.push('crime');
    if (lowerTitle.includes('work') || lowerTitle.includes('boss')) tags.push('work');
    if (lowerTitle.includes('family') || lowerTitle.includes('parent')) tags.push('family');
    if (lowerTitle.includes('stranger') || lowerTitle.includes('saved')) tags.push('rescue');
    
    return tags;
  }

  // Upsert post to database
  private async upsertPost(post: RedditPostData): Promise<RedditPostDocument> {
    return this.postModel
      .findOneAndUpdate(
        { postId: post.postId },
        { ...post, updatedAt: new Date() },
        { upsert: true, new: true },
      )
      .exec();
  }

  // Get posts from database with filters
  async getPosts(
    subreddit?: string,
    minUpvotes?: number,
    tags?: string[],
    limit: number = 25,
  ): Promise<RedditPostDocument[]> {
    const query: any = {};
    
    if (subreddit) query.subreddit = subreddit;
    if (minUpvotes) query.upvotes = { $gte: minUpvotes };
    if (tags && tags.length > 0) query.tags = { $in: tags };
    
    return this.postModel
      .find(query)
      .sort({ upvotes: -1 })
      .limit(limit)
      .exec();
  }

  // Mark post as processed
  async markAsProcessed(postId: string): Promise<void> {
    await this.postModel
      .findOneAndUpdate(
        { postId },
        { isProcessed: true, processedAt: new Date() },
      )
      .exec();
  }

  // Get unprocessed posts for AI processing
  async getUnprocessedPosts(limit: number = 10): Promise<RedditPostDocument[]> {
    return this.postModel
      .find({ isProcessed: false })
      .sort({ upvotes: -1 })
      .limit(limit)
      .exec();
  }
}
