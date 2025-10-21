// i just add the course.module here to app.module.ts to import the module and make it working

import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { CourseModule } from './course/course.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';

@Module({
    imports: [DatabaseModule, UsersModule, CourseModule, AuthModule],
})
export class AppModule {}