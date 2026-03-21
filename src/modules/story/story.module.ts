import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Story, StorySchema } from './story.schema';
import { StoryService } from './story.service';
import { StoryResolver } from './story.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Story.name, schema: StorySchema }]),
  ],
  providers: [StoryService, StoryResolver],
  exports: [StoryService],
})
export class StoryModule {}
