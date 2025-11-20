import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreatePaymentMethodService } from '../services/createPaymentMethod.service';
import { ListPaymentMethodService } from '../services/listPaymentMethod.service';
import { GetPaymentMethodService } from '../services/getPaymentMethod.service';
import { UpdatePaymentMethodService } from '../services/updatePaymentMethod.service';
import { DeletePaymentMethodService } from '../services/deletePaymentMethod.service';
import { CreatePaymentMethodRequest } from './request/createPaymentMethod.request';
import { UpdatePaymentMethodRequest } from './request/updatePaymentMethod.request';
import { ListPaymentMethodRequest } from './request/listPaymentMethod.request';

@ApiTags('PaymentMethod')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('payment_methods')
export class PaymentMethodController {
  constructor(
    private readonly createService: CreatePaymentMethodService,
    private readonly listService: ListPaymentMethodService,
    private readonly getService: GetPaymentMethodService,
    private readonly updateService: UpdatePaymentMethodService,
    private readonly deleteService: DeletePaymentMethodService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new paymentMethod' })
  create(@Body() createDto: CreatePaymentMethodRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all paymentMethods' })
  findAll(@Query() query: ListPaymentMethodRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a paymentMethod by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a paymentMethod' })
  update(@Param('id') id: string, @Body() updateDto: UpdatePaymentMethodRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a paymentMethod' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
