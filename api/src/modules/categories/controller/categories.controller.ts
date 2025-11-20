import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateCategoryService } from '../services/createCategory.service';
import { ListCategoryService } from '../services/listCategory.service';
import { GetCategoryService } from '../services/getCategory.service';
import { UpdateCategoryService } from '../services/updateCategory.service';
import { DeleteCategoryService } from '../services/deleteCategory.service';
import { CreateCategoryRequest } from './request/createCategory.request';
import { UpdateCategoryRequest } from './request/updateCategory.request';
import { ListCategoryRequest } from './request/listCategory.request';

@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('categories')
export class CategoryController {
  constructor(
    private readonly createService: CreateCategoryService,
    private readonly listService: ListCategoryService,
    private readonly getService: GetCategoryService,
    private readonly updateService: UpdateCategoryService,
    private readonly deleteService: DeleteCategoryService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Categoria criada com sucesso.' })
  @ApiOperation({ summary: 'Create a new category' })
  create(@Body() createDto: CreateCategoryRequest) {
    return this.createService.create(createDto);
  }

  @Get()
  @ApiOkResponse({ description: 'Lista de categorias retornada com sucesso.' })
  @ApiOperation({ summary: 'List categories' })
  findAll(@Query() query: ListCategoryRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Categoria encontrada.' })
  @ApiOperation({ summary: 'Get category by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiOkResponse({ description: 'Categoria atualizada.' })
  @ApiOperation({ summary: 'Update a category' })
  update(@Param('id') id: string, @Body() updateDto: UpdateCategoryRequest) {
    return this.updateService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Categoria removida.' })
  @ApiOperation({ summary: 'Delete a category' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }
}
