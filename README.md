# Collab Backend

A comprehensive B2B collaboration platform for retail supply chain management, facilitating seamless communication and operations between retailers, suppliers, and stores.

## 🏢 Business Overview

### What is Collab Backend?
Collab Backend is an enterprise-grade backend system designed for retail supply chain collaboration. It serves as the central hub for managing purchase orders, inventory, supplier relationships, and store operations across multiple locations and vendor networks.

### Key Business Domains
- **Purchase Order Management**: Complete lifecycle management from creation to payment
- **Supplier Collaboration**: Vendor onboarding, management, and communication
- **Store Operations**: Multi-location inventory and order management  
- **Order Suggestions**: AI-driven recommendations for optimal ordering
- **Invoice & Payment Processing**: Automated billing and payment workflows
- **Document Management**: Centralized document storage and sharing
- **Analytics & Reporting**: Business intelligence and performance insights

### Target Users
- **Retailers**: Chain stores and retail companies
- **Suppliers/Vendors**: Product suppliers and distributors
- **Store Managers**: Individual store location managers
- **Buyers**: Procurement specialists and category managers
- **Administrators**: System administrators and super users

## 🚀 Quick Setup

### Prerequisites
- Node.js (v16+ recommended)
- MySQL Database
- Redis Cache
- ClickHouse (for analytics)
- AWS S3 (for file storage)
- SMTP Server (for emails)

### Environment Configuration
1. Copy `.env.example` to `.env`
2. Fill in all required environment variables with your actual values
3. **NEVER commit your `.env` file or expose sensitive credentials**

### Installation & Setup
```bash
# Install dependencies
npm install

# Database setup
npm db:create
npm db:migrate

# Build the application
npm build

# Start development server
npm dev

# Start production server
npm start:prod
```

### Available Scripts
- `npm dev` - Start development server with hot reload
- `npm build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm db:up` - Create database and run migrations
- `npm db:reset` - Drop and recreate database
- `npm db:migrate` - Run database migrations
- `npm db:rollback` - Rollback last migration

## 🏗️ Technical Architecture

### Technology Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with middleware architecture
- **Database**: MySQL with Sequelize ORM
- **Cache**: Redis for session management and caching
- **Analytics**: ClickHouse for data warehousing
- **File Storage**: AWS S3 with multipart uploads
- **Authentication**: JWT with role-based access control
- **Email**: Nodemailer with template engine
- **PDF Generation**: PDFKit and Puppeteer
- **File Processing**: Excel/CSV parsing and generation
- **Logging**: Winston with Elasticsearch integration
- **Task Scheduling**: Node-cron for automated jobs
- **Security**: Helmet, XSS protection, input validation

### Core Components

#### 🔐 Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Multi-level user permissions (Super Admin, Admin, Store Manager, Vendor, Buyer)
- Session management with Redis
- Password encryption with bcrypt

#### 📊 Database Schema
**Master Data Tables:**
- `users` - System users with role assignments
- `supplier_masters` - Vendor information and capabilities
- `store_masters` - Retail location data
- `product_masters` - Product catalog with attributes
- `allowance_master` - Pricing and discount structures

**Transactional Tables:**
- `po_headers` / `po_lines` - Purchase order management
- `so_header` / `so_line` - Sales order suggestions
- `poh_schedules` - Delivery scheduling
- `poh_invs` - Invoice management
- `rtv_headers` / `rtv_lines` - Return to vendor processing

**Analytics Tables:**
- Various dimension and fact tables for reporting
- ClickHouse integration for real-time analytics

#### 🔄 Business Workflows

**Purchase Order Lifecycle:**
1. Order suggestion creation by stores
2. Approval workflow (Store Manager → Buyer → Vendor)
3. Purchase order generation and scheduling
4. Advanced Ship Notice (ASN) processing
5. Goods Receipt Note (GRN) validation
6. Invoice processing and payment

**Supplier Onboarding:**
- Multi-step vendor registration
- Document verification and approval
- Product catalog integration
- Pricing and allowance setup

#### 📁 File Management
- AWS S3 integration with secure uploads
- Document version control
- Permission-based access to files
- Automatic file processing and indexing
- Support for Excel, PDF, CSV, and image formats

#### 📧 Communication System
- Template-based email notifications
- Multi-recipient support with role-based targeting
- Event-driven email triggers
- HTML email templates with branding

#### 📈 Analytics & Reporting
- ClickHouse integration for fast queries
- Real-time dashboard data
- Export capabilities (Excel, CSV, PDF)
- Custom report generation
- Performance metrics and KPIs

### API Architecture
- RESTful API design
- Versioned endpoints (`/api/v1/`)
- Consistent response formatting
- Comprehensive error handling
- Request validation with Joi
- Rate limiting and security middleware

### Data Integration
- S3 event-driven file processing
- Automated data synchronization
- ETL pipelines for master data
- External system integrations
- Batch processing capabilities

## 🔒 Security Implementation

### Data Protection
- Environment-based configuration management
- Sensitive data encryption at rest and in transit
- SQL injection prevention through ORM
- XSS protection middleware
- CORS configuration for API security

### Authentication Security
- Strong password policies
- Token expiration and refresh mechanisms
- Multi-factor authentication support
- Session management with Redis
- Account lockout policies

### Infrastructure Security
- AWS IAM roles and policies
- S3 bucket security configurations
- Database connection encryption
- API rate limiting
- Security headers with Helmet.js

### Environment Variables
Generate strong, unique secrets for:
- `TOKEN_SECRET_KEY` (minimum 512 bits)
- `JWT_KEY` 
- `DEFAULT_USER_REGISTRATION_PASSWORD`
- Database passwords
- AWS credentials (prefer IAM roles in production)

### AWS Security Best Practices
- Use IAM roles instead of access keys in production
- Rotate AWS credentials regularly
- Follow principle of least privilege for S3 bucket permissions
- Enable CloudTrail logging for audit trails

## 📋 Current Status & Issues

### Known Vulnerabilities (April 4th, 2025)
- **3 low severity vulnerabilities** identified
- Excel package dependency: `"xlsx": "npm:@e965/xlsx@0.20.3"` 
  - Using direct link as v0.20.3 not yet available on npm
  - Will be updated once officially released

### Recent Updates
- Enhanced vendor bill payment processing
- Improved order suggestion workflow
- Added comprehensive logging system
- Implemented advanced file processing capabilities
- Enhanced security measures and user management

## 🚀 Deployment & Operations

### Production Deployment
- Docker containerization support
- Environment-specific configurations
- Database migration management
- Automated backup procedures
- Performance monitoring and alerting

### Monitoring & Logging
- Elasticsearch integration for centralized logging
- Winston logger with multiple transport options
- Application performance monitoring
- Error tracking and notification
- Audit trail maintenance

### Maintenance
- Automated database backups
- Regular security updates
- Performance optimization
- Code quality monitoring
- Dependency vulnerability scanning

---

**Note**: This system handles sensitive business data. Always follow security best practices and never expose credentials or sensitive configuration in version control.

