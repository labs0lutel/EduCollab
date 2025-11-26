import { Module } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { ActivitiesController } from './activities.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  imports: [PrismaModule],
  controllers: [ActivitiesController],
  providers: [ActivitiesService, AccessTokenGuard],
  exports: [ActivitiesService]
})
export class ActivitiesModule {}