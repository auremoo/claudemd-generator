---
id: logging
name: Logging & Observability
category: operations
order: 50
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: level
    type: enum
    enumValues: ["structured", "simple", "json"]
    default: "structured"
    description: "Logging output format"
  - name: auditTrail
    type: boolean
    default: false
    description: "Enable audit trail logging for sensitive operations"
  - name: piiRedaction
    type: boolean
    default: false
    description: "Enable automatic PII redaction in logs"
  - name: framework
    type: enum
    enumValues: ["pino", "winston", "serilog", "log4j", "slog", "tracing", "none"]
    default: "none"
    description: "Logging framework to use"
---

## Logging & Observability

{{#if logging}}
### Logging Framework

{{#if (eq logging.framework "pino")}}
Use **Pino** as the logging framework. Pino is chosen for its low-overhead, high-performance JSON logging.

```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
{{#if (eq logging.level "structured")}}
  formatters: {
    level(label) {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
{{/if}}
{{#if (eq logging.level "simple")}}
  transport: {
    target: 'pino-pretty',
    options: { colorize: process.env.NODE_ENV !== 'production' },
  },
{{/if}}
{{#if logging.piiRedaction}}
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'body.password', 'body.email', 'body.ssn', 'body.creditCard', '*.token'],
    censor: '[REDACTED]',
  },
{{/if}}
});
```

- Create child loggers with contextual metadata: `logger.child({ requestId, userId })`
- Never use `console.log` — always use the Pino logger instance
- In tests, set log level to `silent` unless explicitly debugging
{{/if}}

{{#if (eq logging.framework "winston")}}
Use **Winston** as the logging framework with transport-based output routing.

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
{{#if (eq logging.level "json")}}
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
{{/if}}
{{#if (eq logging.level "structured")}}
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] }),
    winston.format.json(),
  ),
{{/if}}
{{#if (eq logging.level "simple")}}
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.simple(),
  ),
{{/if}}
  transports: [
    new winston.transports.Console(),
  ],
});
```

- Use metadata objects for structured context: `logger.info('User action', { userId, action })`
- Configure separate transports for error-level logs in production
- Never use `console.log` — always use the Winston logger instance
{{/if}}

{{#if (eq logging.framework "serilog")}}
Use **Serilog** as the logging framework with structured event data.

```csharp
Log.Logger = new LoggerConfiguration()
{{#if (eq logging.level "json")}}
    .WriteTo.Console(new JsonFormatter())
{{else}}
    .WriteTo.Console()
{{/if}}
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithEnvironmentName()
{{#if logging.piiRedaction}}
    .Destructure.ByTransforming<UserDto>(u => new { u.Id, Email = "***", u.Role })
{{/if}}
    .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
    .CreateLogger();
```

- Use structured logging with message templates: `Log.Information("Order {OrderId} placed by {UserId}", orderId, userId)`
- Never use string interpolation in log messages — always use Serilog message templates
- Push properties into `LogContext` for request-scoped correlation
{{/if}}

{{#if (eq logging.framework "log4j")}}
Use **Log4j 2** (or SLF4J with Log4j backend) as the logging framework.

- Configure via `log4j2.xml` or `log4j2.yaml` in resources
{{#if (eq logging.level "json")}}
- Use `JsonTemplateLayout` for JSON output in production
{{else}}
- Use `PatternLayout` with `%d{ISO8601} [%t] %-5level %logger{36} - %msg%n`
{{/if}}
- Use MDC (Mapped Diagnostic Context) for request-scoped data: `MDC.put("requestId", requestId)`
- Use parameterized messages: `logger.info("Processing order {}", orderId)` — never concatenate strings
- Set appropriate log levels per package in configuration to reduce noise
{{/if}}

{{#if (eq logging.framework "slog")}}
Use the standard library **slog** package for structured logging.

```go
{{#if (eq logging.level "json")}}
logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
    Level: slog.LevelInfo,
}))
{{else}}
logger := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
    Level: slog.LevelInfo,
}))
{{/if}}
slog.SetDefault(logger)
```

- Always use structured key-value pairs: `slog.Info("request handled", "method", r.Method, "path", r.URL.Path, "duration", elapsed)`
- Create child loggers with `logger.With("service", "auth")` for component-scoped context
- Pass logger via context using `slog.NewLogLogger` or middleware injection
- Never use `fmt.Println` or `log.Println` for application logging
{{/if}}

{{#if (eq logging.framework "tracing")}}
Use the **tracing** crate for structured, span-based instrumentation.

```rust
use tracing::{info, warn, error, instrument, Level};
use tracing_subscriber::{fmt, EnvFilter};

fn init_tracing() {
    let subscriber = fmt::Subscriber::builder()
        .with_env_filter(EnvFilter::from_default_env())
{{#if (eq logging.level "json")}}
        .json()
{{/if}}
        .with_target(true)
        .with_thread_ids(true)
        .with_file(true)
        .with_line_number(true)
        .finish();
    tracing::subscriber::set_global_default(subscriber).unwrap();
}
```

- Use `#[instrument]` attribute on functions to create automatic spans
- Use structured fields: `info!(user_id = %id, action = "login", "User authenticated")`
- Prefer `tracing::Span` for cross-async-boundary correlation
- Never use `println!` or `eprintln!` for application logging
{{/if}}

{{#if (eq logging.framework "none")}}
Use the standard logging facility available for the project language. Ensure all log output follows a consistent format across the codebase.
{{/if}}

### Log Levels

Use log levels consistently across the entire codebase:

| Level | Usage |
|-------|-------|
| **ERROR** | Unrecoverable failures requiring immediate attention (failed payments, data corruption, service outages) |
| **WARN** | Recoverable issues that may need investigation (deprecated API usage, fallback behavior triggered, approaching rate limits) |
| **INFO** | Significant business events and state transitions (user registered, order completed, deployment started) |
| **DEBUG** | Detailed diagnostic information for troubleshooting (query parameters, cache hit/miss, parsed configuration) |
| **TRACE** | Granular execution flow (function entry/exit, loop iterations) — never enable in production |

- Production environments: set minimum level to **INFO**
- Staging environments: set minimum level to **DEBUG**
- Never log at ERROR level for expected conditions (e.g., user input validation failures are WARN at most)

### Logging Format

{{#if (eq logging.level "structured")}}
All log entries must include these fields in structured format:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "info",
  "message": "Order processed",
  "service": "order-service",
  "traceId": "abc-123-def",
  "spanId": "span-456",
  "context": {
    "orderId": "ORD-789",
    "userId": "USR-012",
    "duration_ms": 145
  }
}
```

- Always include `timestamp`, `level`, `message`, and `service` fields
- Include `traceId` and `spanId` for distributed tracing correlation
- Place business-specific data in a `context` or `metadata` nested object
- Use consistent field naming (camelCase) across all services
{{/if}}

{{#if (eq logging.level "json")}}
Output all logs as single-line JSON for machine parsing:

- One JSON object per line — no multi-line log entries
- Include at minimum: `timestamp`, `level`, `msg`, `service`
- Attach correlation IDs to every log entry for request tracing
- Ensure JSON output is valid — never mix plain text and JSON in the same stream
{{/if}}

{{#if (eq logging.level "simple")}}
Use human-readable plain text format for development:

```
[2024-01-15 10:30:00] INFO  order-service: Order processed (orderId=ORD-789, duration=145ms)
```

- Keep messages concise and scannable
- Include key contextual data inline using `key=value` pairs
- Use consistent timestamp format across all services
- For production, consider switching to structured or JSON format for log aggregation
{{/if}}

### What to Log

**Always log:**
- Application startup and shutdown events with configuration summary
- Authentication events (login, logout, failed attempts, token refresh)
- Authorization failures (access denied, insufficient permissions)
- External service calls with duration (API calls, database queries over threshold, queue operations)
- Business-critical state transitions (order placed, payment processed, subscription changed)
- Unhandled errors and exceptions with full stack traces

**Never log:**
- Passwords, tokens, API keys, or secrets (even partially)
- Full credit card numbers, SSNs, or government IDs
- Raw request/response bodies containing user data in production
- Health check endpoints at INFO level (use DEBUG or suppress entirely)
- Successful routine operations at a rate that creates noise (e.g., every cache hit)

{{#if logging.piiRedaction}}
### PII Redaction

All Personally Identifiable Information (PII) must be redacted before writing to logs:

- **Email addresses**: mask as `j***@example.com` or replace entirely with `[REDACTED_EMAIL]`
- **Phone numbers**: mask all but last 4 digits: `***-***-1234`
- **IP addresses**: mask the last octet: `192.168.1.***`
- **Names**: replace with `[REDACTED_NAME]` in log output
- **Financial data**: never log card numbers, bank accounts, or transaction amounts with identifying info

Implementation approach:
{{#if (oneOf logging.framework "pino" "winston")}}
- Configure redaction at the logger level using the framework's built-in redaction paths
- Add custom serializers that automatically strip PII fields from logged objects
- Maintain a centralized redaction configuration that all services reference
{{/if}}
{{#if (eq logging.framework "serilog")}}
- Use Serilog destructuring policies to sanitize sensitive types
- Apply `[NotLogged]` attributes to sensitive model properties
- Register custom `IDestructuringPolicy` implementations for domain types containing PII
{{/if}}
{{#if (oneOf logging.framework "log4j" "slog" "tracing" "none")}}
- Implement a centralized sanitization utility that strips PII from objects before logging
- Create wrapper types or logging helpers that enforce redaction automatically
- Review log output regularly to catch accidental PII leakage
{{/if}}

{{#if (eq domain "health")}}
**HIPAA Compliance**: PHI (Protected Health Information) must never appear in application logs. This includes diagnoses, treatment plans, medication lists, lab results, and any data linkable to a patient identity. Implement allow-lists rather than deny-lists for loggable fields.
{{/if}}
{{#if (eq domain "fintech")}}
**PCI DSS Compliance**: Cardholder data must never be logged. Primary Account Numbers (PAN) must not appear even in masked form in logs. Implement field-level encryption for any financial identifiers that must be referenced in log correlation.
{{/if}}
{{/if}}

{{#if logging.auditTrail}}
### Audit Trail

Maintain an immutable audit log for all security-sensitive and compliance-relevant operations:

**Events to audit:**
- User authentication (login, logout, failed attempts, MFA events)
- Authorization changes (role assignments, permission grants/revocations)
- Data access to sensitive records (who accessed what, when)
- Data modifications (create, update, delete of business-critical entities)
- Configuration changes (system settings, feature flags, environment variables)
- Administrative actions (user management, system overrides, bulk operations)
{{#if (eq domain "fintech")}}
- All financial transactions (transfers, payments, refunds, adjustments)
- Account lifecycle events (creation, closure, suspension, reactivation)
- Regulatory report generation and submission
{{/if}}
{{#if (eq domain "health")}}
- Patient record access (every view, edit, or export of PHI)
- Consent changes (opt-in, opt-out, consent withdrawal)
- Prescription and treatment order events
{{/if}}
{{#if (eq domain "ecommerce")}}
- Order lifecycle events (placement, modification, cancellation, refund)
- Price changes and discount applications
- Inventory adjustments and stock modifications
{{/if}}

**Audit log entry format:**

```json
{
  "auditId": "uuid-v4",
  "timestamp": "ISO-8601",
  "actor": { "userId": "...", "role": "...", "ipAddress": "..." },
  "action": "ORDER_CREATED",
  "resource": { "type": "Order", "id": "ORD-123" },
  "outcome": "SUCCESS",
  "details": { "before": {}, "after": {} },
  "correlationId": "request-trace-id"
}
```

**Requirements:**
- Audit logs must be **append-only** — never update or delete audit records
- Store audit logs separately from application logs (dedicated table, stream, or service)
- Retain audit logs for the required compliance period (minimum {{#if (oneOf domain "fintech" "health" "government")}}7 years{{else}}1 year{{/if}})
- Audit log writes must not fail silently — alert on write failures
{{#if isEnterprise}}
- Implement tamper detection (hash chaining or digital signatures on audit entries)
- Provide audit log export capability for compliance reviews and legal holds
{{/if}}
{{/if}}

{{#if isEnterprise}}
### Enterprise Observability

- Integrate logs with a centralized log aggregation platform (ELK Stack, Datadog, Splunk, or equivalent)
- Implement distributed tracing with correlation IDs propagated across all service boundaries
- Set up log-based alerting for error rate thresholds and anomaly detection
- Define SLOs for log ingestion latency (logs should be searchable within 60 seconds of emission)
- Establish log retention policies: 30 days hot storage, 90 days warm, 1 year cold/archive
{{/if}}

{{else}}
### Logging Defaults

- Use structured logging with consistent field names across the codebase
- Set log level to INFO in production, DEBUG in development
- Never log sensitive data (passwords, tokens, PII)
- Include correlation IDs in all log entries for request tracing
- Log application startup/shutdown, errors, and significant business events
- Use the idiomatic logging library for your language and framework
{{/if}}
