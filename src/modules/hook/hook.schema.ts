import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HookDocument = Hook & Document;

@Schema({ timestamps: true })
export class Hook {
  @Prop({ required: true })
  storyId: string;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true })
  type: string; // 'question', 'statement', 'cliffhanger', 'shock', 'pov', 'challenge'

  @Prop()
  platform: string; // 'youtube_shorts', 'tiktok', 'instagram_reels'

  @Prop({ default: 0 })
  estimatedViews: number;

  @Prop({ default: false })
  isApproved: boolean;

  @Prop()
  approvedAt: Date;
}

export const HookSchema = SchemaFactory.createForClass(Hook);
