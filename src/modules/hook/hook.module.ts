import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HookService } from './hook.service';
import { HookResolver } from './hook.resolver';
import { Hook, HookSchema } from './hook.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Hook.name, schema: HookSchema },
    ]),
  ],
  providers: [HookService, HookResolver],
  exports: [HookService],
})
export class HookModule {}
