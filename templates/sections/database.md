---
id: database
name: Database Conventions
category: architecture
order: 45
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: orm
    type: enum
    enumValues: ["drizzle", "prisma", "typeorm", "sequelize", "entity-framework", "sqlalchemy", "gorm", "diesel", "none"]
    default: "none"
    description: "ORM or query builder"
  - name: migrationStrategy
    type: enum
    enumValues: ["code-first", "db-first", "manual"]
    default: "code-first"
    description: "Database migration approach"
  - name: namingConvention
    type: enum
    enumValues: ["snake_case", "camelCase", "PascalCase"]
    default: "snake_case"
    description: "Database object naming convention"
---

## Database Conventions

{{#if database}}
### ORM / Query Builder

{{#if (eq database.orm "drizzle")}}
**ORM: Drizzle ORM**

- Define schemas in `src/db/schema/` with one file per domain entity
- Export all schemas from `src/db/schema/index.ts` for a single import point
- Use Drizzle's type-safe query builder for all database operations
- Prefer the relational query API (`db.query.*`) for reads with joins
- Use the core API (`db.select()`, `db.insert()`, etc.) for complex queries and bulk operations

```typescript
// src/db/schema/users.ts
import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
```

- Use `drizzle-kit` for migrations: `drizzle-kit generate` and `drizzle-kit migrate`
- Keep the Drizzle client instance in a shared module (`src/db/index.ts`) for reuse
- Use transactions (`db.transaction()`) for operations that must be atomic
- Use `.$inferSelect` and `.$inferInsert` for TypeScript type inference from schemas
{{/if}}

{{#if (eq database.orm "prisma")}}
**ORM: Prisma**

- Define the data model in `prisma/schema.prisma`
- Use `prisma migrate dev` for development migrations; `prisma migrate deploy` for production
- Generate the Prisma Client after every schema change: `prisma generate`
- Keep a single `PrismaClient` instance (singleton pattern) to avoid connection exhaustion

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  isActive  Boolean  @default(true)
  orders    Order[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}
```

- Use `@@map` and `@map` to control database naming while keeping model names PascalCase
- Use `include` and `select` to control query result shapes — avoid over-fetching
- Use `createMany`, `updateMany`, `deleteMany` for bulk operations
- Use `$transaction` for multi-step operations that must be atomic
- Use Prisma's logging (`log: ['query']`) during development to inspect generated SQL
- Never expose Prisma types directly in API responses — map to DTOs
{{/if}}

{{#if (eq database.orm "typeorm")}}
**ORM: TypeORM**

- Define entities as classes with decorators in `src/entities/`
- Use the DataSource configuration in `src/data-source.ts`
- Use the repository pattern via `dataSource.getRepository(Entity)` or custom repositories
- Prefer QueryBuilder for complex queries; use repository methods for simple CRUD

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];
}
```

- Use `synchronize: false` in all environments — always use migrations
- Generate migrations with `typeorm migration:generate` after entity changes
- Use `@Transaction` decorator or `queryRunner` for explicit transaction control
- Use eager loading sparingly; prefer explicit `relations` in find options
- Apply `select` to limit fetched columns when performance matters
{{/if}}

{{#if (eq database.orm "sequelize")}}
**ORM: Sequelize**

- Define models in `src/models/` using the class-based syntax with decorators (via `sequelize-typescript`) or `Model.init()`
- Use the Sequelize CLI for migration management: `sequelize-cli db:migrate`
- Keep model definitions and migrations in sync — never use `sync()` in production

```typescript
import { Model, DataTypes } from 'sequelize';

class User extends Model {
  declare id: string;
  declare email: string;
  declare name: string;
  declare isActive: boolean;
}

User.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
}, {
  sequelize,
  tableName: 'users',
  underscored: true,
  timestamps: true,
});
```

- Use `underscored: true` for automatic snake_case column mapping
- Use `include` for eager loading; apply `attributes` to limit fetched columns
- Use managed transactions (`sequelize.transaction()`) for atomic operations
- Define associations (hasMany, belongsTo, etc.) in a central setup file, not in models
{{/if}}

{{#if (eq database.orm "entity-framework")}}
**ORM: Entity Framework Core**

- Define entities as POCO classes in a `Models/` or `Entities/` directory
- Configure the DbContext in a dedicated file; use `OnModelCreating` for Fluent API configuration
- Prefer Fluent API over data annotations for complex configurations
- Use separate configuration classes (`IEntityTypeConfiguration<T>`) per entity

```csharp
public class User
{
    public Guid Id { get; set; }
    public string Email { get; set; } = null!;
    public string Name { get; set; } = null!;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Email).HasMaxLength(255).IsRequired();
        builder.HasIndex(u => u.Email).IsUnique();
    }
}
```

- Use `dotnet ef migrations add <name>` to generate migrations; `dotnet ef database update` to apply
- Use `AsNoTracking()` for read-only queries to improve performance
- Use `Include()` and `ThenInclude()` for eager loading; apply `Select()` projections to avoid over-fetching
- Use `SaveChangesAsync()` within explicit transactions for multi-step operations
- Register the DbContext with scoped lifetime in dependency injection
{{/if}}

{{#if (eq database.orm "sqlalchemy")}}
**ORM: SQLAlchemy**

- Use SQLAlchemy 2.0 style with `DeclarativeBase` and `Mapped` type annotations
- Define models in `src/models/` with one file per domain entity
- Use Alembic for migrations: `alembic revision --autogenerate` and `alembic upgrade head`

```python
from sqlalchemy import String, Boolean
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from datetime import datetime
import uuid

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    name: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)

    orders: Mapped[list["Order"]] = relationship(back_populates="user")
```

- Use the session pattern: create sessions per request, commit or rollback explicitly
- Use `select()` and `where()` for queries (2.0 style); avoid the legacy `Query` API
- Use `selectinload()` or `joinedload()` for eager loading; avoid N+1 queries
- Use `AsyncSession` with `create_async_engine` for async frameworks (FastAPI, etc.)
- Keep Alembic configuration in `alembic.ini` and `alembic/env.py`; review autogenerated migrations before applying
{{/if}}

{{#if (eq database.orm "gorm")}}
**ORM: GORM**

- Define models as Go structs with GORM tags for column mapping
- Use `gorm.Model` embedding for common fields (`ID`, `CreatedAt`, `UpdatedAt`, `DeletedAt`)
- Keep models in a `models/` or `internal/models/` package

```go
type User struct {
    gorm.Model
    Email    string `gorm:"type:varchar(255);uniqueIndex;not null"`
    Name     string `gorm:"type:varchar(255);not null"`
    IsActive bool   `gorm:"default:true"`
    Orders   []Order
}
```

- Use `AutoMigrate` only in development; use a migration tool (goose, golang-migrate) for production
- Use `Preload()` for eager loading associations; apply `Select()` to limit fetched columns
- Use `db.Transaction()` for atomic multi-step operations
- Handle errors from every GORM call — check `result.Error` explicitly
- Use `Scopes()` for reusable query conditions (soft-delete filters, tenant filters)
- Set connection pool parameters: `SetMaxOpenConns`, `SetMaxIdleConns`, `SetConnMaxLifetime`
{{/if}}

{{#if (eq database.orm "diesel")}}
**ORM: Diesel**

- Define schemas using `diesel::table!` macros in `src/schema.rs` (auto-generated by Diesel CLI)
- Define models as structs implementing `Queryable`, `Insertable`, `AsChangeset` derives
- Separate query structs from insert structs for clarity

```rust
// src/models/user.rs
use diesel::prelude::*;
use uuid::Uuid;
use chrono::NaiveDateTime;

#[derive(Queryable, Selectable, Debug)]
#[diesel(table_name = crate::schema::users)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub name: String,
    pub is_active: bool,
    pub created_at: NaiveDateTime,
    pub updated_at: NaiveDateTime,
}

#[derive(Insertable)]
#[diesel(table_name = crate::schema::users)]
pub struct NewUser<'a> {
    pub email: &'a str,
    pub name: &'a str,
}
```

- Use `diesel migration generate <name>` to create migrations; `diesel migration run` to apply
- Use `diesel::r2d2` or `deadpool-diesel` for connection pooling
- Use `diesel::Connection::transaction()` for atomic operations
- Prefer `.select()` with explicit column tuples over returning full rows
- Use `.filter()` and `.find()` for type-safe query construction
- Handle all `QueryResult<T>` errors explicitly
{{/if}}

{{#if (eq database.orm "none")}}
No ORM is configured. Use raw SQL or the database driver directly. Regardless of approach:
- Use parameterized queries — never concatenate user input into SQL strings
- Manage schema changes with a dedicated migration tool
- Use connection pooling in production
- Handle all database errors explicitly
{{/if}}

### Migration Strategy

{{#if (eq database.migrationStrategy "code-first")}}
**Strategy: Code-First Migrations**

- Define the data model in application code (entities, models, schemas)
- Generate migrations automatically from model changes using the ORM's migration tool
- Always review auto-generated migrations before applying — verify column types, indexes, defaults
- Never modify a migration that has been applied to any shared environment (staging, production)
- To fix a mistake in a deployed migration, create a new migration with the correction

**Migration Workflow:**
1. Modify the model/entity/schema in code
2. Generate the migration: `<orm-specific generate command>`
3. Review the generated SQL/migration file
4. Test the migration against a local database with realistic data
5. Commit the migration alongside the model changes
6. Apply in CI/staging before production
{{/if}}

{{#if (eq database.migrationStrategy "db-first")}}
**Strategy: Database-First**

- Design the schema directly in the database or using SQL DDL scripts
- Generate or update application models from the database schema
- Store DDL scripts in `db/migrations/` with sequential numbering
- Use a schema comparison tool to detect drift between database and code models

**Migration Workflow:**
1. Write the DDL migration script in SQL
2. Review with a DBA or peer for correctness, performance, and backward compatibility
3. Apply to a test database and verify with integration tests
4. Regenerate application models from the updated schema
5. Commit the migration script and updated models together
6. Apply to staging, then production
{{/if}}

{{#if (eq database.migrationStrategy "manual")}}
**Strategy: Manual Migrations**

- Write all migration scripts by hand in SQL
- Store migration files in `db/migrations/` with a timestamp or sequential prefix:
  ```
  db/migrations/
    20240115_001_create_users_table.sql
    20240115_002_create_orders_table.sql
    20240120_001_add_email_index_to_users.sql
  ```
- Use a lightweight migration runner (Flyway, golang-migrate, dbmate, Alembic in SQL mode)
- Each migration file must be idempotent or wrapped in a transaction
- Include both `up` and `down` scripts for every migration
- Test migrations against a copy of production data before applying

**Migration Rules:**
- Every schema change goes through a migration — no ad hoc ALTER TABLE in production
- Large data migrations should run as background jobs, not inline with schema changes
- Avoid locking operations on large tables (add columns with defaults, create indexes concurrently)
{{/if}}

**General Migration Rules:**
- Migrations are versioned and immutable once deployed — never edit an applied migration
- Run migrations in CI against a test database to catch errors before they reach staging
- Keep migrations backward-compatible: the application's previous version should still work after migration
- For zero-downtime deployments, use the expand-and-contract pattern:
  1. **Expand**: Add the new column/table (nullable, with defaults)
  2. **Migrate**: Backfill data, update application code to use the new structure
  3. **Contract**: Remove the old column/table in a subsequent release
{{#if isEnterprise}}
- Require DBA or senior engineer review for migrations affecting large tables or production data
- Maintain a migration runbook documenting rollback procedures for each migration
{{/if}}

### Naming Conventions

{{#if (eq database.namingConvention "snake_case")}}
- **Tables**: plural `snake_case` — `users`, `order_items`, `product_categories`
- **Columns**: `snake_case` — `first_name`, `created_at`, `is_active`
- **Primary keys**: `id` (single column) or `<table_singular>_id` for clarity in joins
- **Foreign keys**: `<referenced_table_singular>_id` — `user_id`, `order_id`
- **Indexes**: `idx_<table>_<columns>` — `idx_users_email`, `idx_orders_user_id_status`
- **Unique constraints**: `uq_<table>_<columns>` — `uq_users_email`
- **Enums / types**: `snake_case` — `order_status`, `payment_method`
{{/if}}

{{#if (eq database.namingConvention "camelCase")}}
- **Tables**: plural `camelCase` — `users`, `orderItems`, `productCategories`
- **Columns**: `camelCase` — `firstName`, `createdAt`, `isActive`
- **Primary keys**: `id`
- **Foreign keys**: `<referencedTable>Id` — `userId`, `orderId`
- **Indexes**: `idx_<table>_<columns>` — `idx_users_email`
- **Unique constraints**: `uq_<table>_<columns>` — `uq_users_email`
{{/if}}

{{#if (eq database.namingConvention "PascalCase")}}
- **Tables**: plural `PascalCase` — `Users`, `OrderItems`, `ProductCategories`
- **Columns**: `PascalCase` — `FirstName`, `CreatedAt`, `IsActive`
- **Primary keys**: `Id`
- **Foreign keys**: `<ReferencedTable>Id` — `UserId`, `OrderId`
- **Indexes**: `IX_<Table>_<Columns>` — `IX_Users_Email`
- **Unique constraints**: `UQ_<Table>_<Columns>` — `UQ_Users_Email`
{{/if}}

**General Naming Rules:**
- Be consistent — pick one convention and apply it everywhere in the database
- Use descriptive names that reflect business concepts, not technical jargon
- Avoid reserved words as identifiers; if unavoidable, quote them
- Boolean columns should read as questions: `is_active`, `has_verified_email`, `can_edit`
- Timestamp columns should indicate what happened: `created_at`, `updated_at`, `deleted_at`, `published_at`

### Indexing Best Practices

- Create indexes for all foreign key columns — most databases do not index them automatically
- Create indexes for columns used in `WHERE`, `ORDER BY`, and `JOIN` clauses
- Use composite indexes with the most selective column first (leftmost prefix rule)
- Use partial indexes for frequently filtered subsets (e.g., `WHERE is_active = true`)
- Use unique indexes to enforce uniqueness at the database level (not just application level)
{{#if (oneOf infrastructure "postgresql" "postgres")}}
- Use `CREATE INDEX CONCURRENTLY` in production to avoid table locks
- Use GIN indexes for JSONB columns and full-text search
- Use `EXPLAIN ANALYZE` to verify query plans use the expected indexes
{{/if}}
- Avoid over-indexing — each index adds write overhead and storage cost
- Review slow query logs periodically and add indexes for the most impactful queries
- Remove unused indexes — they consume resources without benefit

### Connection Pooling

- Always use connection pooling in production — direct connections per request do not scale
{{#if (oneOf database.orm "drizzle" "prisma" "typeorm" "sequelize")}}
- Configure the pool size based on the deployment: `pool_size = (num_cores * 2) + disk_spindles` as a starting point
- Set reasonable timeouts: connection timeout (5s), idle timeout (10min), max lifetime (30min)
{{/if}}
{{#if (oneOf database.orm "prisma")}}
- Prisma manages its own connection pool; configure via `DATABASE_URL` parameters: `?connection_limit=10&pool_timeout=10`
- For serverless environments, use Prisma Accelerate or PgBouncer to manage connections externally
{{/if}}
{{#if (oneOf database.orm "sqlalchemy")}}
- Configure pool via `create_engine`: `pool_size`, `max_overflow`, `pool_timeout`, `pool_recycle`
- Use `NullPool` for serverless or short-lived processes; connection pooling for long-lived servers
{{/if}}
{{#if (oneOf database.orm "gorm")}}
- Configure via `db.DB()`: `SetMaxOpenConns(25)`, `SetMaxIdleConns(10)`, `SetConnMaxLifetime(5 * time.Minute)`
{{/if}}
{{#if (oneOf database.orm "diesel")}}
- Use `r2d2` or `deadpool-diesel` for connection pooling; configure `max_size` based on workload
{{/if}}
{{#if (oneOf database.orm "entity-framework")}}
- EF Core uses ADO.NET connection pooling by default; configure via connection string: `Max Pool Size=100;Min Pool Size=5`
- Use `EnableRetryOnFailure()` for transient fault handling
{{/if}}

**General Rules:**
- Set `max_connections` to match the application's concurrency, not higher
- Monitor pool utilization — if the pool is frequently exhausted, scale the pool or optimize queries
- Close or return connections promptly — never hold a connection during external calls or long computations
- Use a connection pool proxy (PgBouncer, ProxySQL) for high-connection environments and serverless
{{#if isEnterprise}}
- Implement read replicas for read-heavy workloads; route writes to the primary
- Monitor replication lag and route time-sensitive reads to the primary when needed
{{/if}}

### General Database Principles

- Every table should have a primary key — prefer UUIDs for distributed systems, auto-increment for simpler setups
- Include `created_at` and `updated_at` timestamps on every table
- Use soft deletes (`deleted_at` column) only when required by business rules; prefer hard deletes otherwise
- Enforce data integrity at the database level: NOT NULL, UNIQUE, FOREIGN KEY, CHECK constraints
- Never store derived data that can be computed from existing data (unless for performance, documented as such)
- Keep transactions short — lock only what is needed, for as little time as possible
- Log slow queries and review them weekly; set a slow query threshold (e.g., 200ms)

{{else}}
### Database Defaults

- Use `snake_case` for all database identifiers (tables, columns, indexes)
- Include `id`, `created_at`, and `updated_at` on every table
- Create indexes for foreign keys and frequently queried columns
- Use parameterized queries — never concatenate user input into SQL
- Manage schema changes with versioned, immutable migrations
- Use connection pooling in production
- Keep transactions short; enforce data integrity at the database level
- Log and review slow queries regularly
{{/if}}
