import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExtractedStory, ExtractedStoryDocument } from './ai-story.schema';
import { RedditService } from '../reddit/reddit.service';
import { TwitterService } from '../twitter/twitter.service';

export interface StoryExtractionResult {
  sourceId: string;
  sourcePlatform: string;
  sourceTitle: string;
  sourceText: string;
  author: string;
  extractedNarrative: string;
  storyType: string;
  keyEvents: string[];
  characters: string[];
  emotionalHooks: string[];
  videoPotential: string;
  engagementScore: number;
}

@Injectable()
export class AiStoryService {
  constructor(
    @InjectModel(ExtractedStory.name)
    private storyModel: Model<ExtractedStoryDocument>,
    private readonly redditService: RedditService,
    private readonly twitterService: TwitterService,
  ) {}

  // Extract story from a Reddit post
  async extractFromReddit(postId: string): Promise<ExtractedStoryDocument | null> {
    // Get the Reddit post (this would be from DB in production)
    // For now, we'll simulate the extraction
    const mockPost = await this.redditService.getPosts(undefined, undefined, undefined, 1);
    
    const result = await this.extractStory({
      sourceId: postId,
      sourcePlatform: 'reddit',
      sourceTitle: 'Sample Reddit Post Title',
      sourceText: 'This is the full story content that needs to be analyzed...',
      author: 'reddit_user',
    });

    return this.saveExtractedStory(result);
  }

  // Extract story from a Twitter post
  async extractFromTwitter(tweetId: string): Promise<ExtractedStoryDocument | null> {
    const result = await this.extractStory({
      sourceId: tweetId,
      sourcePlatform: 'twitter',
      sourceTitle: 'Sample Tweet',
      sourceText: 'This is the tweet content that needs to be analyzed...',
      author: 'twitter_user',
    });

    return this.saveExtractedStory(result);
  }

  // Extract stories from unprocessed posts
  async extractFromUnprocessedPosts(limit: number = 5): Promise<ExtractedStoryDocument[]> {
    const extractedStories: ExtractedStoryDocument[] = [];
    
    // Get unprocessed Reddit posts
    const redditPosts = await this.redditService.getUnprocessedPosts(Math.ceil(limit / 2));
    
    for (const post of redditPosts) {
      try {
        const result = await this.extractStory({
          sourceId: post.postId,
          sourcePlatform: 'reddit',
          sourceTitle: post.title,
          sourceText: post.selftext || '',
          author: post.author,
        });
        
        const savedStory = await this.saveExtractedStory(result);
        await this.redditService.markAsProcessed(post.postId);
        extractedStories.push(savedStory);
      } catch (error) {
        console.error(`Error extracting story from Reddit post ${post.postId}:`, error);
      }
    }

    // Get unprocessed Twitter posts
    const twitterPosts = await this.twitterService.getUnprocessedPosts(Math.ceil(limit / 2));
    
    for (const post of twitterPosts) {
      try {
        const result = await this.extractStory({
          sourceId: post.tweetId,
          sourcePlatform: 'twitter',
          sourceTitle: post.text.substring(0, 50),
          sourceText: post.text,
          author: post.username,
        });
        
        const savedStory = await this.saveExtractedStory(result);
        await this.twitterService.markAsProcessed(post.tweetId);
        extractedStories.push(savedStory);
      } catch (error) {
        console.error(`Error extracting story from Twitter post ${post.tweetId}:`, error);
      }
    }

    return extractedStories;
  }

  // Core AI story extraction logic (simulated - would use LLM in production)
  private async extractStory(data: {
    sourceId: string;
    sourcePlatform: string;
    sourceTitle: string;
    sourceText: string;
    author: string;
  }): Promise<StoryExtractionResult> {
    // In production, this would call an LLM API (OpenAI, Anthropic, etc.)
    // to analyze the text and extract the story elements
    
    // For now, we'll simulate the AI extraction
    const title = data.sourceTitle.toLowerCase();
    
    // Determine story type
    let storyType = 'drama';
    if (title.includes('aita') || title.includes('am i the')) storyType = 'aita';
    else if (title.includes('confession')) storyType = 'confession';
    else if (title.includes('mystery') || title.includes('secret')) storyType = 'mystery';
    else if (title.includes('inspiration') || title.includes('saved')) storyType = 'inspiration';
    
    // Generate extracted narrative (simulated)
    const extractedNarrative = this.generateNarrative(data.sourceText, storyType);
    
    // Extract key events (simulated)
    const keyEvents = this.extractKeyEvents(data.sourceText);
    
    // Identify characters (simulated)
    const characters = this.identifyCharacters(data.sourceText);
    
    // Extract emotional hooks
    const emotionalHooks = this.extractEmotionalHooks(storyType);
    
    // Assess video potential
    const videoPotential = this.assessVideoPotential(storyType, keyEvents.length);
    
    // Calculate engagement score
    const engagementScore = this.calculateEngagementScore(storyType, keyEvents.length, emotionalHooks.length);

    return {
      sourceId: data.sourceId,
      sourcePlatform: data.sourcePlatform,
      sourceTitle: data.sourceTitle,
      sourceText: data.sourceText,
      author: data.author,
      extractedNarrative,
      storyType,
      keyEvents,
      characters,
      emotionalHooks,
      videoPotential,
      engagementScore,
    };
  }

