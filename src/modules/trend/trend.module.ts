import { Module } from '@nestjs/common';
import { TrendService } from './trend.service';
import { TrendResolver } from './trend.resolver';

@Module({
  providers: [TrendService, TrendResolver],
  exports: [TrendService],
})
export class TrendModule {}
