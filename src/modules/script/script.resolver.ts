import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ScriptService, GeneratedScript, HookOption } from './script.service';

@Resolver('Script')
export class ScriptResolver {
  constructor(private readonly scriptService: ScriptService) {}

  @Mutation('generateScript')
  async generateScript(@Args('story') story: any): Promise<GeneratedScript> {
    return this.scriptService.generateScript(story);
  }

  @Query('generateHooks')
  async generateHooks(@Args('storyTitle') storyTitle: string): Promise<HookOption[]> {
    return this.scriptService.generateHooks(storyTitle);
  }
}
