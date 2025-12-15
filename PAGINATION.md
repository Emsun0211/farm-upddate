# Pagination & Filtering Guide

This document explains how to use the reusable pagination and filtering system across the application.

## Overview

The pagination system consists of:
- **PaginationQueryDto** - Base pagination parameters (page, limit, sortBy, sortOrder)
- **PaginationResponseDto** - Standardized paginated response format
- **BaseFilterDto** - Common filter fields (search, isActive, date ranges)
- **PaginationUtil** - Helper functions for pagination calculations
- **Resource-specific Filter DTOs** - Extend base classes for custom filters

## Architecture

```
PaginationQueryDto (base)
  └── FarmFilterDto (extends + adds farm-specific filters)
  
BaseFilterDto (optional - common filters)
  └── Can be mixed with PaginationQueryDto

PaginationResponseDto<T>
  ├── data: T[]
  └── meta: PaginationMeta
```

## Components

### 1. PaginationQueryDto

Base class for pagination parameters:

```typescript
{
  page?: number;        // Default: 1
  limit?: number;       // Default: 10 (max: 100)
  sortBy?: string;      // Default: 'createdAt'
  sortOrder?: 'asc' | 'desc'; // Default: 'desc'
}
```

### 2. PaginationResponseDto

Standardized response format:

```typescript
{
  data: T[],           // Array of items
  meta: {
    page: number;      // Current page
    limit: number;     // Items per page
    total: number;     // Total items
    totalPages: number; // Total pages
    hasNext: boolean;   // Has next page
    hasPrev: boolean;  // Has previous page
  }
}
```

### 3. PaginationUtil

Helper functions:
- `normalizeQuery()` - Ensures defaults are set
- `getSkip()` - Calculates skip value for Prisma
- `calculateMeta()` - Calculates pagination metadata
- `createResponse()` - Creates paginated response

## Usage Examples

### Example 1: Basic Pagination

```typescript
// Controller
@Get()
async findAll(@Query() filter: FarmFilterDto) {
  return this.farmService.findAll(filter);
}

// Service
async findAll(filter: FarmFilterDto): Promise<PaginationResponseDto<Farm>> {
  const { page, limit, sortBy, sortOrder } = PaginationUtil.normalizeQuery(filter);
  
  const total = await this.prisma.farm.count();
  const skip = PaginationUtil.getSkip(page, limit);
  
  const farms = await this.prisma.farm.findMany({
    skip,
    take: limit,
    orderBy: { [sortBy]: sortOrder },
  });
  
  return PaginationUtil.createResponse(farms, total, page, limit);
}
```

### Example 2: With Filtering

```typescript
// Service
async findAll(filter: FarmFilterDto): Promise<PaginationResponseDto<Farm>> {
  const { page, limit, sortBy, sortOrder } = PaginationUtil.normalizeQuery(filter);
  
  // Build where clause
  const where: any = {};
  
  if (filter.name) {
    where.name = { contains: filter.name, mode: 'insensitive' };
  }
  
  if (filter.isActive !== undefined) {
    where.isActive = filter.isActive;
  }
  
  // Get total with filters
  const total = await this.prisma.farm.count({ where });
  
  // Get paginated results
  const skip = PaginationUtil.getSkip(page, limit);
  const farms = await this.prisma.farm.findMany({
    where,
    skip,
    take: limit,
    orderBy: { [sortBy]: sortOrder },
  });
  
  return PaginationUtil.createResponse(farms, total, page, limit);
}
```

### Example 3: Creating Custom Filter DTO

