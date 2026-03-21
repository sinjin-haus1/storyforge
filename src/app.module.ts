import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { MongooseModule } from '@nestjs/mongoose';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

import { StoryModule } from './modules/story/story.module';
import { TrendModule } from './modules/trend/trend.module';
import { ScriptModule } from './modules/script/script.module';
import { RedditModule } from './modules/reddit/reddit.module';
import { TwitterModule } from './modules/twitter/twitter.module';
import { AiStoryModule } from './modules/ai-story/ai-story.module';
import { HookModule } from './modules/hook/hook.module';
import { VoiceoverPrepModule } from './modules/voiceover/voiceover-prep.module';

@Module({
  imports: [
    // MongoDB connection
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/storyforge'),
    
    // GraphQL configuration
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
    }),
    
    // Feature modules
    StoryModule,
    TrendModule,
    ScriptModule,
    RedditModule,
    TwitterModule,
    AiStoryModule,
    HookModule,
    VoiceoverPrepModule,
  ],
})
export class AppModule {}
