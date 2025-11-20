import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpStatus,
  HttpCode,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { GetUser } from 'src/modules/auth/decorators/getUser.decorator';
import { User } from '../entities/user.entity';
import { ListUsersRequest } from './request/listUsers.request';
import { ListUsersService } from '../services/listUsers.service';
import { parseQueryFilters } from 'src/shared/helpers/filters/parsers/parseQueryFilters';
import { instanceToPlain } from 'class-transformer';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly listUsersService: ListUsersService) {}

  @Get()
  @ApiOperation({
    summary: `List all users for the authenticated user's company`,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: `Users listed successfully`,
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: `Unauthorized` })
  public async findAll(
    @Query() query: ListUsersRequest,
    @GetUser() user: User,
  ) {
    const filterQuery = parseQueryFilters(query);
    const result = await this.listUsersService.execute(filterQuery);
    return instanceToPlain(result);
  }
}
