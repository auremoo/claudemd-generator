---
id: error-handling
name: Error Handling
category: architecture
order: 70
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: pattern
    type: enum
    enumValues: ["result-type", "exceptions", "error-codes", "hybrid"]
    default: "exceptions"
    description: "Primary error handling pattern"
  - name: businessCodes
    type: boolean
    default: false
    description: "Use a structured catalog of business error codes"
  - name: retryPolicy
    type: boolean
    default: false
    description: "Include retry policy configuration"
  - name: errorBoundaries
    type: boolean
    default: false
    description: "Include React/frontend error boundaries"
---

## Error Handling

{{#if errorHandling}}
### Error Handling Pattern

{{#if (eq errorHandling.pattern "result-type")}}
Use the **Result type pattern** — represent success and failure as explicit return values instead of throwing exceptions.

{{#if (eq language "typescript")}}
```typescript
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

// Usage
function parseOrderAmount(input: string): Result<number, ValidationError> {
  const amount = Number(input);
  if (isNaN(amount) || amount <= 0) {
    return err(new ValidationError('INVALID_AMOUNT', 'Amount must be a positive number'));
  }
  return ok(amount);
}

// Caller must handle both cases
const result = parseOrderAmount(rawInput);
if (!result.ok) {
  logger.warn('Invalid order amount', { error: result.error });
  return sendError(res, result.error);
}
const amount = result.value; // TypeScript narrows the type
```
{{/if}}
{{#if (eq language "rust")}}
Use Rust's built-in `Result<T, E>` type with custom error enums:

```rust
use thiserror::Error;

#[derive(Debug, Error)]
pub enum OrderError {
    #[error("Invalid amount: {0}")]
    InvalidAmount(String),
    #[error("Order not found: {id}")]
    NotFound { id: String },
    #[error("Payment failed")]
    PaymentFailed(#[from] PaymentError),
}

fn process_order(id: &str) -> Result<Order, OrderError> {
    let order = find_order(id).ok_or(OrderError::NotFound { id: id.to_string() })?;
    validate_amount(order.amount)?;
    Ok(order)
}
```

- Use `thiserror` for library error types and `anyhow` for application-level error propagation
- Use the `?` operator for ergonomic error propagation — avoid manual `match` when the error is simply forwarded
- Define one error enum per module/domain boundary
{{/if}}
{{#if (eq language "go")}}
Use Go's idiomatic error return pattern with typed errors:

```go
type OrderError struct {
    Code    string
    Message string
    Err     error
}

func (e *OrderError) Error() string { return e.Message }
func (e *OrderError) Unwrap() error { return e.Err }

func ProcessOrder(id string) (*Order, error) {
    order, err := findOrder(id)
    if err != nil {
        return nil, &OrderError{Code: "ORDER_NOT_FOUND", Message: "order not found", Err: err}
    }
    return order, nil
}
```

- Always check returned errors — never use `_` to discard errors unless explicitly documented
- Use `errors.Is()` and `errors.As()` for error inspection, not type assertions
- Wrap errors with context using `fmt.Errorf("processing order %s: %w", id, err)` to preserve the chain
- Define sentinel errors for well-known conditions: `var ErrNotFound = errors.New("not found")`
{{/if}}
{{#if (oneOf language "csharp" "java" "kotlin" "python" "ruby" "php" "swift")}}
Implement a Result/Either type (or use an established library) to make error paths explicit in the type system:

- Functions that can fail should return a Result type instead of throwing exceptions
- Reserve exceptions for truly exceptional, unrecoverable situations (out of memory, stack overflow)
- The caller must explicitly handle the error case before accessing the success value
{{/if}}

**When to use Result vs. exceptions:**
- Use Result types for **expected failures**: validation errors, not-found, business rule violations, parsing failures
- Use exceptions (or panics) only for **unexpected failures**: null reference, index out of bounds, broken invariants, infrastructure failures
{{/if}}

{{#if (eq errorHandling.pattern "exceptions")}}
Use **structured exceptions** with a well-defined exception hierarchy.

{{#if (oneOf language "typescript" "python" "ruby" "php")}}
**Exception hierarchy:**
```
AppError (base)
├── ValidationError        — input validation failures
├── NotFoundError          — requested resource does not exist
├── ConflictError          — state conflict (duplicate, concurrent modification)
├── AuthenticationError    — identity verification failure
├── AuthorizationError     — insufficient permissions
├── ExternalServiceError   — third-party service failure
└── InternalError          — unexpected internal failure
```

Each custom exception class must include:
- A machine-readable error code (e.g., `VALIDATION_FAILED`, `ORDER_NOT_FOUND`)
- A human-readable message suitable for logging
- Optional: the original cause/inner exception for wrapping
{{/if}}

{{#if (oneOf language "csharp" "java" "kotlin")}}
**Exception hierarchy:**
- Define a base `AppException` extending `Exception` (C#) or `RuntimeException` (Java/Kotlin)
- Create domain-specific subclasses: `ValidationException`, `NotFoundException`, `ConflictException`, `AuthorizationException`
- Include a structured error code, message, and optional inner exception in every custom exception
- Use checked exceptions (Java) only for recoverable I/O operations — prefer unchecked exceptions for domain errors
{{/if}}

{{#if (eq language "swift")}}
Define error types conforming to `Error` protocol with associated values:

```swift
enum OrderError: Error, LocalizedError {
    case notFound(id: String)
    case invalidAmount(amount: Decimal)
    case paymentFailed(reason: String)

    var errorDescription: String? {
        switch self {
        case .notFound(let id): return "Order \(id) not found"
        case .invalidAmount(let amount): return "Invalid amount: \(amount)"
        case .paymentFailed(let reason): return "Payment failed: \(reason)"
        }
    }
}
```
{{/if}}

**Rules:**
- Catch exceptions at well-defined boundaries (API handler, message consumer, job runner) — not at every call site
- Never catch generic `Exception`/`Error` unless at the top-level boundary for logging and response formatting
- Never swallow exceptions silently — always log or rethrow
- Include context when rethrowing: wrap the original exception as the cause/inner exception
- Avoid using exceptions for control flow (e.g., do not throw to signal "not found" if it is a normal query result)
{{/if}}

{{#if (eq errorHandling.pattern "error-codes")}}
Use **numeric/string error codes** as the primary error signaling mechanism.

**Error code format:** `{DOMAIN}_{CATEGORY}_{SPECIFIC}`

Examples:
- `AUTH_VALIDATION_EMAIL_INVALID` — authentication domain, validation failure, invalid email
- `ORDER_CONFLICT_ALREADY_SHIPPED` — order domain, conflict, item already shipped
- `PAYMENT_EXTERNAL_GATEWAY_TIMEOUT` — payment domain, external service, gateway timeout

**Rules:**
- Every error code must be unique across the entire codebase
- Document all error codes in a centralized error code registry (see Business Error Codes below)
- Error codes are stable — once published, never change or reuse a code for a different meaning
- Functions return an error code along with a human-readable message and optional metadata
- Map error codes to appropriate HTTP status codes (or transport-level equivalents) at the API boundary
{{/if}}

{{#if (eq errorHandling.pattern "hybrid")}}
Use a **hybrid approach**: Result types for domain/business logic, exceptions for infrastructure and unexpected failures.

**Domain layer (business logic):**
- Return Result/Either types for all operations that can fail due to business rules
- Validation, authorization checks, and business rule enforcement return Results
- The domain layer never throws exceptions

**Infrastructure layer (I/O, external services):**
- Use exceptions for infrastructure failures (database connection lost, HTTP timeout, file not found)
- Catch infrastructure exceptions at the boundary between infrastructure and domain layers
- Convert infrastructure exceptions to domain Result types at the boundary

**API/Presentation layer:**
- Catch both unhandled exceptions and failed Results at the API handler level
- Transform all errors into a consistent API error response format
- Log unexpected exceptions with full stack traces; log expected business errors at WARN or INFO level

This separation ensures that business logic is pure and testable (no exception handling needed in tests) while infrastructure failures are handled with familiar exception patterns.
{{/if}}

### API Error Response Format

{{#if (oneOf projectType "api" "webapp" "microservices")}}
Return errors in a consistent JSON format across all API endpoints:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The request contains invalid data",
    "details": [
      {
        "field": "email",
        "code": "INVALID_FORMAT",
        "message": "Must be a valid email address"
      },
      {
        "field": "age",
        "code": "OUT_OF_RANGE",
        "message": "Must be between 18 and 120"
      }
    ],
    "requestId": "req-abc-123"
  }
}
```

**HTTP status code mapping:**
| Error Type | HTTP Status | When to Use |
|-----------|-------------|-------------|
| Validation error | 400 | Request body or query params fail validation |
| Authentication failure | 401 | Missing, expired, or invalid credentials |
| Authorization failure | 403 | Valid identity but insufficient permissions |
| Resource not found | 404 | Requested entity does not exist |
| Conflict | 409 | Duplicate creation, concurrent modification, state conflict |
| Rate limit exceeded | 429 | Client has exceeded request rate limits |
| Internal server error | 500 | Unexpected failures (bugs, unhandled exceptions) |
| Service unavailable | 503 | Downstream dependency failure, maintenance mode |

**Rules:**
- Always include a machine-readable `code` and a human-readable `message`
- Include `requestId` (correlation ID) in every error response for debugging
- For validation errors, include a `details` array with per-field errors
- Never expose stack traces, internal file paths, or database error details in API responses
{{#if isEnterprise}}
- Localize error messages based on the `Accept-Language` header when i18n is enabled
{{/if}}
{{#if (eq domain "fintech")}}
- Never include account numbers, transaction details, or financial data in error messages
{{/if}}
{{/if}}

{{#if errorHandling.businessCodes}}
### Business Error Codes Catalog

Maintain a centralized, versioned catalog of all business error codes:

**Catalog structure:**
```
ERROR_CODE              | HTTP | Description                                   | Resolution
------------------------|------|-----------------------------------------------|---------------------------
AUTH_INVALID_CREDENTIALS| 401  | Email or password is incorrect                | Verify credentials
AUTH_ACCOUNT_LOCKED     | 403  | Account locked after too many failed attempts | Wait 30 min or contact support
AUTH_TOKEN_EXPIRED      | 401  | Authentication token has expired              | Re-authenticate
ORDER_NOT_FOUND         | 404  | Order with given ID does not exist            | Verify order ID
ORDER_ALREADY_CANCELLED | 409  | Cannot modify a cancelled order               | Create a new order
PAYMENT_INSUFFICIENT    | 422  | Insufficient funds for transaction            | Use a different payment method
PAYMENT_GATEWAY_ERROR   | 502  | Payment provider returned an error            | Retry or contact support
RATE_LIMIT_EXCEEDED     | 429  | Too many requests                             | Wait and retry with backoff
```

**Rules:**
- Every error code must have: code, HTTP status, description, and suggested resolution
- Error codes are immutable once published in a release — never change the meaning of an existing code
- Deprecate old codes (mark as deprecated, keep in catalog) rather than removing them
- Prefix codes by domain/feature for namespacing
- Include the error catalog in API documentation so consumers can programmatically handle specific error codes
- Review and update the catalog as part of the PR process when new error conditions are added
{{/if}}

{{#if errorHandling.retryPolicy}}
### Retry Policy

Implement retry logic for transient failures when calling external services, databases, or message queues.

**Retry configuration:**
| Parameter | Default | Description |
|-----------|---------|-------------|
| Max retries | 3 | Maximum number of retry attempts |
| Initial delay | 200ms | Delay before the first retry |
| Backoff multiplier | 2 | Exponential backoff factor |
| Max delay | 10s | Maximum delay between retries |
| Jitter | +/- 25% | Random jitter to prevent thundering herd |

**Retryable vs. non-retryable errors:**

| Retry | Error Type | Examples |
|-------|-----------|----------|
| Yes | Transient network | Connection timeout, DNS failure, TCP reset |
| Yes | Rate limiting | HTTP 429 (respect `Retry-After` header) |
| Yes | Server overload | HTTP 503 |
| Yes | Temporary unavailable | Database connection pool exhausted |
| No | Client error | HTTP 400, 401, 403, 404, 409, 422 |
| No | Business logic failure | Validation error, insufficient funds |
| No | Permanent failure | HTTP 501, configuration error |

{{#if (oneOf language "typescript")}}
```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  options: { maxRetries: number; initialDelay: number; backoffMultiplier: number }
): Promise<T> {
  let lastError: Error;
  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (!isRetryable(error) || attempt === options.maxRetries) throw lastError;
      const delay = options.initialDelay * Math.pow(options.backoffMultiplier, attempt);
      const jitter = delay * (0.75 + Math.random() * 0.5);
      await sleep(jitter);
    }
  }
  throw lastError!;
}
```
{{/if}}
{{#if (eq language "csharp")}}
- Use **Polly** for retry policies, circuit breakers, and timeout handling
- Configure retry policies in the DI container using `AddPolicyHandler` or `AddResilienceHandler`
- Combine retry with circuit breaker: after N consecutive failures, trip the circuit and fail fast
{{/if}}
{{#if (oneOf language "java" "kotlin")}}
- Use **Resilience4j** for retry, circuit breaker, rate limiting, and bulkhead patterns
- Configure via annotations (`@Retry`, `@CircuitBreaker`) or programmatic API
- Publish retry metrics to the observability stack
{{/if}}
{{#if (eq language "go")}}
- Implement retry as a middleware function or use a library like `cenkalti/backoff`
- Pass `context.Context` to respect cancellation and deadlines during retries
{{/if}}

**Rules:**
- Always use exponential backoff with jitter — never retry at fixed intervals
- Set a total timeout that caps the cumulative time spent retrying (e.g., 30 seconds total)
- Log each retry attempt at WARN level with the attempt number and delay
- Emit metrics for retry counts and final outcomes (success after retry, exhausted retries)
- Implement circuit breakers alongside retries: after repeated failures, stop retrying and fail fast for a cooldown period
{{/if}}

{{#if errorHandling.errorBoundaries}}
### Error Boundaries

{{#if (oneOf framework "react" "nextjs")}}
Implement React Error Boundaries to catch rendering errors and prevent full-page crashes.

**Component Error Boundary:**
```tsx
class ErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error('React render error', { error, componentStack: errorInfo.componentStack });
    // Report to error tracking service (Sentry, Datadog, etc.)
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
```

**Error boundary placement strategy:**
1. **Root level**: catches any unhandled render error, shows a generic "Something went wrong" page
2. **Route/page level**: catches errors within a page, allows navigation to other pages to still work
3. **Feature level**: wraps individual widgets or data-fetching sections, shows localized fallback UI

**Rules:**
- Every route must be wrapped in an error boundary (or use Next.js `error.tsx` convention)
- Error boundaries do **not** catch errors in event handlers, async code, or server-side rendering — handle those separately
- Provide a "Try again" button in the fallback UI that resets the error boundary state
- Report all caught errors to the error tracking service with component stack traces
- Show user-friendly messages in fallback UI — never show raw error messages or stack traces
{{#if (eq framework "nextjs")}}
- Use `error.tsx` files in the App Router for route-level error boundaries
- Use `global-error.tsx` for the root error boundary
- Use `not-found.tsx` for 404 pages
{{/if}}
{{/if}}

{{#if (eq framework "angular")}}
Implement Angular's `ErrorHandler` for global error handling:

- Create a custom `ErrorHandler` service to catch unhandled errors globally
- Log errors and report to the error tracking service
- Show a user-friendly error notification via a centralized error display service
- For component-level error handling, use structural directives or wrapper components that catch errors in child components
{{/if}}

{{#if (eq framework "vue")}}
Use Vue's error handling mechanisms:

- Set `app.config.errorHandler` for global unhandled errors
- Use `onErrorCaptured` lifecycle hook for component-tree error boundaries
- Implement a wrapper component that provides fallback UI on render errors
- Report all captured errors to the error tracking service
{{/if}}

{{#if (eq framework "svelte")}}
Use Svelte's `<svelte:boundary>` (Svelte 5+) or `handleError` hook in SvelteKit:

- Implement `+error.svelte` pages for route-level error handling
- Use the `handleError` hook in `hooks.server.ts` for server-side error processing
- Report errors to the error tracking service
{{/if}}
{{/if}}

### Error Handling Best Practices

- **Fail fast**: validate inputs at the boundary (API handler, form submission) before passing to business logic
- **Be specific**: catch specific error types, not generic `Error` or `Exception` — broad catches mask bugs
- **Add context**: when propagating errors, add information about what operation was being performed
- **Log once**: log the error at the point where it is handled, not at every level it passes through
- **User-facing messages**: never expose internal error details, stack traces, or database errors to end users
{{#if (oneOf projectType "api" "webapp" "microservices")}}
- **Global error handler**: implement a top-level error handler middleware that catches unhandled errors, logs them, and returns a standardized error response
{{/if}}
{{#if isEnterprise}}
- **Error tracking**: integrate with an error tracking service (Sentry, Datadog, Bugsnag) to aggregate, deduplicate, and alert on production errors
- **Error budgets**: define error rate SLOs (e.g., < 0.1% 5xx error rate) and alert when approaching the budget
{{/if}}

{{else}}
### Error Handling Defaults

- Use the language's idiomatic error handling pattern (exceptions, Result types, or error returns)
- Define a consistent error response format for APIs with machine-readable codes and human-readable messages
- Never expose internal error details or stack traces to end users
- Catch errors at well-defined boundaries — do not catch and rethrow at every level
- Log errors with full context (operation, input data summary, stack trace) at the handling point
- Validate inputs at the entry point and fail fast with descriptive error messages
- Implement a global error handler as a safety net for unhandled exceptions
{{/if}}
