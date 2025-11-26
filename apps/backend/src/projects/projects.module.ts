import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { RatingsModule } from '../ratings/ratings.module';

@Module({
  imports: [RatingsModule],
  controllers: [ProjectsController],
  providers: [ProjectsService, AccessTokenGuard],
  exports: [ProjectsService]
})
export class ProjectsModule {}