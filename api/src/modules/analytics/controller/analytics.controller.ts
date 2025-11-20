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

  @Get('by-category')
  @ApiOperation({ summary: 'Distribuição de pendências por categoria' })
  byCategory(
    @Query('direction') direction?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getByCategory(direction as 'IN' | 'OUT' | undefined, Number(limit) || 10);
  }

  @Get('by-supplier')
  @ApiOperation({ summary: 'Distribuição de pendências por fornecedor/cliente' })
  bySupplier(
    @Query('direction') direction?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getBySupplier(direction as 'IN' | 'OUT' | undefined, Number(limit) || 10);
  }

  @Get('projection')
  @ApiOperation({ summary: 'Projeção de saldo futuro por mês (pendências programadas)' })
  projection(@Query('months') months?: string) {
    const parsed = Number(months);
    return this.service.getProjection(parsed > 0 ? parsed : 6);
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
