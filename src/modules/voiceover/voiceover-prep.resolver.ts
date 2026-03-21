import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { VoiceoverPrepService } from './voiceover-prep.service';
import { ObjectType, Field, ID as GqlID, Int } from '@nestjs/graphql';

@ObjectType()
export class VoiceoverPrepObject {
  @Field(() => GqlID)
  _id: string;

  @Field()
  scriptId: string;

  @Field()
  storyId: string;

  @Field()
  fullScript: string;

  @Field()
  voiceoverText: string;

  @Field({ nullable: true })
  voiceStyle?: string;

  @Field(() => Int)
  estimatedDuration: number;

  @Field(() => Int)
  wordCount: number;

  @Field(() => [String])
  pauseMarkers: string[];

  @Field(() => [String])
  emphasisWords: string[];

  @Field({ nullable: true })
  srtContent?: string;

  @Field()
  isApproved: boolean;

  @Field({ nullable: true })
  approvedAt?: Date;

  @Field()
  createdAt: Date;
}

@Resolver(() => VoiceoverPrepObject)
export class VoiceoverPrepResolver {
  constructor(private readonly voiceoverPrepService: VoiceoverPrepService) {}

  @Query(() => [VoiceoverPrepObject])
  async voiceoverPreps(
    @Args('approved', { nullable: true }) approved?: boolean,
  ): Promise<VoiceoverPrepObject[]> {
    const preps = await this.voiceoverPrepService.getVoiceoverPreps(approved);
    return preps.map(this.mapToObject);
  }

  @Query(() => VoiceoverPrepObject, { nullable: true })
  async voiceoverPrep(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<VoiceoverPrepObject | null> {
    const prep = await this.voiceoverPrepService.getVoiceoverPrepById(id);
    return prep ? this.mapToObject(prep) : null;
  }

  @Mutation(() => VoiceoverPrepObject)
  async prepareVoiceover(
    @Args('scriptId') scriptId: string,
    @Args('storyId') storyId: string,
    @Args('fullScript') fullScript: string,
    @Args('voiceStyle', { nullable: true }) voiceStyle?: string,
  ): Promise<VoiceoverPrepObject> {
    const prep = await this.voiceoverPrepService.prepareVoiceover({
      scriptId,
      storyId,
      fullScript,
      voiceStyle,
    });
    return this.mapToObject(prep);
  }

  @Mutation(() => VoiceoverPrepObject, { nullable: true })
  async approveVoiceoverPrep(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<VoiceoverPrepObject | null> {
    const prep = await this.voiceoverPrepService.approveVoiceoverPrep(id);
    return prep ? this.mapToObject(prep) : null;
  }

  private mapToObject(prep: any): VoiceoverPrepObject {
    return {
      _id: prep._id.toString(),
      scriptId: prep.scriptId,
      storyId: prep.storyId,
      fullScript: prep.fullScript,
      voiceoverText: prep.voiceoverText,
      voiceStyle: prep.voiceStyle,
      estimatedDuration: prep.estimatedDuration,
      wordCount: prep.wordCount,
      pauseMarkers: prep.pauseMarkers,
      emphasisWords: prep.emphasisWords,
      srtContent: prep.srtContent,
      isApproved: prep.isApproved,
      approvedAt: prep.approvedAt,
      createdAt: prep.createdAt,
    };
  }
}
