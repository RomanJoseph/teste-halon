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
  UploadedFile,
  UseInterceptors,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { CreateDocumentService } from '../services/createDocument.service';
import { ListDocumentService } from '../services/listDocument.service';
import { GetDocumentService } from '../services/getDocument.service';
import { UpdateDocumentService } from '../services/updateDocument.service';
import { DeleteDocumentService } from '../services/deleteDocument.service';
import { CreateDocumentRequest } from './request/createDocument.request';
import { UpdateDocumentRequest } from './request/updateDocument.request';
import { ListDocumentRequest } from './request/listDocument.request';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import * as fs from 'fs';
import { Response } from 'express';

@ApiTags('Document')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('documents')
export class DocumentController {
  constructor(
    private readonly createService: CreateDocumentService,
    private readonly listService: ListDocumentService,
    private readonly getService: GetDocumentService,
    private readonly updateService: UpdateDocumentService,
    private readonly deleteService: DeleteDocumentService,
  ) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Upload de documento (pdf/jpg/png) vinculado a uma parcela',
    schema: {
      type: 'object',
      properties: {
        title_installment_id: { type: 'string', format: 'uuid' },
        file: { type: 'string', format: 'binary' },
      },
      required: ['title_installment_id', 'file'],
    },
  })
  @ApiCreatedResponse({ description: 'Documento criado com sucesso.' })
  @ApiOperation({ summary: 'Create a new document' })
  @UseInterceptors(FileInterceptor('file', { storage: multer.memoryStorage() }))
  create(@Body() createDto: CreateDocumentRequest, @UploadedFile() file: any) {
    return this.createService.create(createDto, file);
  }

  @Get()
  @ApiOperation({ summary: 'List all documents' })
  findAll(@Query() query: ListDocumentRequest) {
    return this.listService.execute(parseQueryFilters(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a document by id' })
  findOne(@Param('id') id: string) {
    return this.getService.findOne(id);
  }

  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Atualizar documento (opcionalmente trocando arquivo)',
    schema: {
      type: 'object',
      properties: {
        title_installment_id: { type: 'string', format: 'uuid' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOkResponse({ description: 'Documento atualizado com sucesso.' })
  @ApiOperation({ summary: 'Update a document' })
  @UseInterceptors(FileInterceptor('file', { storage: multer.memoryStorage() }))
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateDocumentRequest,
    @UploadedFile() file?: any,
  ) {
    return this.updateService.update(id, updateDto, file);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a document' })
  remove(@Param('id') id: string) {
    return this.deleteService.delete(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download a document file' })
  @ApiResponse({
    status: 200,
    description: 'Retorna o arquivo binário',
    schema: { type: 'string', format: 'binary' },
  })
  async download(@Param('id') id: string, @Res() res: Response) {
    const doc = await this.getService.findOne(id);
    const stream = fs.createReadStream(doc.file_path);
    res.set({
      'Content-Type': doc.mime_type,
      'Content-Disposition': `attachment; filename="${doc.original_name}"`,
    });
    stream.pipe(res);
  }
}
