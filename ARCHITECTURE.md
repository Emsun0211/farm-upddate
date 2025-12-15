# Poultry Farm Bookkeeping Backend Architecture

## System Overview

This backend will track the complete lifecycle of poultry farm operations, connecting farms, employees, assets, income, and expenses to provide profitability analysis and growth tracking. The system is designed as a SaaS platform with multi-tenant support, allowing multiple farms to use the system independently while providing super admin oversight and subscription management.

## Entity Relationship Model

The core entities and their relationships:

```
Farm (Tenant/Multi-tenant support)
  ├── Employees (Many-to-One)
  ├── Assets (Many-to-One)
  ├── Flocks/Livestock (Many-to-One)
  ├── Income Transactions (Many-to-One)
  ├── Expense Transactions (Many-to-One)
  └── Reports/Analytics (One-to-Many)
```

### Key Entities:

1. **Farm** - The main tenant entity (SaaS multi-tenant)
   - Basic info: name, location, farm type, owner details
   - Settings: currency, date format, fiscal year
   - Status: active/inactive (managed by super admin)
   - Subscription: linked to subscription tier

2. **Employee** - Workers on the farm
   - Personal info, role, salary, employment dates
   - Links to expense transactions (payroll)

3. **Asset** - Physical assets owned by the farm
   - Types: Buildings, Equipment, Vehicles, Land
   - Depreciation tracking, purchase date, value

4. **Flock/Livestock** - The birds being raised
   - Type: Layers (eggs), Broilers (meat), Breeders
   - Quantity, age, breed, location (which building/pen)
   - Mortality tracking, production metrics

5. **Income Transaction** - Money coming in
   - Categories: Egg sales, Meat sales, Manure sales, Other
   - Date, amount, customer, payment method
   - Links to Flock (which birds produced this)

6. **Expense Transaction** - Money going out
   - Categories: Feed, Labor, Utilities, Veterinary, Equipment, Maintenance, etc.
   - Date, amount, vendor, payment method
   - Links to Employee (if payroll), Asset (if maintenance), Flock (if feed)

7. **Production Record** - Daily/weekly production metrics
   - Eggs collected, feed consumed, mortality count
   - Links to Flock

8. **Subscription** - Farm subscription management
   - Subscription tier (Basic, Pro, Enterprise)
   - Start date, end date, renewal date
   - Status: active, expired, cancelled
   - Billing cycle: monthly, yearly
   - Links to Farm

9. **SubscriptionTier** - Available subscription plans
   - Tier name, description
   - Features included (limits, capabilities)
   - Pricing information

## Data Flow Architecture

### Income Flow:
```
Flock → Production Record → Income Transaction → Farm Financial Summary
```

### Expense Flow:
```
Employee/Asset/Flock → Expense Transaction → Farm Financial Summary
```

### Reporting Flow:
```
All Transactions + Production Records → Analytics Engine → Reports (Profitability, Growth, etc.)
```

### Notification Flow:
```
Events (Registration, Activation, etc.) → Email/SMS Service → User Notification
```

## Module Structure

### Core Modules:

1. **Auth Module** (SaaS with Super Admin)
   - User registration/login (anyone can register as farmer)
   - JWT authentication
   - Role-based access control (Super Admin, Farm Owner, Manager, Employee)
   - Farm activation/deactivation workflow
   - Issue resolution support

2. **Farm Module**
   - CRUD operations for farms
   - Farm settings management
   - Multi-tenancy isolation

3. **Employee Module**
   - Employee management
   - Payroll tracking
   - Employment history

4. **Asset Module**
   - Asset registration
   - Depreciation calculations
   - Maintenance tracking

5. **Flock Module**
   - Flock management
   - Production tracking
   - Mortality tracking
   - Health records

6. **Transaction Module**
   - Income transactions
   - Expense transactions
   - Transaction categorization
   - Payment method tracking

7. **Production Module**
   - Daily production records
   - Feed consumption tracking
   - Production analytics

8. **Reporting Module**
   - Profitability reports
   - Growth analysis
   - Financial summaries
   - Export capabilities (PDF, Excel)

