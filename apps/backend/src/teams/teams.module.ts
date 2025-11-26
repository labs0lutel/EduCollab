import { Module } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailModule } from '../email/email.module';
import { ActivitiesModule } from '../activities/activities.module';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  imports: [PrismaModule, EmailModule, ActivitiesModule],
  controllers: [TeamsController],
  providers: [TeamsService, AccessTokenGuard],
  exports: [TeamsService]
})
export class TeamsModule {}