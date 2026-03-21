import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TwitterPostDocument = TwitterPost & Document;

@Schema({ timestamps: true })
export class TwitterPost {
  @Prop({ required: true })
  tweetId: string;

  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  displayName: string;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true })
  retweetCount: number;

  @Prop()
  likeCount: number;

  @Prop()
  replyCount: number;

  @Prop({ required: true })
  permalink: string;

  @Prop()
  createdAt: Date;

  @Prop({ type: [String], default: [] })
  hashtags: string[];

  @Prop({ type: [String], default: [] })
  mentions: string[];

  @Prop()
  isVerified: boolean;

  @Prop({ default: false })
  isProcessed: boolean;

  @Prop()
  processedAt: Date;
}

export const TwitterPostSchema = SchemaFactory.createForClass(TwitterPost);