```typescript
// employee-filter.dto.ts
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class EmployeeFilterDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by employee name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Filter by role' })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

## API Request Examples

### Basic Pagination

```bash
GET /farms?page=1&limit=10
```

### With Sorting

```bash
GET /farms?page=1&limit=10&sortBy=name&sortOrder=asc
```

### With Filtering

```bash
GET /farms?page=1&limit=10&name=Green Valley&isActive=true
```

### With Search

```bash
GET /farms?page=1&limit=10&search=valley
```

### With Date Range

```bash
GET /farms?page=1&limit=10&createdAtFrom=2025-01-01&createdAtTo=2025-12-31
```

### Combined

```bash
GET /farms?page=2&limit=20&sortBy=createdAt&sortOrder=desc&name=Green&isActive=true&createdAtFrom=2025-01-01
```

## Response Format

```json
{
  "data": [
    {
      "id": "farm-uuid",
      "name": "Green Valley Farm",
      "isActive": true,
      "owner": { ... },
      ...
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Implementation Steps for New Resources

### Step 1: Create Filter DTO

```typescript
// src/employee/dto/employee-filter.dto.ts
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class EmployeeFilterDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;
  
  // Add more filters as needed
}
```

### Step 2: Update Service Method

```typescript
// src/employee/employee.service.ts
import { PaginationResponseDto } from '../common/dto/pagination-response.dto';
import { PaginationUtil } from '../common/utils/pagination.util';
import { EmployeeFilterDto } from './dto/employee-filter.dto';

async findAll(filter: EmployeeFilterDto): Promise<PaginationResponseDto<Employee>> {
  const { page, limit, sortBy, sortOrder } = PaginationUtil.normalizeQuery(filter);
  
  // Build where clause
  const where: any = {};
  if (filter.name) {
    where.name = { contains: filter.name, mode: 'insensitive' };
  }
  
  // Get total and data
  const total = await this.prisma.employee.count({ where });
  const skip = PaginationUtil.getSkip(page, limit);
  
  const employees = await this.prisma.employee.findMany({
    where,
    skip,
    take: limit,
    orderBy: { [sortBy]: sortOrder },
  });
  
  return PaginationUtil.createResponse(employees, total, page, limit);
}
```

### Step 3: Update Controller

```typescript
// src/employee/employee.controller.ts
import { Query } from '@nestjs/common';
import { EmployeeFilterDto } from './dto/employee-filter.dto';
import { PaginationResponseDto } from '../common/dto/pagination-response.dto';

@Get()
@ApiResponse({ type: PaginationResponseDto })
async findAll(@Query() filter: EmployeeFilterDto) {
  return this.employeeService.findAll(filter);
}
```

## Best Practices

1. **Always use PaginationUtil** - Don't manually calculate skip/take
2. **Normalize queries** - Use `PaginationUtil.normalizeQuery()` to ensure defaults
3. **Count with filters** - Always count with the same `where` clause used for `findMany`
4. **Limit max page size** - Enforce maximum limit (default: 100) to prevent performance issues
5. **Use indexes** - Ensure database indexes on fields used for sorting and filtering
6. **Case-insensitive search** - Use `mode: 'insensitive'` for text searches (if supported)
7. **Type safety** - Use generic `PaginationResponseDto<T>` for type safety

## Advanced Filtering Patterns

### OR Conditions

```typescript
if (filter.search) {
  where.OR = [
    { name: { contains: filter.search, mode: 'insensitive' } },
    { location: { contains: filter.search, mode: 'insensitive' } },
  ];
}
```

### Date Ranges

```typescript
if (filter.createdAtFrom || filter.createdAtTo) {
  where.createdAt = {};
  if (filter.createdAtFrom) {
    where.createdAt.gte = new Date(filter.createdAtFrom);
  }
  if (filter.createdAtTo) {
    where.createdAt.lte = new Date(filter.createdAtTo);
  }
}
```

### Enum Filters

```typescript
if (filter.status) {
  where.status = filter.status; // Exact match for enums
}
```

### Numeric Ranges

```typescript
if (filter.minSalary || filter.maxSalary) {
  where.salary = {};
  if (filter.minSalary) {
    where.salary.gte = filter.minSalary;
  }
  if (filter.maxSalary) {
    where.salary.lte = filter.maxSalary;
  }
}
```

## Performance Considerations

1. **Database Indexes**: Ensure indexes on:
   - Fields used in `where` clauses
   - Fields used in `sortBy`
   - Foreign keys used in joins

2. **Limit Maximum Page Size**: Prevent large queries:
   ```typescript
   @Max(100)
   limit?: number = 10;
   ```

3. **Selective Fields**: Use `select` to limit returned fields:
   ```typescript
   select: {
     id: true,
     name: true,
     // Only include needed fields
   }
   ```

4. **Avoid N+1 Queries**: Use `include` strategically:
   ```typescript
   include: {
     owner: true, // Include related data in one query
   }
   ```

## Testing Pagination

### Test Cases

1. **Default pagination** - No query params
2. **Custom page/limit** - Different page sizes
3. **Sorting** - Different sortBy and sortOrder
4. **Filtering** - Each filter individually
5. **Combined** - Multiple filters + pagination + sorting
6. **Edge cases** - Page beyond total, empty results, etc.

### Example Test

```typescript
it('should return paginated farms', async () => {
  const response = await request(app.getHttpServer())
    .get('/farms?page=1&limit=10')
    .expect(200);
  
  expect(response.body).toHaveProperty('data');
  expect(response.body).toHaveProperty('meta');
  expect(response.body.meta.page).toBe(1);
  expect(response.body.meta.limit).toBe(10);
});
```

## Common Issues & Solutions

### Issue: "Cannot read property 'data' of undefined"
**Solution**: Ensure service returns `PaginationResponseDto`, not raw array

### Issue: Total count doesn't match filtered results
**Solution**: Use same `where` clause for both `count()` and `findMany()`

### Issue: Sorting not working
**Solution**: Verify `sortBy` field exists in the model and is indexed

### Issue: Case-sensitive search
**Solution**: Use `mode: 'insensitive'` in Prisma queries (MySQL may not support, use LOWER() in raw queries)

## Next Steps

1. Apply pagination to other resources (employees, transactions, etc.)
2. Add more filter options as needed
3. Consider adding full-text search for better search capabilities
4. Add caching for frequently accessed paginated data
5. Implement cursor-based pagination for very large datasets

