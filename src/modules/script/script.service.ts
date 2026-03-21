import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Script, ScriptDocument } from './script.schema';

export interface GeneratedScript {
  title: string;
  hook: string;
  intro: string;
  body: string;
  outro: string;
  fullScript: string;
  estimatedDuration: number; // seconds
  tags: string[];
  videoStyle?: string;
  tone?: string;
}

export interface HookOption {
  text: string;
  type: string; // question, statement, cliffhanger, shock
}

@Injectable()
export class ScriptService implements OnModuleInit {
  constructor(
    @InjectModel(Script.name)
    private scriptModel: Model<ScriptDocument>,
  ) {}

  async onModuleInit() {
    // Initialize if needed
  }

  /**
   * Generate a faceless YouTube script from a story
   * In production, this would call an LLM API
   */
  async generateScript(story: {
    title: string;
    content: string;
    source: string;
    author?: string;
    storyId?: string;
    videoStyle?: string;
    tone?: string;
  }): Promise<GeneratedScript> {
    // Generate AI-powered script based on story
    // This is a placeholder - would integrate with OpenAI/MiniMax/etc
    
    const title = this.generateTitle(story.title);
    const hook = this.generateHook(story.title);
    const intro = this.generateIntro(story.title, story.author);
    const body = this.generateBody(story.content, story.title);
    const outro = this.generateOutro(story.title);
    
    const fullScript = `${intro}\n\n${body}\n\n${outro}`;
    const estimatedDuration = Math.ceil(fullScript.split(' ').length / 150 * 60); // ~150 wpm
    
    const scriptData = {
      title,
      hook,
      intro,
      body,
      outro,
      fullScript,
      estimatedDuration,
      tags: this.generateTags(story.title, story.source),
      videoStyle: story.videoStyle || 'narrative',
      tone: story.tone || 'neutral',
    };

    // Save to database
    if (story.storyId) {
      await this.saveScript({
        ...scriptData,
        storyId: story.storyId,
      });
    }

    return scriptData;
  }

  /**
   * Save a generated script to the database
   */
  async saveScript(script: {
    storyId: string;
    title: string;
    hook: string;
    intro: string;
    body: string;
    outro: string;
    fullScript: string;
    estimatedDuration: number;
    tags: string[];
    videoStyle?: string;
    tone?: string;
  }): Promise<ScriptDocument> {
    const newScript = new this.scriptModel(script);
    return newScript.save();
  }

  /**
   * Get all generated scripts
   */
  async getScripts(approved?: boolean, limit: number = 25): Promise<ScriptDocument[]> {
    const query: any = {};
    if (approved !== undefined) query.isApproved = approved;
    
    return this.scriptModel
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Get script by ID
   */
  async getScriptById(id: string): Promise<ScriptDocument | null> {
    return this.scriptModel.findById(id).exec();
  }

  /**
   * Approve a script
   */
  async approveScript(id: string): Promise<ScriptDocument | null> {
    return this.scriptModel
      .findByIdAndUpdate(id, { isApproved: true, approvedAt: new Date() }, { new: true })
      .exec();
  }

  /**
   * Delete a script
   */
  async deleteScript(id: string): Promise<boolean> {
    const result = await this.scriptModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  /**
   * Generate multiple hook options for Shorts
   */
  async generateHooks(storyTitle: string): Promise<HookOption[]> {
    return [
      {
        text: `What happened to ${storyTitle.split(' ').slice(0, 3).join(' ')} will shock you...`,
        type: 'cliffhanger',
      },
      {
        text: `Everyone is debating about ${storyTitle.split(' ').slice(0, 4).join(' ')}`,
        type: 'question',
      },
      {
        text: `This story changed everything I thought I knew about ${storyTitle.split(' ').slice(-2).join(' ')}`,
        type: 'statement',
      },
      {
        text: `POV: You just discovered ${storyTitle.split(' ').slice(0, 3).join(' ')}`,
        type: 'shock',
      },
    ];
  }

  private generateTitle(storyTitle: string): string {
    const templates = [
      `The Untold Story of ${storyTitle}`,
      `What Really Happened: ${storyTitle}`,
      `${storyTitle} - The Full Story`,
      `You Won't Believe What Happened With ${storyTitle}`,
      `The Truth About ${storyTitle}`,
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateHook(storyTitle: string): string {
    return `What if everything you knew about ${storyTitle} was wrong? Stay tuned to find out...`;
  }

  private generateIntro(storyTitle: string, author?: string): string {
    const authorText = author ? ` (story by ${author})` : '';
    return `Today we're diving into ${storyTitle}${authorText}. This is one you won't want to miss.`;
  }

  private generateBody(content: string, title: string): string {
    // Extract key points from content and format for video
    if (content.length > 500) {
      return content.substring(0, 500) + '... [Full story would be expanded here]';
    }
    return content || `Here's the full story behind ${title}...`;
  }

  private generateOutro(storyTitle: string): string {
    return `So what do you think about ${storyTitle}? Let me know in the comments below. If you enjoyed this story, don't forget to like and subscribe for more content like this.`;
  }

  private generateTags(title: string, source: string): string[] {
    const tags = [source, 'story', 'faceless', 'youtube'];
    const words = title.split(' ').filter(w => w.length > 3);
    return [...tags, ...words.slice(0, 3)];
  }
}
