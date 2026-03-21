import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VoiceoverPrepService } from './voiceover-prep.service';
import { VoiceoverPrepResolver } from './voiceover-prep.resolver';
import { VoiceoverPrep, VoiceoverPrepSchema } from './voiceover-prep.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VoiceoverPrep.name, schema: VoiceoverPrepSchema },
    ]),
  ],
  providers: [VoiceoverPrepService, VoiceoverPrepResolver],
  exports: [VoiceoverPrepService],
})
export class VoiceoverPrepModule {}
