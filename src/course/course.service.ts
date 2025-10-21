// i replace the injectable value here from user.service.ts to course.service.ts and remove the unnecessary code

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';


@Injectable()
export class CourseService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  // Create a course, the `course` table has a NOT NULL foreign key user id.
  async createCourse(course_code: string, course_name: string, year_level: string, userId: number) {
    if (course_code == undefined ||
        course_name == undefined || 
        year_level == undefined) 
      {
      throw new BadRequestException('Missing required course fields.');
    }
    if (!userId) {
      throw new BadRequestException('User id is required, it means u need to log in first');
    }

    try {
      const [result] = await this.pool().execute<OkPacket>(
        'INSERT INTO course (course_code, course_name, year_level, id) VALUES (?, ?, ?, ?)',
        [course_code, course_name, year_level, userId]
      );
      return { course_id: result.insertId, course_code, course_name, year_level, id: userId };
    } catch (error) {
      console.error('Error in createCourse:', error);
      throw error;
    }
  }

  async findById(courseId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM course WHERE course_id = ?',
      [courseId]
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM course'
    );
    return rows;
  }

  async updateCourse(courseId: number, partial: { course_code?: string; course_name?: string; year_level?: string }) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.course_code !== undefined) {
      fields.push('course_code = ?');
      values.push(partial.course_code);
    }
    if (partial.course_name !== undefined) {
      fields.push('course_name = ?');
      values.push(partial.course_name);
    }
    if (partial.year_level !== undefined) {
      fields.push('year_level = ?');
      values.push(partial.year_level);
    }

    if (fields.length === 0) return await this.findById(courseId);

    values.push(courseId);
    const sql = `UPDATE course SET ${fields.join(', ')} WHERE course_id = ?`;
    await this.pool().execute(sql, values);

    return this.findById(courseId);
  }

  async deleteCourse(courseId: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM course WHERE course_id = ?', [courseId]);
    if (res.affectedRows === 0) {
      // nothing deleted
      throw new NotFoundException(`Course with id ${courseId} not found`);
    }
    console.log(`Course deleted: id=${courseId}`);
    return { success: true, message: `Course ${courseId} deleted` };
  }

  async findByUserId(userId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM course WHERE id = ?', [userId]);
    return rows;
  }
}
