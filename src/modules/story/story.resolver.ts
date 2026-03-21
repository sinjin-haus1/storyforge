import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { Story } from './story.schema';
import { StoryService } from './story.service';

@Resolver(() => Story)
export class StoryResolver {
  constructor(private readonly storyService: StoryService) {}

  @Query(() => [Story])
  async stories(@Args('filter', { nullable: true }) filter?: string): Promise<Story[]> {
    return this.storyService.findAll(filter ? JSON.parse(filter) : undefined);
  }

  @Query(() => Story, { nullable: true })
  async story(@Args('id', { type: () => ID }) id: string): Promise<Story | null> {
    return this.storyService.findById(id);
  }

  @Query(() => [String])
  async trendingSubreddits(): Promise<string[]> {
    return this.storyService.getTrendingSubreddits();
  }

  @Mutation(() => Story)
  async createStory(@Args('storyData') storyData: any): Promise<Story> {
    return this.storyService.createStory(storyData);
  }

  @Mutation(() => Story)
  async updateStoryStatus(
    @Args('id', { type: () => ID }) id: string,
    @Args('status') status: string,
  ): Promise<Story> {
    return this.storyService.updateStatus(id, status);
  }

  @Mutation(() => Story)
  async deleteStory(@Args('id', { type: () => ID }) id: string): Promise<Story> {
    return this.storyService.deleteStory(id);
  }
}
