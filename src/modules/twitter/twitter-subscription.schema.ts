import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TwitterSubscriptionDocument = TwitterSubscription & Document;

@Schema({ timestamps: true })
export class TwitterSubscription {
  @Prop({ required: true })
  hashtag: string;

  @Prop({ required: true })
  keyword: string;

  @Prop({ default: 1000 })
  minRetweets: number;

  @Prop({ default: 24 })
  hoursBack: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [String], default: [] })
  excludeKeywords: string[];
}

export const TwitterSubscriptionSchema = SchemaFactory.createForClass(TwitterSubscription);
