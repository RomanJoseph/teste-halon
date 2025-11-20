import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { AnalyticsService } from './services/analytics.service';
import { AnalyticsController } from './controller/analytics.controller';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // read-only endpoints, no transactional middleware required
  }
}
