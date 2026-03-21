import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VoiceoverPrepDocument = VoiceoverPrep & Document;

@Schema({ timestamps: true })
export class VoiceoverPrep {
  @Prop({ required: true })
  scriptId: string;

  @Prop({ required: true })
  storyId: string;

  @Prop({ required: true })
  fullScript: string;

  @Prop({ required: true })
  voiceoverText: string; // Cleaned up text for voiceover

  @Prop()
  voiceStyle: string; // 'conversational', 'dramatic', 'news', 'narration'

  @Prop()
  estimatedDuration: number; // seconds

  @Prop()
  wordCount: number;

  @Prop({ type: [String], default: [] })
  pauseMarkers: string[]; // Where to add pauses

  @Prop({ type: [String], default: [] })
  emphasisWords: string[]; // Words to emphasize

  @Prop()
  srtContent: string; // SRT subtitle file content

  @Prop({ default: false })
  isApproved: boolean;

  @Prop()
  approvedAt: Date;
}

export const VoiceoverPrepSchema = SchemaFactory.createForClass(VoiceoverPrep);
