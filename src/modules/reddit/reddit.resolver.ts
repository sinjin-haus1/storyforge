import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { RedditService } from './reddit.service';
import { RedditSubscription } from './reddit-subscription.schema';
import { RedditPost } from './reddit-post.schema';
import { ObjectType, Field, InputType } from '@nestjs/graphql';

@InputType()
export class RedditSubscriptionInput {
  @Field()
  subreddit: string;

  @Field({ defaultValue: 100 })
  minUpvotes: number;

  @Field({ defaultValue: 24 })
  hoursBack: number;

  @Field(() => [String], { defaultValue: [] })
  keywords: string[];

  @Field(() => [String], { defaultValue: [] })
  excludeKeywords: string[];
}

@ObjectType()
export class RedditSubscriptionObject {
  @Field(() => ID)
  _id: string;

  @Field()
  subreddit: string;

  @Field()
  minUpvotes: number;

  @Field()
  hoursBack: number;

  @Field()
  isActive: boolean;

  @Field(() => [String])
  keywords: string[];

  @Field(() => [String])
  excludeKeywords: string[];
}

@ObjectType()
export class RedditPostObject {
  @Field()
  postId: string;

  @Field()
  subreddit: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  selftext?: string;

  @Field()
  author: string;

  @Field()
  upvotes: number;

  @Field({ nullable: true })
  upvoteRatio?: number;

  @Field({ nullable: true })
  numComments?: number;

  @Field({ nullable: true })
  url?: string;

  @Field()
  permalink: string;

  @Field({ nullable: true })
  createdUtc?: Date;

  @Field(() => [String])
  tags: string[];

  @Field()
  isProcessed: boolean;
}

@Resolver(() => RedditSubscriptionObject)
export class RedditResolver {
  constructor(private readonly redditService: RedditService) {}

  @Query(() => [RedditSubscriptionObject])
  async redditSubscriptions(): Promise<RedditSubscriptionObject[]> {
    const subscriptions = await this.redditService.getSubscriptions();
    return subscriptions.map(sub => ({
      _id: sub._id.toString(),
      subreddit: sub.subreddit,
      minUpvotes: sub.minUpvotes,
      hoursBack: sub.hoursBack,
      isActive: sub.isActive,
      keywords: sub.keywords,
      excludeKeywords: sub.excludeKeywords,
    }));
  }

  @Query(() => [RedditPostObject])
  async redditPosts(
    @Args('subreddit', { nullable: true }) subreddit?: string,
    @Args('minUpvotes', { nullable: true }) minUpvotes?: number,
    @Args('tags', { nullable: true }) tags?: string[],
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<RedditPostObject[]> {
    const posts = await this.redditService.getPosts(subreddit, minUpvotes, tags, limit);
    return posts.map(post => ({
      postId: post.postId,
      subreddit: post.subreddit,
      title: post.title,
      selftext: post.selftext,
      author: post.author,
      upvotes: post.upvotes,
      upvoteRatio: post.upvoteRatio,
      numComments: post.numComments,
      url: post.url,
      permalink: post.permalink,
      createdUtc: post.createdUtc,
      tags: post.tags,
      isProcessed: post.isProcessed,
    }));
  }

  @Query(() => [RedditPostObject])
  async trendingRedditPosts(
    @Args('subreddit', { nullable: true }) subreddit?: string,
    @Args('minUpvotes', { defaultValue: 1000 }) minUpvotes?: number,
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<RedditPostObject[]> {
    // First, fetch fresh posts if a subreddit is specified
    if (subreddit) {
      await this.redditService.fetchSubredditPosts(subreddit, minUpvotes, limit);
    }
    
    // Then retrieve them
    const posts = await this.redditService.getPosts(subreddit, minUpvotes, undefined, limit);
    return posts.map(post => ({
      postId: post.postId,
      subreddit: post.subreddit,
      title: post.title,
      selftext: post.selftext,
      author: post.author,
      upvotes: post.upvotes,
      upvoteRatio: post.upvoteRatio,
      numComments: post.numComments,
      url: post.url,
      permalink: post.permalink,
      createdUtc: post.createdUtc,
      tags: post.tags,
      isProcessed: post.isProcessed,
    }));
  }

  @Mutation(() => RedditSubscriptionObject)
  async createRedditSubscription(
    @Args('input') input: RedditSubscriptionInput,
  ): Promise<RedditSubscriptionObject> {
    const subscription = await this.redditService.createSubscription(input);
    return {
      _id: subscription._id.toString(),
      subreddit: subscription.subreddit,
      minUpvotes: subscription.minUpvotes,
      hoursBack: subscription.hoursBack,
      isActive: subscription.isActive,
      keywords: subscription.keywords,
      excludeKeywords: subscription.excludeKeywords,
    };
  }

  @Mutation(() => RedditSubscriptionObject, { nullable: true })
  async updateRedditSubscription(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: Partial<RedditSubscriptionInput>,
  ): Promise<RedditSubscriptionObject | null> {
    const subscription = await this.redditService.updateSubscription(id, input);
    if (!subscription) return null;
    return {
      _id: subscription._id.toString(),
      subreddit: subscription.subreddit,
      minUpvotes: subscription.minUpvotes,
      hoursBack: subscription.hoursBack,
      isActive: subscription.isActive,
      keywords: subscription.keywords,
      excludeKeywords: subscription.excludeKeywords,
    };
  }

  @Mutation(() => Boolean)
  async deleteRedditSubscription(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.redditService.deleteSubscription(id);
  }
}
