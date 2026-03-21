import { Module } from '@nestjs/common';
import { ScriptService } from './script.service';
import { ScriptResolver } from './script.resolver';

@Module({
  providers: [ScriptService, ScriptResolver],
  exports: [ScriptService],
})
export class ScriptModule {}
