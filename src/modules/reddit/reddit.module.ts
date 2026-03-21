import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RedditService } from './reddit.service';
import { RedditResolver } from './reddit.resolver';
import { RedditSubscription, RedditSubscriptionSchema } from './reddit-subscription.schema';
import { RedditPost, RedditPostSchema } from './reddit-post.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RedditSubscription.name, schema: RedditSubscriptionSchema },
      { name: RedditPost.name, schema: RedditPostSchema },
    ]),
  ],
  providers: [RedditService, RedditResolver],
  exports: [RedditService],
})
export class RedditModule {}
