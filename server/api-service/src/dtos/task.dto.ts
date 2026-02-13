import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TaskStatus } from 'src/generated/prisma/enums';

export class TaskCreateDto {
  @ApiProperty({ example: 'task title example' })
  @IsString()
  title: string;
}

export class TaskUpdateDto {
  @ApiProperty({ example: 'task title example', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    enum: TaskStatus,
    example: TaskStatus.PENDING,
    description: 'Task status',
    required: false,
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class TaskDto {
  @ApiProperty({ example: 'clx1234567890', description: 'Task ID' })
  id: string;

  @ApiProperty({ example: 'Complete project documentation' })
  title: string;

  @ApiProperty({
    enum: TaskStatus,
    example: TaskStatus.PENDING,
    description: 'Task status',
  })
  status: TaskStatus;

  @ApiProperty({ example: true, description: 'Whether task is active' })
  active: boolean;

  @ApiProperty({ example: '2023-01-01T00:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00Z' })
  updatedAt: Date;
}
