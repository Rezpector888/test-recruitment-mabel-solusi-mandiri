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
import { EntitiesService } from './entities.service';
import {
  type CreateEntityDto,
  createEntitySchema,
} from './dto/create-entity.dto';
import {
  type FilterEntityDto,
  filterEntitySchema,
} from './dto/filter-entity.dto';
import {
  type UpdateEntityDto,
  updateEntitySchema,
} from './dto/update-entity.dto';

@Controller(['entities', 'api/entities'])
export class EntitiesController {
  constructor(private readonly entitiesService: EntitiesService) {}

  @Post()
  create(@Body({ schema: createEntitySchema }) dto: CreateEntityDto) {
    return this.entitiesService.create(dto);
  }

  @Get()
  findAll(@Query({ schema: filterEntitySchema }) dto: FilterEntityDto) {
    return this.entitiesService.findAll(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.entitiesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body({ schema: updateEntitySchema }) dto: UpdateEntityDto,
  ) {
    return this.entitiesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.entitiesService.remove(id);
  }
}
