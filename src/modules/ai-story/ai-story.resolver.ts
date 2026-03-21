import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { AiStoryService } from './ai-story.service';
import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class ExtractedStoryObject {
  @Field(() => ID)
  _id: string;

  @Field()
  sourceId: string;

  @Field()
  sourcePlatform: string;

  @Field()
  sourceTitle: string;

  @Field({ nullable: true })
  sourceText?: string;

  @Field()
  author: string;

  @Field()
  extractedNarrative: string;

  @Field({ nullable: true })
  storyType?: string;

  @Field(() => [String], { nullable: true })
  keyEvents?: string[];

  @Field(() => [String], { nullable: true })
  characters?: string[];

  @Field(() => [String], { nullable: true })
  emotionalHooks?: string[];

  @Field({ nullable: true })
  videoPotential?: string;

  @Field(() => Int)
  engagementScore: number;

  @Field()
  isApproved: boolean;

  @Field({ nullable: true })
  approvedAt?: Date;

  @Field()
  createdAt: Date;
}

@Resolver(() => ExtractedStoryObject)
export class AiStoryResolver {
  constructor(private readonly aiStoryService: AiStoryService) {}

  @Query(() => [ExtractedStoryObject])
  async extractedStories(
    @Args('approved', { nullable: true }) approved?: boolean,
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<ExtractedStoryObject[]> {
    const stories = await this.aiStoryService.getStories(approved, limit);
    return stories.map(this.mapStoryToObject);
  }

  @Query(() => ExtractedStoryObject, { nullable: true })
  async extractedStory(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<ExtractedStoryObject | null> {
    const story = await this.aiStoryService.getStoryById(id);
    return story ? this.mapStoryToObject(story) : null;
  }

  @Query(() => [ExtractedStoryObject])
  async approvedStories(
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<ExtractedStoryObject[]> {
    const stories = await this.aiStoryService.getStories(true, limit);
    return stories.map(this.mapStoryToObject);
  }

  @Mutation(() => [ExtractedStoryObject])
  async extractStoriesFromPosts(
    @Args('limit', { defaultValue: 5 }) limit?: number,
  ): Promise<ExtractedStoryObject[]> {
    const stories = await this.aiStoryService.extractFromUnprocessedPosts(limit);
    return stories.map(this.mapStoryToObject);
  }

  @Mutation(() => ExtractedStoryObject, { nullable: true })
  async extractFromReddit(
    @Args('postId') postId: string,
  ): Promise<ExtractedStoryObject | null> {
    const story = await this.aiStoryService.extractFromReddit(postId);
    return story ? this.mapStoryToObject(story) : null;
  }

  @Mutation(() => ExtractedStoryObject, { nullable: true })
  async extractFromTwitter(
    @Args('tweetId') tweetId: string,
  ): Promise<ExtractedStoryObject | null> {
    const story = await this.aiStoryService.extractFromTwitter(tweetId);
    return story ? this.mapStoryToObject(story) : null;
  }

  @Mutation(() => ExtractedStoryObject, { nullable: true })
  async approveStory(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<ExtractedStoryObject | null> {
    const story = await this.aiStoryService.approveStory(id);
    return story ? this.mapStoryToObject(story) : null;
  }

  @Mutation(() => Boolean)
  async deleteExtractedStory(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.aiStoryService.deleteStory(id);
  }

  private mapStoryToObject(story: any): ExtractedStoryObject {
    return {
      _id: story._id.toString(),
      sourceId: story.sourceId,
      sourcePlatform: story.sourcePlatform,
      sourceTitle: story.sourceTitle,
      sourceText: story.sourceText,
      author: story.author,
      extractedNarrative: story.extractedNarrative,
      storyType: story.storyType,
      keyEvents: story.keyEvents,
      characters: story.characters,
      emotionalHooks: story.emotionalHooks,
      videoPotential: story.videoPotential,
      engagementScore: story.engagementScore,
      isApproved: story.isApproved,
      approvedAt: story.approvedAt,
      createdAt: story.createdAt,
    };
  }
}
