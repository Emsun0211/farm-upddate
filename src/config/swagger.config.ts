import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Farm Bookkeeping API')
  .setDescription('API documentation for Poultry Farm Bookkeeping System. Track farms, employees, assets, income, and expenses.')
  .setVersion('1.0')
  .addTag('auth', 'Authentication endpoints (register, login)')
  .addTag('farms', 'Farm management endpoints')
  .addTag('employees', 'Employee management endpoints')
  .addTag('assets', 'Asset management endpoints')
  .addTag('flocks', 'Flock management endpoints')
  .addTag('transactions', 'Income and expense transaction endpoints')
  .addTag('production', 'Production record endpoints')
  .addTag('reports', 'Reporting and analytics endpoints')
  .addServer('http://localhost:3000', 'Development server')
  // Add JWT Bearer authentication
  // When using @ApiBearerAuth() without a parameter, it defaults to 'bearer'
  // So we name the security scheme 'bearer' to match
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Enter JWT token (paste the token from login response, without "Bearer" prefix)',
    },
    'bearer', // This name matches the default used by @ApiBearerAuth()
  )
  .build();