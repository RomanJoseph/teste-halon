import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { AnalyticsService } from '../services/analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'KPIs gerais para dashboard' })
  overview() {
    return this.service.getOverview();
  }

  @Get('cashflow')
  @ApiOperation({ summary: 'Fluxo de caixa por mês (últimos N meses, padrão 6)' })
  cashflow(@Query('months') months?: string, @Query('direction') direction?: string) {
    const parsed = Number(months);
    return this.service.getCashflow(parsed > 0 ? parsed : 6, direction as 'IN' | 'OUT' | undefined);
  }

  @Get('recent-payments')
  @ApiOperation({ summary: 'Últimos pagamentos registrados/conciliados' })
  recentPayments(
    @Query('limit') limit = 5,
    @Query('direction') direction?: string,
  ) {
    const parsed = Number(limit);
    return this.service.getRecentPayments(parsed || 5, direction as 'IN' | 'OUT' | undefined);
  }
}
