import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import {
  type CreateActivityDto,
  createActivitySchema,
} from './dto/create-activity.dto';
import {
  type FilterActivityDto,
  filterActivitySchema,
} from './dto/filter-activity.dto';
import {
  type UpdateActivityDto,
  updateActivitySchema,
} from './dto/update-activity.dto';

@Controller(['activities', 'api/activities'])
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  create(@Body({ schema: createActivitySchema }) dto: CreateActivityDto) {
    return this.activitiesService.create(dto);
  }

  @Get()
  findAll(@Query({ schema: filterActivitySchema }) dto: FilterActivityDto) {
    return this.activitiesService.findAll(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.activitiesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body({ schema: updateActivitySchema }) dto: UpdateActivityDto,
  ) {
    return this.activitiesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.activitiesService.remove(id);
  }
}
