import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hook, HookDocument } from './hook.schema';

export interface HookData {
  text: string;
  type: string;
  platform?: string;
}

@Injectable()
export class HookService implements OnModuleInit {
  constructor(
    @InjectModel(Hook.name)
    private hookModel: Model<HookDocument>,
  ) {}

  async onModuleInit() {
    // Initialize if needed
  }

  /**
   * Generate multiple viral hook options for a story
   */
  async generateHooks(story: {
    title: string;
    content: string;
    storyId?: string;
    platform?: string;
  }): Promise<HookData[]> {
    const hooks = this.createHooks(story.title, story.content, story.platform || 'youtube_shorts');
    
    // Save hooks to database if storyId provided
    if (story.storyId) {
      for (const hook of hooks) {
        await this.saveHook({
          ...hook,
          storyId: story.storyId,
        });
      }
    }
    
    return hooks;
  }

  /**
   * Create hook variations based on story content
   */
  private createHooks(title: string, content: string, platform: string): HookData[] {
    const hooks: HookData[] = [];
    const titleWords = title.split(' ').filter(w => w.length > 3);
    const shortTitle = titleWords.slice(0, 4).join(' ');
    
    // Question hooks
    hooks.push({
      text: `What would you do if ${shortTitle} happened to you? 🤔`,
      type: 'question',
      platform,
    });
    
    hooks.push({
      text: `Is ${titleWords[0]} right or wrong? Let me know 👇`,
      type: 'question',
      platform,
    });

    // Cliffhanger hooks
    hooks.push({
      text: `What happened next will shock you... 😱`,
      type: 'cliffhanger',
      platform,
    });
    
    hooks.push({
      text: `You won't believe what happens at the end...`,
      type: 'cliffhanger',
      platform,
    });

    // Shock hooks
    hooks.push({
      text: `This literally just happened and I'm shook 🤯`,
      type: 'shock',
      platform,
    });
    
    hooks.push({
      text: `POV: You just discovered ${shortTitle}...`,
      type: 'pov',
      platform,
    });

    // Statement hooks
    hooks.push({
      text: `Everyone needs to hear this story about ${shortTitle}`,
      type: 'statement',
      platform,
    });

    // Challenge hooks
    hooks.push({
      text: `Bet you can't guess what happens next 🫣`,
      type: 'challenge',
      platform,
    });

    return hooks;
  }

  /**
   * Save a hook to the database
   */
  async saveHook(hook: {
    storyId: string;
    text: string;
    type: string;
    platform?: string;
  }): Promise<HookDocument> {
    const newHook = new this.hookModel(hook);
    return newHook.save();
  }

  /**
   * Get all hooks for a story
   */
  async getHooksByStory(storyId: string): Promise<HookDocument[]> {
    return this.hookModel.find({ storyId }).exec();
  }

  /**
   * Get approved hooks
   */
  async getApprovedHooks(limit: number = 25): Promise<HookDocument[]> {
    return this.hookModel
      .find({ isApproved: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Approve a hook
   */
  async approveHook(id: string): Promise<HookDocument | null> {
    return this.hookModel
      .findByIdAndUpdate(id, { isApproved: true, approvedAt: new Date() }, { new: true })
      .exec();
  }

  /**
   * Delete a hook
   */
  async deleteHook(id: string): Promise<boolean> {
    const result = await this.hookModel.findByIdAndDelete(id).exec();
    return !!result;
  }
}
