import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RedditPostDocument = RedditPost & Document;

@Schema({ timestamps: true })
export class RedditPost {
  @Prop({ required: true })
  postId: string;

  @Prop({ required: true })
  subreddit: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  selftext: string;

  @Prop({ required: true })
  author: string;

  @Prop({ required: true })
  upvotes: number;

  @Prop()
  upvoteRatio: number;

  @Prop()
  numComments: number;

  @Prop()
  url: string;

  @Prop({ required: true })
  permalink: string;

  @Prop()
  createdUtc: Date;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: false })
  isProcessed: boolean;

  @Prop()
  processedAt: Date;
}

export const RedditPostSchema = SchemaFactory.createForClass(RedditPost);
