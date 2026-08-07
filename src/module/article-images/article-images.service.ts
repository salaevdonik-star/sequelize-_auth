import { Injectable } from '@nestjs/common';
import { CreateArticleImageDto } from './dto/create-article-image.dto';
import { UpdateArticleImageDto } from './dto/update-article-image.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ArticleImage } from './entities/article-image.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ArticleImagesService {
  constructor(@InjectRepository(ArticleImage) private articleImageRepository: Repository<ArticleImage>) {}
  create(createArticleImageDto: CreateArticleImageDto, files: Express.Multer.File[]) {
    return 
  }

  // findAll() {
  //   return `This action returns all articleImages`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} articleImage`;
  // }

  // update(id: number, updateArticleImageDto: UpdateArticleImageDto) {
  //   return `This action updates a #${id} articleImage`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} articleImage`;
  // }
}
