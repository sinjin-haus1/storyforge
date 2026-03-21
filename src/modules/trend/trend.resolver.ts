import { Resolver, Query, Args } from '@nestjs/graphql';
import { TrendService } from './trend.service';

@Resolver('Trend')
export class TrendResolver {
  constructor(private readonly trendService: TrendService) {}

  @Query('trends')
  async getTrends(@Args('platform', { nullable: true }) platform?: string) {
    return this.trendService.getTrends(platform);
  }

  @Query('facelessYouTubeTrends')
  async getFacelessYouTubeTrends() {
    return this.trendService.getFacelessYouTubeTrends();
  }
}
