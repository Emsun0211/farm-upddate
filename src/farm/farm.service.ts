import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { FarmFilterDto } from './dto/farm-filter.dto';
import { PaginationResponseDto } from '../common/dto/pagination-response.dto';
import { PaginationUtil } from '../common/utils/pagination.util';

@Injectable()
export class FarmService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createFarmDto: CreateFarmDto) {
    const existingFarm = await this.prisma.farm.findFirst({
      where: { name: createFarmDto.name },
    });
    if (existingFarm) {
      throw new ConflictException('Farm with this name already exists');
    }
    const existingPhone = await this.prisma.user.findFirst({
      where: { phone: createFarmDto.ownerPhone },
    });
    if (existingPhone) {
      throw new ConflictException('User with this phone number already exists');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: createFarmDto.ownerEmail },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create farm with explicit field mapping to handle isActive
    const farm = await this.prisma.farm.create({
      data: {
        name: createFarmDto.name,
        location: createFarmDto.location,
        farmType: createFarmDto.farmType,
        ownerName: createFarmDto.ownerName,
        ownerEmail: createFarmDto.ownerEmail,
        ownerPhone: createFarmDto.ownerPhone,
        currency: createFarmDto.currency || 'USD',
        dateFormat: createFarmDto.dateFormat || 'YYYY-MM-DD',
        fiscalYearStart: createFarmDto.fiscalYearStart,
        isActive: createFarmDto.isActive !== undefined ? createFarmDto.isActive : true,
      } as any, // Type assertion - isActive exists in schema with @default(true)
    });
    await this.prisma.employee.create({
      data: {
        farmId: farm.id,
        userId: user.id,
        role: 'Owner',
     
      },
    });
    return {
      message: 'Farm created successfully',
      farm: farm,
    };
  }

  async findAll(
    filter: FarmFilterDto,
  ): Promise<PaginationResponseDto<any>> {
    // Normalize pagination parameters
    const { page, limit, sortBy, sortOrder } =
      PaginationUtil.normalizeQuery(filter);

    // Build where clause for filtering
    const where: any = {};

   

    // Name filter (partial match)
    // Note: MySQL doesn't support 'mode: insensitive', so we use contains
    // For case-insensitive search in MySQL, the database collation handles it
    if (filter.name) {
      where.name = {
        contains: filter.name,
      };
    }

    // Location filter
    if (filter.location) {
      where.location = {
        contains: filter.location,
      };
    }

    // Farm type filter
    if (filter.farmType) {
      where.farmType = filter.farmType;
    }

    // Owner email filter
    if (filter.ownerEmail) {
      where.ownerEmail = filter.ownerEmail;
    }

    // Search filter (searches across multiple fields)
    // Note: MySQL doesn't support 'mode: insensitive', but default collation is case-insensitive
    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search } },
        { location: { contains: filter.search } },
        { ownerName: { contains: filter.search } },
        { ownerEmail: { contains: filter.search } },
      ];
    }

    // Date range filter
    if (filter.createdAtFrom || filter.createdAtTo) {
      where.createdAt = {};
      if (filter.createdAtFrom) {
        where.createdAt.gte = new Date(filter.createdAtFrom);
      }
      if (filter.createdAtTo) {
        where.createdAt.lte = new Date(filter.createdAtTo);
      }
    }

    // Build orderBy clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // Get total count for pagination metadata
    const total = await this.prisma.farm.count({ where });

    // Get paginated results
    const skip = PaginationUtil.getSkip(page, limit);
    const farms = await this.prisma.farm.findMany({
      where,
      include: {
        employees: {
          where: {
            role: 'Owner', // Get the owner employee
            isActive: true,
          },
          include: {
            user: {
              select: {
                // Include only necessary user fields (exclude password)
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
                lastLoginAt: true,
              },
            },
          },
        },
      },
      orderBy,
      skip,
      take: limit,
    });

    // Transform the data to include owner user details at the top level
    const transformedFarms = farms.map((farm: any) => {
      const ownerEmployee = farm.employees?.find(
        (emp: any) => emp.role === 'Owner',
      );
      const { employees, ...farmWithoutEmployees } = farm;

      return {
        ...farmWithoutEmployees,
        owner: ownerEmployee?.user
          ? {
              id: ownerEmployee.user.id,
              email: ownerEmployee.user.email,
              firstName: ownerEmployee.user.firstName,
              lastName: ownerEmployee.user.lastName,
              phone: ownerEmployee.user.phone,
              isActive: ownerEmployee.user.isActive,
              createdAt: ownerEmployee.user.createdAt,
              updatedAt: ownerEmployee.user.updatedAt,
              lastLoginAt: ownerEmployee.user.lastLoginAt,
            }
          : null,
      };
    });

    // Return paginated response
    return PaginationUtil.createResponse(transformedFarms, total, page, limit);
  }

  async findOne(id: string) {
    const farm = await this.prisma.farm.findUnique({
      where: { id: id },
    });
    console.log(farm, "========farm========");
    if (!farm) {
      throw new NotFoundException('Farm not found');
    }

    return farm;
  }

  async update(id: string, updateFarmDto: UpdateFarmDto) {
    const farm = await this.prisma.farm.findUnique({
      where: { id: id },
    });
    if (!farm) {
      throw new NotFoundException('Farm not found');
    }
    const updatedFarm = await this.prisma.farm.update({
      where: { id: id },
      data: updateFarmDto,
    });
    return updatedFarm;
  }

  async remove(id: string) {
    const deletedFarm = await this.prisma.farm.delete({
      where: { id: id },
    });
    if (!deletedFarm) {
      throw new NotFoundException('Farm not found');
    }
    return {
      message: 'Farm deleted successfully',
      farm: deletedFarm,
    };
  }
}
