import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Story, StoryDocument } from './story.schema';

@Injectable()
export class StoryService {
  constructor(
    @InjectModel(Story.name) private storyModel: Model<StoryDocument>,
  ) {}

  async createStory(storyData: Partial<Story>): Promise<Story> {
    const story = new this.storyModel(storyData);
    return story.save();
  }

  async findAll(filter?: any): Promise<Story[]> {
    return this.storyModel.find(filter || {}).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Story> {
    return this.storyModel.findById(id).exec();
  }

  async updateStatus(id: string, status: string): Promise<Story> {
    return this.storyModel.findByIdAndUpdate(
      id,
      { status, processedAt: new Date() },
      { new: true },
    ).exec();
  }

  async deleteStory(id: string): Promise<any> {
    return this.storyModel.findByIdAndDelete(id).exec();
  }

  async getTrendingSubreddits(): Promise<string[]> {
    // Common trending subreddits for faceless YouTube content
    return [
      'r/todayilearned',
      'r/AskReddit',
      'r/AmItheAsshole',
      'r/relationship_advice',
      'r/progresspics',
      'r/MaliciousCompliance',
      'r/EntitledParents',
      'r/choosingbeggars',
      'r/idontworkherelady',
      'r/Prorevenge',
      'r/nosleep',
      'r/LetsNotMeet',
      'r/Glitch_in_the_Matrix',
    ];
  }
}
