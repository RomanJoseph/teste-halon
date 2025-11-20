import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateSupplierService } from '../services/createSupplier.service';
import { ListSupplierService } from '../services/listSupplier.service';
import { GetSupplierService } from '../services/getSupplier.service';
import { UpdateSupplierService } from '../services/updateSupplier.service';
import { DeleteSupplierService } from '../services/deleteSupplier.service';
import { CreateSupplierRequest } from './request/createSupplier.request';
import { UpdateSupplierRequest } from './request/updateSupplier.request';
import { ListSupplierRequest } from './request/listSupplier.request';

@ApiTags('Supplier')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('suppliers')
export class SupplierController {
  constructor(
    private readonly createService: CreateSupplierService,
    private readonly listService: ListSupplierService,
    private readonly getService: GetSupplierService,
    private readonly updateService: UpdateSupplierService,
    private readonly deleteService: DeleteSupplierService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new supplier' })
  create(@Body() createDto: CreateSupplierRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all suppliers' })
  findAll(@Query() query: ListSupplierRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a supplier by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a supplier' })
  update(@Param('id') id: string, @Body() updateDto: UpdateSupplierRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a supplier' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