  // Generate a narrative from raw text (simulated)
  private generateNarrative(text: string, storyType: string): string {
    // In production, this would use an LLM
    const narratives: Record<string, string> = {
      aita: "This is a story about a moral dilemma where the protagonist must choose between their principles and their relationships...",
      confession: "In this confession, someone reveals a deeply personal secret that they've been holding onto...",
      mystery: "A mysterious series of events unfolds that leaves everyone questioning what is real...",
      drama: "A dramatic series of events takes place that affects multiple people...",
      inspiration: "An inspirational story of overcoming adversity and finding hope...",
    };
    
    return narratives[storyType] || narratives.drama;
  }

  // Extract key events from text (simulated)
  private extractKeyEvents(text: string): string[] {
    // In production, this would use NLP/LLM
    const eventTemplates = [
      "The initial incident occurs",
      "Tensions begin to rise",
      "A critical decision is made",
      "The consequences unfold",
      "The resolution is reached",
    ];
    
    return eventTemplates.slice(0, Math.floor(Math.random() * 3) + 2);
  }

  // Identify characters (simulated)
  private identifyCharacters(text: string): string[] {
    // In production, this would use NER
    return ['Protagonist', 'Other Party', 'Witness'];
  }

  // Extract emotional hooks based on story type
  private extractEmotionalHooks(storyType: string): string[] {
    const hooks: Record<string, string[]> = {
      aita: ['Moral tension', 'Relatability', 'Judgment anticipation'],
      confession: ['Secret revealed', 'Emotional release', 'Consequence fear'],
      mystery: ['Curiosity', 'Suspense', 'Unexpected twist'],
      drama: ['Conflict', 'Empathy', 'Resolution desire'],
      inspiration: ['Hope', 'Triumph', 'Motivation'],
    };
    
    return hooks[storyType] || hooks.drama;
  }

  // Assess video potential
  private assessVideoPotential(storyType: string, eventCount: number): string {
    let score = 50;
    
    // Story type bonuses
    const typeScores: Record<string, number> = {
      aita: 90,
      confession: 85,
      mystery: 95,
      drama: 70,
      inspiration: 75,
    };
    
    score = typeScores[storyType] || 70;
    
    // More events = higher potential
    score += eventCount * 5;
    
    if (score >= 90) return 'Excellent - High viral potential';
    if (score >= 75) return 'Good - Solid engagement expected';
    if (score >= 50) return 'Moderate - May need editing';
    return 'Low - Consider alternative';
  }

  // Calculate engagement score
  private calculateEngagementScore(storyType: string, eventCount: number, hookCount: number): number {
    let score = 50;
    
    // Story type base scores
    const typeScores: Record<string, number> = {
      aita: 85,
      confession: 80,
      mystery: 90,
      drama: 65,
      inspiration: 70,
    };
    
    score = typeScores[storyType] || 65;
    
    // Add points for more events and hooks
    score += eventCount * 3;
    score += hookCount * 2;
    
    // Cap at 100
    return Math.min(score, 100);
  }

  // Save extracted story to database
  private async saveExtractedStory(result: StoryExtractionResult): Promise<ExtractedStoryDocument> {
    const story = new this.storyModel(result);
    return story.save();
  }

  // Get all extracted stories
  async getStories(approved?: boolean, limit: number = 25): Promise<ExtractedStoryDocument[]> {
    const query: any = {};
    if (approved !== undefined) query.isApproved = approved;
    
    return this.storyModel
      .find(query)
      .sort({ engagementScore: -1, createdAt: -1 })
      .limit(limit)
      .exec();
  }

  // Get story by ID
  async getStoryById(id: string): Promise<ExtractedStoryDocument | null> {
    return this.storyModel.findById(id).exec();
  }

  // Approve a story
  async approveStory(id: string): Promise<ExtractedStoryDocument | null> {
    return this.storyModel
      .findByIdAndUpdate(id, { isApproved: true, approvedAt: new Date() }, { new: true })
      .exec();
  }

  // Delete a story
  async deleteStory(id: string): Promise<boolean> {
    const result = await this.storyModel.findByIdAndDelete(id).exec();
    return !!result;
  }
}
