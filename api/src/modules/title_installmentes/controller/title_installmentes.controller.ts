import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateTitleInstallmenteService } from '../services/createTitleInstallmente.service';
import { ListTitleInstallmenteService } from '../services/listTitleInstallmente.service';
import { GetTitleInstallmenteService } from '../services/getTitleInstallmente.service';
import { UpdateTitleInstallmenteService } from '../services/updateTitleInstallmente.service';
import { DeleteTitleInstallmenteService } from '../services/deleteTitleInstallmente.service';
import { CreateTitleInstallmenteRequest } from './request/createTitleInstallmente.request';
import { UpdateTitleInstallmenteRequest } from './request/updateTitleInstallmente.request';
import { ListTitleInstallmenteRequest } from './request/listTitleInstallmente.request';

@ApiTags('TitleInstallmente')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('title_installmentes')
export class TitleInstallmenteController {
  constructor(
    private readonly createService: CreateTitleInstallmenteService,
    private readonly listService: ListTitleInstallmenteService,
    private readonly getService: GetTitleInstallmenteService,
    private readonly updateService: UpdateTitleInstallmenteService,
    private readonly deleteService: DeleteTitleInstallmenteService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new titleInstallmente' })
  create(@Body() createDto: CreateTitleInstallmenteRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all titleInstallmentes' })
  findAll(@Query() query: ListTitleInstallmenteRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a titleInstallmente by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a titleInstallmente' })
  update(@Param('id') id: string, @Body() updateDto: UpdateTitleInstallmenteRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a titleInstallmente' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