9. **Analytics Module**
   - Revenue trends
   - Expense breakdowns
   - Cost per unit calculations
   - Performance metrics
   - Aggregated platform-wide analytics (Super Admin only)

10. **Admin Module** (Super Admin)
    - Platform overview dashboard
    - Farm management (activate/deactivate)
    - User management across all farms
    - Issue resolution and support
    - Aggregated analytics across all farms
    - Subscription management

11. **Subscription Module**
    - Subscription tier management
    - Farm subscription assignment
    - Billing and renewal tracking
    - Feature access control based on tier

12. **Email Service Module**
    - User registration confirmations
    - Password reset emails
    - Farm activation/deactivation notifications
    - Subscription reminders and updates
    - Report delivery (PDF/Excel exports)
    - Support ticket notifications
    - Welcome emails for new users
    - Billing and invoice emails

13. **SMS Service Module**
    - Two-factor authentication (2FA) codes
    - Critical alerts and notifications
    - Subscription renewal reminders
    - Important system updates
    - Security alerts (login from new device)

## Communication & Notification Use Cases

### Email Notifications:
- **User Registration**: Welcome email with account details
- **Password Reset**: Secure password reset link
- **Farm Activation**: Notification when farm is activated by super admin
- **Farm Deactivation**: Warning before deactivation, confirmation after
- **Subscription Updates**: Renewal reminders, tier changes, payment confirmations
- **Report Delivery**: Automated delivery of monthly/yearly reports
- **Support Tickets**: Ticket creation, updates, and resolution notifications
- **Billing**: Invoice generation and payment reminders
- **System Updates**: Important platform updates and announcements

### SMS Notifications:
- **2FA Codes**: One-time passwords for two-factor authentication
- **Critical Alerts**: Urgent system issues or security breaches
- **Subscription Warnings**: Payment failures, subscription expiring soon
- **Security Alerts**: Login from new device, password changes
- **Important Updates**: Critical system maintenance notifications

## Database Schema Design

### Recommended: PostgreSQL (for complex relationships and reporting)

**Key Tables:**
- `farms` - Farm information (with status: active/inactive)
- `users` - User accounts (with roles including Super Admin)
- `employees` - Employee records
- `assets` - Asset inventory
- `flocks` - Livestock/flock records
- `income_transactions` - Income entries
- `expense_transactions` - Expense entries
- `production_records` - Daily production data
- `categories` - Transaction categories (income & expense)
- `subscriptions` - Farm subscription records
- `subscription_tiers` - Available subscription plans
- `roles` - System roles (Super Admin, Owner, Manager, etc.)
- `permissions` - Granular permissions
- `user_roles` - User-role assignments
- `role_permissions` - Role-permission mappings

**Relationships:**
- Foreign keys maintain referential integrity
- Indexes on frequently queried fields (dates, farm_id, transaction_type)
- Soft deletes for audit trail

## API Endpoint Structure

### Authentication
- `POST /auth/register` - Register new user (anyone can register as farmer)
- `POST /auth/login` - Login user

### Farm Management
- `POST /farms` - Create farm (anyone can register)
- `GET /farms` - List farms (with pagination, filtered by user role)
- `GET /farms/:id` - Get farm details
- `PATCH /farms/:id` - Update farm (owner or super admin)
- `DELETE /farms/:id` - Delete farm (owner or super admin)

### Super Admin Endpoints
- `GET /admin/overview` - Platform-wide overview dashboard
- `GET /admin/farms` - List all farms (with filters and pagination)
- `PATCH /admin/farms/:id/activate` - Activate farm
- `PATCH /admin/farms/:id/deactivate` - Deactivate farm
- `GET /admin/farms/:id/details` - Get detailed farm information
- `GET /admin/analytics/aggregated` - Aggregated analytics across all farms
- `GET /admin/users` - List all users across platform
- `POST /admin/issues` - Create support ticket/issue
- `GET /admin/issues` - List all support issues
- `PATCH /admin/issues/:id/resolve` - Resolve support issue

