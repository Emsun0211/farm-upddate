import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { config } from 'dotenv';
import * as bcrypt from 'bcrypt';

// Load environment variables
config();

// Initialize PrismaClient with adapter for Prisma 7
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined in environment variables');
}

// Parse DATABASE_URL: mysql://user:password@host:port/database
const url = new URL(databaseUrl);
const connection = new PrismaMariaDb({
  host: url.hostname,
  port: parseInt(url.port) || 3306,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1), // Remove leading '/'
});

const prisma = new PrismaClient({
  adapter: connection as any,
});

/**
 * Database Seeding Script
 * 
 * This script seeds the database with initial data:
 * - Roles (SUPER_ADMIN, OWNER, MANAGER, WORKER, ACCOUNTANT)
 * - Permissions for each role
 * 
 * Run with: npx ts-node prisma/seed.ts
 * Or: pnpm prisma db seed
 */

async function main() {
  console.log('🌱 Starting database seed...');

  // Define roles
  const roles = [
    {
      name: 'SUPER_ADMIN',
      description: 'Platform administrator with access to all farms and system settings',
    },
    {
      name: 'OWNER',
      description: 'Farm owner with full control over their farm',
    },
    {
      name: 'MANAGER',
      description: 'Farm manager with operational control',
    },
    {
      name: 'WORKER',
      description: 'Farm worker with limited data entry access',
    },
    {
      name: 'ACCOUNTANT',
      description: 'Accountant with access to financial data and reports',
    },
  ];

  // Create roles
  console.log('📝 Creating roles...');
  const createdRoles = await Promise.all(
    roles.map(async (roleData) => {
      const role = await prisma.role.upsert({
        where: { name: roleData.name },
        update: { description: roleData.description },
        create: roleData,
      });
      console.log(`  ✓ Role created/updated: ${role.name}`);
      return role;
    }),
  );

  // Define permissions
  const permissions = [
    // Farm permissions
    { name: 'farms.create', resource: 'farms', action: 'create', description: 'Create farms' },
    { name: 'farms.read', resource: 'farms', action: 'read', description: 'View farms' },
    { name: 'farms.update', resource: 'farms', action: 'update', description: 'Update farms' },
    { name: 'farms.delete', resource: 'farms', action: 'delete', description: 'Delete farms' },
    { name: 'farms.activate', resource: 'farms', action: 'activate', description: 'Activate farms' },
    { name: 'farms.deactivate', resource: 'farms', action: 'deactivate', description: 'Deactivate farms' },

    // Employee permissions
    { name: 'employees.create', resource: 'employees', action: 'create', description: 'Create employees' },
    { name: 'employees.read', resource: 'employees', action: 'read', description: 'View employees' },
    { name: 'employees.update', resource: 'employees', action: 'update', description: 'Update employees' },
    { name: 'employees.delete', resource: 'employees', action: 'delete', description: 'Delete employees' },

    // Asset permissions
    { name: 'assets.create', resource: 'assets', action: 'create', description: 'Create assets' },
    { name: 'assets.read', resource: 'assets', action: 'read', description: 'View assets' },
    { name: 'assets.update', resource: 'assets', action: 'update', description: 'Update assets' },
    { name: 'assets.delete', resource: 'assets', action: 'delete', description: 'Delete assets' },

    // Flock permissions
    { name: 'flocks.create', resource: 'flocks', action: 'create', description: 'Create flocks' },
    { name: 'flocks.read', resource: 'flocks', action: 'read', description: 'View flocks' },
    { name: 'flocks.update', resource: 'flocks', action: 'update', description: 'Update flocks' },
    { name: 'flocks.delete', resource: 'flocks', action: 'delete', description: 'Delete flocks' },

    // Transaction permissions
    { name: 'transactions.create', resource: 'transactions', action: 'create', description: 'Create transactions' },
    { name: 'transactions.read', resource: 'transactions', action: 'read', description: 'View transactions' },
    { name: 'transactions.update', resource: 'transactions', action: 'update', description: 'Update transactions' },
    { name: 'transactions.delete', resource: 'transactions', action: 'delete', description: 'Delete transactions' },

    // Production permissions
    { name: 'production.create', resource: 'production', action: 'create', description: 'Create production records' },
    { name: 'production.read', resource: 'production', action: 'read', description: 'View production records' },
    { name: 'production.update', resource: 'production', action: 'update', description: 'Update production records' },
    { name: 'production.delete', resource: 'production', action: 'delete', description: 'Delete production records' },

    // Report permissions
    { name: 'reports.view', resource: 'reports', action: 'view', description: 'View reports' },
    { name: 'reports.export', resource: 'reports', action: 'export', description: 'Export reports' },

    // Admin permissions
    { name: 'admin.overview', resource: 'admin', action: 'overview', description: 'View platform overview' },
    { name: 'admin.manage_farms', resource: 'admin', action: 'manage_farms', description: 'Manage all farms' },
    { name: 'admin.manage_users', resource: 'admin', action: 'manage_users', description: 'Manage all users' },
    { name: 'admin.manage_subscriptions', resource: 'admin', action: 'manage_subscriptions', description: 'Manage subscriptions' },
    { name: 'admin.view_analytics', resource: 'admin', action: 'view_analytics', description: 'View aggregated analytics' },
  ];

  // Create permissions
  console.log('🔐 Creating permissions...');
  const createdPermissions = await Promise.all(
    permissions.map(async (permissionData) => {
      const permission = await prisma.permission.upsert({
        where: { name: permissionData.name },
        update: {
          resource: permissionData.resource,
          action: permissionData.action,
          description: permissionData.description,
        },
        create: permissionData,
      });
      console.log(`  ✓ Permission created/updated: ${permission.name}`);
      return permission;
    }),
  );

  // Map role names to permission names
  const rolePermissions: Record<string, string[]> = {
    SUPER_ADMIN: [
      // All permissions
      'farms.create',
      'farms.read',
      'farms.update',
      'farms.delete',
      'farms.activate',
      'farms.deactivate',
      'employees.create',
      'employees.read',
      'employees.update',
      'employees.delete',
      'assets.create',
      'assets.read',
      'assets.update',
      'assets.delete',
      'flocks.create',
      'flocks.read',
      'flocks.update',
      'flocks.delete',
      'transactions.create',
      'transactions.read',
      'transactions.update',
      'transactions.delete',
      'production.create',
      'production.read',
      'production.update',
      'production.delete',
      'reports.view',
      'reports.export',
      'admin.overview',
      'admin.manage_farms',
      'admin.manage_users',
      'admin.manage_subscriptions',
      'admin.view_analytics',
    ],
    OWNER: [
      'farms.read',
      'farms.update',
      'employees.create',
      'employees.read',
      'employees.update',
      'employees.delete',
      'assets.create',
      'assets.read',
      'assets.update',
      'assets.delete',
      'flocks.create',
      'flocks.read',
      'flocks.update',
      'flocks.delete',
      'transactions.create',
      'transactions.read',
      'transactions.update',
      'transactions.delete',
      'production.create',
      'production.read',
      'production.update',
      'production.delete',
      'reports.view',
      'reports.export',
    ],
    MANAGER: [
      'farms.read',
      'employees.create',
      'employees.read',
      'employees.update',
      'assets.read',
      'assets.update',
      'flocks.create',
      'flocks.read',
      'flocks.update',
      'transactions.create',
      'transactions.read',
      'transactions.update',
      'production.create',
      'production.read',
      'production.update',
      'reports.view',
    ],
    WORKER: [
      'farms.read',
      'transactions.create',
      'transactions.read',
      'production.create',
      'production.read',
    ],
    ACCOUNTANT: [
      'farms.read',
      'transactions.create',
      'transactions.read',
      'transactions.update',
      'transactions.delete',
      'reports.view',
      'reports.export',
    ],
  };

  // Assign permissions to roles
  console.log('🔗 Assigning permissions to roles...');
  for (const role of createdRoles) {
    const permissionNames = rolePermissions[role.name] || [];
    const rolePerms = createdPermissions.filter((p) =>
      permissionNames.includes(p.name),
    );

    for (const permission of rolePerms) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(`  ✓ Assigned ${rolePerms.length} permissions to ${role.name}`);
  }

  // Create a super admin user
  console.log('🔐 Creating super admin user...');

  const hashedPassword = await bcrypt.hash('SuperAdmin123!', 10);

  const superAdminUser = await prisma.user.create({
    data: {
      email: 'superadmin@example.com',
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      phone: '1234567890',
      isActive: true,
      
    },
  });
  console.log(`  ✓ Super admin user created: ${superAdminUser.email}`);
  await prisma.userRole.create({
    data: {
      userId: superAdminUser.id,
      roleId: createdRoles.find((r) => r.name === 'SUPER_ADMIN')?.id || '',
    },
  });
  console.log(`  ✓ Super admin role assigned to user: ${superAdminUser.email}`);
  

  

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

