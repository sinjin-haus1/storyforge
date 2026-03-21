import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScriptService } from './script.service';
import { ScriptResolver } from './script.resolver';
import { Script, ScriptSchema } from './script.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Script.name, schema: ScriptSchema },
    ]),
  ],
  providers: [ScriptService, ScriptResolver],
  exports: [ScriptService],
})
export class ScriptModule {}