### Employee Management
- `POST /farms/:farmId/employees` - Add employee
- `GET /farms/:farmId/employees` - List employees
- `GET /farms/:farmId/employees/:id` - Get employee
- `PATCH /farms/:farmId/employees/:id` - Update employee
- `DELETE /farms/:farmId/employees/:id` - Remove employee

### Asset Management
- `POST /farms/:farmId/assets` - Register asset
- `GET /farms/:farmId/assets` - List assets
- `GET /farms/:farmId/assets/:id` - Get asset details
- `PATCH /farms/:farmId/assets/:id` - Update asset
- `DELETE /farms/:farmId/assets/:id` - Remove asset

### Flock Management
- `POST /farms/:farmId/flocks` - Create flock
- `GET /farms/:farmId/flocks` - List flocks
- `GET /farms/:farmId/flocks/:id` - Get flock details
- `PATCH /farms/:farmId/flocks/:id` - Update flock
- `POST /farms/:farmId/flocks/:id/mortality` - Record mortality

### Transactions
- `POST /farms/:farmId/income` - Record income
- `GET /farms/:farmId/income` - List income (with filters)
- `POST /farms/:farmId/expenses` - Record expense
- `GET /farms/:farmId/expenses` - List expenses (with filters)

### Production Records
- `POST /farms/:farmId/production` - Record production
- `GET /farms/:farmId/production` - Get production history

### Reports & Analytics
- `GET /farms/:farmId/reports/profitability` - Profitability report
- `GET /farms/:farmId/reports/growth` - Growth analysis
- `GET /farms/:farmId/reports/financial-summary` - Financial summary
- `GET /farms/:farmId/analytics/revenue-trends` - Revenue trends
- `GET /farms/:farmId/analytics/expense-breakdown` - Expense breakdown

### Subscription Management (Super Admin)
- `GET /admin/subscriptions` - List all subscriptions
- `POST /admin/subscriptions` - Create subscription for farm
- `PATCH /admin/subscriptions/:id` - Update subscription
- `GET /admin/subscription-tiers` - List all subscription tiers
- `POST /admin/subscription-tiers` - Create subscription tier
- `PATCH /admin/subscription-tiers/:id` - Update subscription tier
- `GET /farms/:farmId/subscription` - Get farm's subscription (farm owner or super admin)

## Technology Stack Recommendations

### Core:
- **NestJS** - Framework (already set up)
- **TypeORM or Prisma** - ORM for database management
- **MySQL** - Database (or your preference)
- **class-validator & class-transformer** - DTO validation

### Additional:
- **Passport.js** - Authentication
- **JWT** - Token-based auth
- **Swagger/OpenAPI** - API documentation
- **Jest** - Testing (already configured)
- **Email Service** - Nodemailer or SendGrid for email delivery
- **SMS Service** - Twilio, AWS SNS, or similar for SMS delivery

## Role Hierarchy & Permissions

### Super Admin
- **Platform-wide access**: View all farms, users, transactions
- **Farm management**: Activate/deactivate farms
- **Subscription management**: Assign, update, cancel subscriptions
- **Analytics**: Aggregated platform-wide analytics
- **Support**: Issue resolution and customer support
- **User management**: Manage users across all farms
- **Cannot**: Impersonate users, modify farm data directly

### Farm Owner
- **Farm access**: Full control within their farm
- **Employee management**: Invite, manage employees
- **Data access**: All farm data (transactions, production, reports)
- **Settings**: Configure farm settings
- **Subscription**: View their subscription status

### Farm Manager
- **Operations**: Manage day-to-day operations
- **Transactions**: Create/view income and expenses
- **Production**: Record production data
- **Reports**: View farm reports
- **Limited**: Cannot manage employees or farm settings

### Farm Employee
- **Data entry**: Record transactions and production
- **View**: Limited view of farm data
- **No access**: Cannot view reports or manage settings

## Key Business Logic

### Profitability Calculation:
```
Profit = Total Income - Total Expenses
Profit Margin = (Profit / Total Income) × 100
```

### Growth Metrics:
- Revenue growth (month-over-month, year-over-year)
- Flock size growth
- Production efficiency (eggs per bird, feed conversion ratio)

