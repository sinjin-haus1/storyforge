import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TwitterService } from './twitter.service';
import { TwitterResolver } from './twitter.resolver';
import { TwitterSubscription, TwitterSubscriptionSchema } from './twitter-subscription.schema';
import { TwitterPost, TwitterPostSchema } from './twitter-post.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TwitterSubscription.name, schema: TwitterSubscriptionSchema },
      { name: TwitterPost.name, schema: TwitterPostSchema },
    ]),
  ],
  providers: [TwitterService, TwitterResolver],
  exports: [TwitterService],
})
export class TwitterModule {}
