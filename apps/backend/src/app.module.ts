import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app/app.controller';
import { AppService } from './app/app.service';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TeamsModule } from './teams/teams.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { CommentsModule } from './comments/comments.module';
import { RatingsModule } from './ratings/ratings.module';
import { MilestonesModule } from './milestones/milestones.module';
import { ProgressModule } from './progress/progress.module';
import { MessagesModule } from './messages/messages.module';
import { ActivitiesModule } from './activities/activities.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env']
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    TeamsModule,
    AnalyticsModule,
    CommentsModule,
    RatingsModule,
    MilestonesModule,
    ProgressModule,
    MessagesModule,
    ActivitiesModule
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}

