import { Resolver, Query, Mutation, Args, ID, InputType } from '@nestjs/graphql';
import { HookService } from './hook.service';
import { ObjectType, Field, ID as GqlID } from '@nestjs/graphql';

@ObjectType()
export class HookObject {
  @Field(() => GqlID)
  _id: string;

  @Field()
  storyId: string;

  @Field()
  text: string;

  @Field()
  type: string;

  @Field({ nullable: true })
  platform?: string;

  @Field()
  isApproved: boolean;

  @Field({ nullable: true })
  approvedAt?: Date;

  @Field()
  createdAt: Date;
}

@InputType()
export class GenerateHooksInput {
  @Field()
  title: string;

  @Field()
  content: string;

  @Field({ nullable: true })
  storyId?: string;

  @Field({ nullable: true })
  platform?: string;
}

@Resolver(() => HookObject)
export class HookResolver {
  constructor(private readonly hookService: HookService) {}

  @Query(() => [HookObject])
  async approvedHooks(
    @Args('limit', { defaultValue: 25 }) limit?: number,
  ): Promise<HookObject[]> {
    const hooks = await this.hookService.getApprovedHooks(limit);
    return hooks.map(this.mapHookToObject);
  }

  @Query(() => [HookObject])
  async hooksByStory(
    @Args('storyId') storyId: string,
  ): Promise<HookObject[]> {
    const hooks = await this.hookService.getHooksByStory(storyId);
    return hooks.map(this.mapHookToObject);
  }

  @Mutation(() => [HookObject])
  async generateHooks(
    @Args('title') title: string,
    @Args('content') content: string,
    @Args('storyId', { nullable: true }) storyId?: string,
    @Args('platform', { nullable: true }) platform?: string,
  ): Promise<HookObject[]> {
    const hooks = await this.hookService.generateHooks({ title, content, storyId, platform });
    // Return the saved hooks from database
    if (storyId) {
      const savedHooks = await this.hookService.getHooksByStory(storyId);
      return savedHooks.map(this.mapHookToObject);
    }
    return [];
  }

  @Mutation(() => HookObject, { nullable: true })
  async approveHook(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<HookObject | null> {
    const hook = await this.hookService.approveHook(id);
    return hook ? this.mapHookToObject(hook) : null;
  }

  @Mutation(() => Boolean)
  async deleteHook(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.hookService.deleteHook(id);
  }

  private mapHookToObject(hook: any): HookObject {
    return {
      _id: hook._id.toString(),
      storyId: hook.storyId,
      text: hook.text,
      type: hook.type,
      platform: hook.platform,
      isApproved: hook.isApproved,
      approvedAt: hook.approvedAt,
      createdAt: hook.createdAt,
    };
  }
}
