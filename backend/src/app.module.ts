import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ActivitiesModule } from './modules/activities/activities.module';
import { EntitiesModule } from './modules/entities/entities.module';
import { APP_PIPE } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ActivitiesModule, EntitiesModule, AuthModule, UsersModule],
  controllers: [AppController],
  providers: [AppService, {
    provide: APP_PIPE,
    useClass: StandardSchemaValidationPipe
  }],
})
export class AppModule {}
