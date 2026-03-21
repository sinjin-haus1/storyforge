import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiStoryService } from './ai-story.service';
import { AiStoryResolver } from './ai-story.resolver';
import { ExtractedStory, ExtractedStorySchema } from './ai-story.schema';
import { RedditModule } from '../reddit/reddit.module';
import { TwitterModule } from '../twitter/twitter.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ExtractedStory.name, schema: ExtractedStorySchema },
    ]),
    RedditModule,
    TwitterModule,
  ],
  providers: [AiStoryService, AiStoryResolver],
  exports: [AiStoryService],
})
export class AiStoryModule {}
