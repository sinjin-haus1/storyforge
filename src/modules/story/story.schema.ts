import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type StoryDocument = Story & Document;

@Schema({ timestamps: true })
export class Story {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  source: string; // reddit, twitter, etc.

  @Prop({ required: true })
  sourceUrl: string;

  @Prop()
  content: string;

  @Prop()
  author: string;

  @Prop()
  upvotes: number;

  @Prop()
  numComments: number;

  @Prop()
  subreddit: string;

  @Prop({ default: 'pending' })
  status: string; // pending, processed, script_generated

  @Prop()
  processedAt: Date;
}

export const StorySchema = SchemaFactory.createForClass(Story);
