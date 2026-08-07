import { Module } from '@nestjs/common';
import { ArticleImagesService } from './article-images.service';
import { ArticleImagesController } from './article-images.controller';
import { ArticleImage } from './entities/article-image.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([ArticleImage]), AuthModule],
  controllers: [ArticleImagesController],
  providers: [ArticleImagesService],
})
export class ArticleImagesModule {}
