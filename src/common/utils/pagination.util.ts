import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginationMeta, PaginationResponseDto } from '../dto/pagination-response.dto';

/**
 * Pagination Utility
 * 
 * Helper functions for pagination calculations and response creation.
 */
export class PaginationUtil {
  /**
   * Calculate pagination metadata
   * @param total - Total number of items
   * @param page - Current page number
   * @param limit - Items per page
   * @returns Pagination metadata
   */
  static calculateMeta(
    total: number,
    page: number,
    limit: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Create paginated response
   * @param data - Array of items for current page
   * @param total - Total number of items
   * @param page - Current page number
   * @param limit - Items per page
   * @returns Paginated response with data and metadata
   */
  static createResponse<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginationResponseDto<T> {
    const meta = this.calculateMeta(total, page, limit);
    return new PaginationResponseDto(data, meta);
  }

  /**
   * Get skip value for Prisma query
   * @param page - Current page number
   * @param limit - Items per page
   * @returns Number of items to skip
   */
  static getSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Normalize pagination query (ensure defaults are set)
   * @param query - Pagination query DTO
   * @returns Normalized pagination query with defaults
   */
  static normalizeQuery(query: PaginationQueryDto): Required<PaginationQueryDto> {
    return {
      page: query.page || 1,
      limit: query.limit || 10,
      sortBy: query.sortBy || 'createdAt',
      sortOrder: query.sortOrder || 'desc',
    };
  }
}