### Cost Analysis:
- Cost per egg/bird
- Feed cost per unit
- Labor cost per unit produced

### Subscription Management:
- Automatic renewal tracking
- Feature access based on tier
- Billing cycle management
- Grace period for expired subscriptions

## Implementation Phases

### Phase 1: Foundation
1. Set up database connection (TypeORM/Prisma)
2. Create Farm entity and module
3. Basic CRUD operations for Farm

### Phase 2: Core Entities
1. Employee module
2. Asset module
3. Flock module

### Phase 3: Financial Tracking
1. Transaction module (Income & Expense)
2. Category management
3. Basic validation and business rules

### Phase 4: Production Tracking
1. Production records module
2. Link production to flocks
3. Feed consumption tracking

### Phase 5: Reporting & Analytics
1. Reporting module
2. Analytics calculations
3. Export functionality

### Phase 6: Advanced Features
1. Authentication & Authorization
2. Multi-tenancy support
3. Advanced analytics
4. Document generation (PDF reports)

### Phase 7: Super Admin & Subscription Management
1. Super Admin role and permissions
2. Admin dashboard and analytics
3. Farm activation/deactivation workflow
4. Subscription tier management
5. Subscription assignment and tracking
6. Issue resolution system
7. Aggregated platform analytics

### Phase 8: Communication Services
1. Email Service integration (Nodemailer/SendGrid)
2. Email templates for various notifications
3. SMS Service integration (Twilio/AWS SNS)
4. Two-factor authentication (2FA) via SMS
5. Notification preferences management
6. Email/SMS delivery tracking and logging

## Learning Opportunities

This project will help you master:
- **Database Design** - Entity relationships, normalization
- **RESTful API Design** - Proper endpoint structure, HTTP methods
- **NestJS Patterns** - Modules, Services, Controllers, DTOs
- **Data Validation** - Input validation, business rule enforcement
- **Query Optimization** - Efficient database queries, indexing
- **Business Logic** - Complex calculations, reporting algorithms
- **Testing** - Unit tests, integration tests, E2E tests
- **Code Organization** - Clean architecture, separation of concerns

## Implementation Todos

### Phase 1: Foundation
- [ ] Set up database connection (TypeORM or Prisma) and configure environment variables
- [ ] Create Farm entity with basic fields (name, location, type, settings)
- [ ] Create Farm module with controller, service, and DTOs for CRUD operations

### Phase 2: Core Entities
- [ ] Create Employee entity with relationship to Farm
- [ ] Create Employee module with full CRUD operations
- [ ] Create Asset entity with types (buildings, equipment, vehicles) and depreciation fields
- [ ] Create Asset module with management operations
- [ ] Create Flock entity with production tracking fields
- [ ] Create Flock module with mortality and production tracking

### Phase 3: Financial Tracking
- [ ] Create Income and Expense transaction entities with categories
- [ ] Create Transaction module for recording and querying income/expenses

### Phase 4: Production Tracking
- [ ] Create ProductionRecord entity linked to Flock
- [ ] Create Production module for daily/weekly production tracking

### Phase 5: Reporting & Analytics
- [ ] Create Reporting service with profitability and growth calculations
- [ ] Create Analytics service for revenue trends and expense breakdowns

### Phase 6: Super Admin & Subscription
- [ ] Create Super Admin role and permissions
- [ ] Create Admin module with platform overview
- [ ] Implement farm activation/deactivation
- [ ] Create Subscription and SubscriptionTier entities
- [ ] Create Subscription module for management
- [ ] Implement aggregated analytics for super admin
- [ ] Create issue resolution system

### Phase 7: Communication Services
- [ ] Set up Email Service (Nodemailer or SendGrid)
- [ ] Create email templates for notifications
- [ ] Implement email sending for registration, password reset, etc.
- [ ] Set up SMS Service (Twilio or AWS SNS)
- [ ] Implement 2FA via SMS
- [ ] Create notification preferences system
- [ ] Add email/SMS delivery tracking

## Next Steps

Start with Phase 1: Set up the database connection and create the Farm entity. This will establish the foundation for all other modules.

