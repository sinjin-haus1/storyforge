import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExtractedStoryDocument = ExtractedStory & Document;

@Schema({ timestamps: true })
export class ExtractedStory {
  @Prop({ required: true })
  sourceId: string; // Reddit post ID or Twitter tweet ID

  @Prop({ required: true })
  sourcePlatform: string; // 'reddit' or 'twitter'

  @Prop({ required: true })
  sourceTitle: string;

  @Prop()
  sourceText: string;

  @Prop({ required: true })
  author: string;

  @Prop({ required: true })
  extractedNarrative: string; // The AI-extracted story narrative

  @Prop()
  storyType: string; // 'confession', 'aita', 'mystery', 'drama', 'inspiration', etc.

  @Prop()
  keyEvents: string[]; // Key events in the story

  @Prop()
  characters: string[]; // Characters involved

  @Prop()
  emotionalHooks: string[]; // Emotional elements that make it engaging

  @Prop()
  videoPotential: string; // Assessment of video potential

  @Prop({ default: 0 })
  engagementScore: number; // AI-assigned engagement score (0-100)

  @Prop({ default: false })
  isApproved: boolean;

  @Prop()
  approvedAt: Date;
}

export const ExtractedStorySchema = SchemaFactory.createForClass(ExtractedStory);
