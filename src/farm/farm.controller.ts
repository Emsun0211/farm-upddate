import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { FarmService } from './farm.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { FarmFilterDto } from './dto/farm-filter.dto';
import { PaginationResponseDto } from '../common/dto/pagination-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

/**
 * Farm Controller
 * 
 * Example of using authentication and authorization guards.
 * 
 * Since we have a global JwtAuthGuard, all routes are protected by default.
 * Use @Public() if you want a route to be accessible without authentication.
 */
@ApiTags('farms')
@ApiBearerAuth() // Swagger: indicates this endpoint requires authentication
@Controller('farms')
@UseGuards(JwtAuthGuard) // All routes in this controller require authentication
export class FarmController {
  constructor(private readonly farmService: FarmService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('OWNER', 'SUPER_ADMIN') // Require OWNER or SUPER_ADMIN role
  @Permissions('farms.create') // Also require farms.create permission
  @UseGuards(RolesGuard, PermissionsGuard) // Apply role and permission guards
  @ApiOperation({ summary: 'Create a new farm (requires OWNER role and farms.create permission)' })
  @ApiResponse({ status: 201, description: 'Farm successfully created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  create(
    @Body() createFarmDto: CreateFarmDto,
    @CurrentUser() user: any, // Get authenticated user
  ) {
    // user object contains: id, email, userRoles, employee, etc.
    return this.farmService.create(createFarmDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Permissions('farms.read') // Require farms.read permission
  @UseGuards(PermissionsGuard) // Apply permission guard
  @ApiOperation({
    summary: 'Get all farms with filtering and pagination (requires farms.read permission)',
    description: 'Supports filtering by name, location, farmType, ownerEmail, isActive, and date range. Supports pagination with page, limit, sortBy, and sortOrder.',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of farms retrieved successfully',
    type: PaginationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  findAll(
    @Query() filter: FarmFilterDto,
    @CurrentUser() user: any,
  ) {
    // Access user information
    return this.farmService.findAll(filter);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Permissions('farms.read') // Require farms.read permission
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get a farm by ID (requires farms.read permission)' })
  @ApiResponse({ status: 200, description: 'Farm retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Farm not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.farmService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Roles('OWNER', 'MANAGER', 'SUPER_ADMIN') // Require specific roles
  @Permissions('farms.update') // Require farms.update permission
  @UseGuards(RolesGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Update a farm (requires OWNER/MANAGER role and farms.update permission)' })
  @ApiResponse({ status: 200, description: 'Farm updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Farm not found' })
  update(
    @Param('id') id: string,
    @Body() updateFarmDto: UpdateFarmDto,
    @CurrentUser() user: any,
  ) {
    return this.farmService.update(id, updateFarmDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles('OWNER', 'SUPER_ADMIN') // Only OWNER or SUPER_ADMIN can delete
  @Permissions('farms.delete') // Require farms.delete permission
  @UseGuards(RolesGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Delete a farm (requires OWNER role and farms.delete permission)' })
  @ApiResponse({ status: 200, description: 'Farm deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Farm not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.farmService.remove(id);
  }
}
