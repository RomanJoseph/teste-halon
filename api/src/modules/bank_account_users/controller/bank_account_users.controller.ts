import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateBankAccountUserService } from '../services/createBankAccountUser.service';
import { ListBankAccountUserService } from '../services/listBankAccountUser.service';
import { GetBankAccountUserService } from '../services/getBankAccountUser.service';
import { UpdateBankAccountUserService } from '../services/updateBankAccountUser.service';
import { DeleteBankAccountUserService } from '../services/deleteBankAccountUser.service';
import { CreateBankAccountUserRequest } from './request/createBankAccountUser.request';
import { UpdateBankAccountUserRequest } from './request/updateBankAccountUser.request';
import { ListBankAccountUserRequest } from './request/listBankAccountUser.request';

@ApiTags('BankAccountUser')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('bank_account_users')
export class BankAccountUserController {
  constructor(
    private readonly createService: CreateBankAccountUserService,
    private readonly listService: ListBankAccountUserService,
    private readonly getService: GetBankAccountUserService,
    private readonly updateService: UpdateBankAccountUserService,
    private readonly deleteService: DeleteBankAccountUserService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new bankAccountUser' })
  create(@Body() createDto: CreateBankAccountUserRequest, @GetUser() user: User) {
    return this.createService.create(createDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all bankAccountUsers' })
  findAll(@Query() query: ListBankAccountUserRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bankAccountUser by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a bankAccountUser' })
  update(@Param('id') id: string, @Body() updateDto: UpdateBankAccountUserRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a bankAccountUser' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
