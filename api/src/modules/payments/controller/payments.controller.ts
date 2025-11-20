import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreatePaymentService } from '../services/createPayment.service';
import { ListPaymentService } from '../services/listPayment.service';
import { GetPaymentService } from '../services/getPayment.service';
import { UpdatePaymentService } from '../services/updatePayment.service';
import { DeletePaymentService } from '../services/deletePayment.service';
import { CreatePaymentRequest } from './request/createPayment.request';
import { UpdatePaymentRequest } from './request/updatePayment.request';
import { ListPaymentRequest } from './request/listPayment.request';
import { ConciliatePaymentService } from '../services/conciliatePayment.service';
import { VoidPaymentService } from '../services/voidPayment.service';

@ApiTags('Payment')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('payments')
export class PaymentController {
  constructor(
    private readonly createService: CreatePaymentService,
    private readonly listService: ListPaymentService,
    private readonly getService: GetPaymentService,
    private readonly updateService: UpdatePaymentService,
    private readonly deleteService: DeletePaymentService,
    private readonly conciliateService: ConciliatePaymentService,
    private readonly voidService: VoidPaymentService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Payment created.' })
  @ApiOperation({ summary: 'Create a new payment' })
  create(@Body() createDto: CreatePaymentRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOkResponse({ description: 'List of payments.' })
  @ApiOperation({ summary: 'List all payments' })
  findAll(@Query() query: ListPaymentRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Payment details.' })
  @ApiOperation({ summary: 'Get a payment by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOkResponse({ description: 'Payment updated.' })
  @ApiOperation({ summary: 'Update a payment' })
  update(@Param('id') id: string, @Body() updateDto: UpdatePaymentRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Payment deleted.' })
  @ApiOperation({ summary: 'Delete a payment' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }

  @Post(':id/conciliate')
  @ApiOkResponse({ description: 'Payment conciliated.' })
  @ApiOperation({ summary: 'Conciliate a payment (manual)' })
  conciliate(@Param('id') id: string, @GetUser() user: User) {
    return this.conciliateService.execute(id, user.id);
  }

  @Post(':id/void')
  @ApiOkResponse({ description: 'Payment voided.' })
  @ApiOperation({ summary: 'Void a payment (undo non-conciled)' })
  void(@Param('id') id: string) {
    return this.voidService.execute(id);
  }
}
