import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ScriptDocument = Script & Document;

@Schema({ timestamps: true })
export class Script {
  @Prop({ required: true })
  storyId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  hook: string;

  @Prop({ required: true })
  intro: string;

  @Prop({ required: true })
  body: string;

  @Prop({ required: true })
  outro: string;

  @Prop({ required: true })
  fullScript: string;

  @Prop({ default: 300 })
  estimatedDuration: number; // seconds

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  videoStyle: string; // 'narrative', 'commentary', 'educational'

  @Prop()
  tone: string; // 'serious', 'dramatic', 'neutral', 'humorous'

  @Prop({ default: false })
  isApproved: boolean;

  @Prop()
  approvedAt: Date;
}

export const ScriptSchema = SchemaFactory.createForClass(Script);
