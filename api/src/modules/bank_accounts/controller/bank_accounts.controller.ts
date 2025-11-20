import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateBankAccountService } from '../services/createBankAccount.service';
import { ListBankAccountService } from '../services/listBankAccount.service';
import { GetBankAccountService } from '../services/getBankAccount.service';
import { UpdateBankAccountService } from '../services/updateBankAccount.service';
import { DeleteBankAccountService } from '../services/deleteBankAccount.service';
import { CreateBankAccountRequest } from './request/createBankAccount.request';
import { UpdateBankAccountRequest } from './request/updateBankAccount.request';
import { ListBankAccountRequest } from './request/listBankAccount.request';

@ApiTags('BankAccount')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('bank_accounts')
export class BankAccountController {
  constructor(
    private readonly createService: CreateBankAccountService,
    private readonly listService: ListBankAccountService,
    private readonly getService: GetBankAccountService,
    private readonly updateService: UpdateBankAccountService,
    private readonly deleteService: DeleteBankAccountService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new bankAccount' })
  create(@Body() createDto: CreateBankAccountRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all bankAccounts' })
  findAll(@Query() query: ListBankAccountRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bankAccount by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a bankAccount' })
  update(@Param('id') id: string, @Body() updateDto: UpdateBankAccountRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a bankAccount' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
