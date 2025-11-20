import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { CategoryController } from './controller/categories.controller';
import { CategoryRepository } from './repositories/category.repository';
import { CreateCategoryService } from './services/createCategory.service';
import { ListCategoryService } from './services/listCategory.service';
import { GetCategoryService } from './services/getCategory.service';
import { UpdateCategoryService } from './services/updateCategory.service';
import { DeleteCategoryService } from './services/deleteCategory.service';
import { TitleRepository } from '../titles/repositories/title.repository';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [CategoryController],
  providers: [
    CategoryRepository,
    TitleRepository,
    CreateCategoryService,
    ListCategoryService,
    GetCategoryService,
    UpdateCategoryService,
    DeleteCategoryService,
  ],
})
export class CategoryModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(CategoryController);
  }
}
