import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { TwitterService } from './twitter.service';
import { ObjectType, Field, InputType } from '@nestjs/graphql';

@InputType()
export class TwitterSubscriptionInput {
  @Field()
  hashtag: string;

  @Field()
  keyword: string;

  @Field({ defaultValue: 1000 })
  minRetweets: number;

  @Field({ defaultValue: 24 })
  hoursBack: number;

  @Field(() => [String], { defaultValue: [] })
  excludeKeywords: string[];
}

@ObjectType()
export class TwitterSubscriptionObject {
  @Field(() => ID)
  _id: string;

  @Field()
  hashtag: string;

  @Field()
  keyword: string;

  @Field()
  minRetweets: number;

  @Field()
  hoursBack: number;

  @Field()
  isActive: boolean;

  @Field(() => [String])
  excludeKeywords: string[];
}

@ObjectType()
export class TwitterPostObject {
  @Field()
  tweetId: string;

  @Field()
  username: string;

  @Field()
  displayName: string;

  @Field()
  text: string;

  @Field()
  retweetCount: number;

  @Field({ nullable: true })
  likeCount?: number;

  @Field({ nullable: true })
  replyCount?: number;

  @Field()
  permalink: string;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field(() => [String])
  hashtags: string[];

  @Field(() => [String])
  mentions: string[];

  @Field({ nullable: true })
  isVerified?: boolean;

  @Field()
  isProcessed: boolean;
}

@Resolver(() => TwitterSubscriptionObject)
export class TwitterResolver {
  constructor(private readonly twitterService: TwitterService) {}

  @Query(() => [TwitterSubscriptionObject])
  async twitterSubscriptions(): Promise<TwitterSubscriptionObject[]> {
    const subscriptions = await this.twitterService.getSubscriptions();
    return subscriptions.map(sub => ({
      _id: sub._id.toString(),
      hashtag: sub.hashtag,
      keyword: sub.keyword,
      minRetweets: sub.minRetweets,
      hoursBack: sub.hoursBack,
      isActive: sub.isActive,
      excludeKeywords: sub.excludeKeywords,
    }));
  }

  @Query(() => [TwitterPostObject])
  async twitterPosts(
    @Args('keyword', { nullable: true }) keyword?: string,
    @Args('minRetweets', { nullable: true }) minRetweets?: number,
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<TwitterPostObject[]> {
    const posts = await this.twitterService.getPosts(keyword, minRetweets, limit);
    return posts.map(post => ({
      tweetId: post.tweetId,
      username: post.username,
      displayName: post.displayName,
      text: post.text,
      retweetCount: post.retweetCount,
      likeCount: post.likeCount,
      replyCount: post.replyCount,
      permalink: post.permalink,
      createdAt: post.createdAt,
      hashtags: post.hashtags,
      mentions: post.mentions,
      isVerified: post.isVerified,
      isProcessed: post.isProcessed,
    }));
  }

  @Query(() => [TwitterPostObject])
  async trendingTwitterPosts(
    @Args('keyword', { nullable: true }) keyword?: string,
    @Args('minRetweets', { defaultValue: 1000 }) minRetweets?: number,
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<TwitterPostObject[]> {
    // First, fetch fresh posts if a keyword is specified
    if (keyword) {
      await this.twitterService.fetchPosts(keyword, minRetweets, limit);
    }
    
    // Then retrieve them
    const posts = await this.twitterService.getPosts(keyword, minRetweets, limit);
    return posts.map(post => ({
      tweetId: post.tweetId,
      username: post.username,
      displayName: post.displayName,
      text: post.text,
      retweetCount: post.retweetCount,
      likeCount: post.likeCount,
      replyCount: post.replyCount,
      permalink: post.permalink,
      createdAt: post.createdAt,
      hashtags: post.hashtags,
      mentions: post.mentions,
      isVerified: post.isVerified,
      isProcessed: post.isProcessed,
    }));
  }

  @Mutation(() => TwitterSubscriptionObject)
  async createTwitterSubscription(
    @Args('input') input: TwitterSubscriptionInput,
  ): Promise<TwitterSubscriptionObject> {
    const subscription = await this.twitterService.createSubscription(input);
    return {
      _id: subscription._id.toString(),
      hashtag: subscription.hashtag,
      keyword: subscription.keyword,
      minRetweets: subscription.minRetweets,
      hoursBack: subscription.hoursBack,
      isActive: subscription.isActive,
      excludeKeywords: subscription.excludeKeywords,
    };
  }

  @Mutation(() => TwitterSubscriptionObject, { nullable: true })
  async updateTwitterSubscription(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: Partial<TwitterSubscriptionInput>,
  ): Promise<TwitterSubscriptionObject | null> {
    const subscription = await this.twitterService.updateSubscription(id, input);
    if (!subscription) return null;
    return {
      _id: subscription._id.toString(),
      hashtag: subscription.hashtag,
      keyword: subscription.keyword,
      minRetweets: subscription.minRetweets,
      hoursBack: subscription.hoursBack,
      isActive: subscription.isActive,
      excludeKeywords: subscription.excludeKeywords,
    };
  }

  @Mutation(() => Boolean)
  async deleteTwitterSubscription(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.twitterService.deleteSubscription(id);
  }
}
