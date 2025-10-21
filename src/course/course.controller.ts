// i just modified some code here and add jwt guard to protect the endpoint and put some error handling and success message or error message and i add value to create course and chain it or link it to userID.

import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, BadRequestException, NotFoundException } from '@nestjs/common';
import { CourseService } from './course.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('course')
export class CourseController {
  constructor(private courseService: CourseService) {}

  // Get all users (protected)
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll() {
    return this.courseService.getAll();
  }

  // Get single course by id (protected)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.courseService.findById(+id);
  }

  // Create course (open – for demo)
  // If the request is authenticated (req.user.id present) that will be used instead.
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Body()
    body: { course_code: string; course_name: string; year_level: string; [key: string]: any },
    @Request() req?: any,
  ) {
    // Accept multiple possible names for the user foreign key coming from clients
    const suppliedUserId = (body as any).id ?? (body as any).userId ?? (body as any).user_id;
    const authUserId = req && (req.user as any)?.id;
    const userId = suppliedUserId ?? authUserId;

    if (!userId) {
      throw new BadRequestException('user id is required (provide id, userId or user_id in the request body)');
    }

    return this.courseService.createCourse(
      body.course_code,
      body.course_name,
      body.year_level,
      Number(userId),
    );
  }


  // Update course 
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    const updated = await this.courseService.updateCourse(+id, body);
    if (!updated) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }
    return { message: `Course ${id} updated successfully`, success: true, course: updated };
  }

  // Delete user
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.courseService.deleteCourse(+id);
    if (result && typeof result === 'object' && result.success === false) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }
    if (result && typeof result === 'object' && 'message' in result) {
      return { message: (result as any).message, success: true };
    }
    return { message: 'Course deleted successfully', success: true };
  }
}