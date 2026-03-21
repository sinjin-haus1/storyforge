import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RedditSubscriptionDocument = RedditSubscription & Document;

@Schema({ timestamps: true })
export class RedditSubscription {
  @Prop({ required: true })
  subreddit: string;

  @Prop({ default: 100 })
  minUpvotes: number;

  @Prop({ default: 24 })
  hoursBack: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [String], default: [] })
  keywords: string[];

  @Prop({ type: [String], default: [] })
  excludeKeywords: string[];
}

export const RedditSubscriptionSchema = SchemaFactory.createForClass(RedditSubscription);
