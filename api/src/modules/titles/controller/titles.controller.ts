import {
  Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from 'src/modules/users/entities/user.entity';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateTitleService } from '../services/createTitle.service';
import { ListTitleService } from '../services/listTitle.service';
import { GetTitleService } from '../services/getTitle.service';
import { UpdateTitleService } from '../services/updateTitle.service';
import { DeleteTitleService } from '../services/deleteTitle.service';
import { CreateTitleRequest } from './request/createTitle.request';
import { UpdateTitleRequest } from './request/updateTitle.request';
import { ListTitleRequest } from './request/listTitle.request';

@ApiTags('Title')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('titles')
export class TitleController {
  constructor(
    private readonly createService: CreateTitleService,
    private readonly listService: ListTitleService,
    private readonly getService: GetTitleService,
    private readonly updateService: UpdateTitleService,
    private readonly deleteService: DeleteTitleService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new title' })
  create(@Body() createDto: CreateTitleRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all titles' })
  findAll(@Query() query: ListTitleRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a title by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a title' })
  update(@Param('id') id: string, @Body() updateDto: UpdateTitleRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a title' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
