import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { TaskCreateDto, TaskDto, TaskUpdateDto } from 'src/dtos/task.dto';

@ApiTags('Tasks')
@ApiBearerAuth('access-token')
@Controller('tasks')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class TasksController {
  constructor(private taskService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tasks for authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'Tasks retrieved successfully',
    type: [TaskDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing access token',
  })
  getTasks(@CurrentUser() user: AuthenticatedUser) {
    return this.taskService.getTasksByUser(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by id for authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'Task retrieved successfully',
    type: TaskDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing access token',
  })
  @ApiResponse({
    status: 404,
    description: 'Task not found',
  })
  getTaskById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.taskService.getTaskById(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a task' })
  @ApiBody({ type: TaskCreateDto })
  @ApiResponse({
    status: 201,
    description: 'Task created successfully',
    type: TaskDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid input',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing access token',
  })
  createTask(
    @Body() body: TaskCreateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.taskService.createTask(user.id, body.title);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiBody({
    type: TaskUpdateDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Task updated successfully',
    type: TaskDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid input',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing access token',
  })
  updateTask(
    @Param('id') id: string,
    @Body() body: TaskUpdateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.taskService.updateTask(id, user.id, body.status, body.title);
  }

  // You can also extract specific fields
  @Get('user-id')
  @ApiOperation({ summary: 'Get current user ID' })
  @ApiResponse({
    status: 200,
    description: 'User ID retrieved successfully',
    schema: {
      example: { userId: '123' },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing access token',
  })
  getUserId(@CurrentUser('id') userId: string) {
    return { userId };
  }
}
