import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateBankAccountSupplierService } from '../services/createBankAccountSupplier.service';
import { ListBankAccountSupplierService } from '../services/listBankAccountSupplier.service';
import { GetBankAccountSupplierService } from '../services/getBankAccountSupplier.service';
import { UpdateBankAccountSupplierService } from '../services/updateBankAccountSupplier.service';
import { DeleteBankAccountSupplierService } from '../services/deleteBankAccountSupplier.service';
import { CreateBankAccountSupplierRequest } from './request/createBankAccountSupplier.request';
import { UpdateBankAccountSupplierRequest } from './request/updateBankAccountSupplier.request';
import { ListBankAccountSupplierRequest } from './request/listBankAccountSupplier.request';

@ApiTags('BankAccountSupplier')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('bank_account_suppliers')
export class BankAccountSupplierController {
  constructor(
    private readonly createService: CreateBankAccountSupplierService,
    private readonly listService: ListBankAccountSupplierService,
    private readonly getService: GetBankAccountSupplierService,
    private readonly updateService: UpdateBankAccountSupplierService,
    private readonly deleteService: DeleteBankAccountSupplierService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new bankAccountSupplier' })
  create(@Body() createDto: CreateBankAccountSupplierRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all bankAccountSuppliers' })
  findAll(@Query() query: ListBankAccountSupplierRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bankAccountSupplier by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a bankAccountSupplier' })
  update(@Param('id') id: string, @Body() updateDto: UpdateBankAccountSupplierRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a bankAccountSupplier' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
