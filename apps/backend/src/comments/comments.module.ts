import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  controllers: [CommentsController],
  providers: [CommentsService, AccessTokenGuard],
  exports: [CommentsService]
})
export class CommentsModule {}