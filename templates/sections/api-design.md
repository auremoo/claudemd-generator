---
id: api-design
name: API Design
category: architecture
order: 40
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: style
    type: enum
    enumValues: ["rest", "graphql", "grpc", "trpc"]
    default: "rest"
    description: "API architectural style"
  - name: versioning
    type: enum
    enumValues: ["url-path", "header", "query-param", "none"]
    default: "url-path"
    description: "API versioning strategy"
  - name: documentation
    type: enum
    enumValues: ["openapi", "graphql-schema", "protobuf", "none"]
    default: "openapi"
    description: "API documentation format"
  - name: errorFormat
    type: enum
    enumValues: ["rfc7807", "custom-json", "graphql-errors"]
    default: "rfc7807"
    description: "Error response format"
---

## API Design

{{#if apiDesign}}
### API Style

{{#if (eq apiDesign.style "rest")}}
**Style: RESTful API**

**Resource Naming:**
- Use plural nouns for resource collections: `/users`, `/orders`, `/products`
- Use hyphens for multi-word resources: `/order-items`, `/user-profiles`
- Nest resources to express relationships: `/users/{userId}/orders`
- Limit nesting to 2 levels maximum — deeper nesting indicates a need for a separate endpoint
- Use lowercase only — URLs are case-sensitive in the spec

**HTTP Methods:**
| Method | Usage | Idempotent | Response |
|--------|-------|------------|----------|
| `GET` | Retrieve resource(s) | Yes | 200 with body |
| `POST` | Create a resource | No | 201 with `Location` header |
| `PUT` | Full replacement of a resource | Yes | 200 with body or 204 |
| `PATCH` | Partial update of a resource | No | 200 with body |
| `DELETE` | Remove a resource | Yes | 204 no body |

**Status Codes:**
- `200 OK` — Successful GET, PUT, PATCH
- `201 Created` — Successful POST; include `Location` header pointing to new resource
- `204 No Content` — Successful DELETE or PUT with no response body
- `400 Bad Request` — Invalid input, validation failure
- `401 Unauthorized` — Missing or invalid authentication
- `403 Forbidden` — Authenticated but insufficient permissions
- `404 Not Found` — Resource does not exist
- `409 Conflict` — State conflict (duplicate, version mismatch)
- `422 Unprocessable Entity` — Syntactically valid but semantically invalid input
- `429 Too Many Requests` — Rate limit exceeded; include `Retry-After` header
- `500 Internal Server Error` — Unexpected server error (never expose internal details)

**Query Parameters:**
- Filtering: `GET /orders?status=pending&created_after=2024-01-01`
- Sorting: `GET /users?sort=created_at:desc,name:asc`
- Field selection: `GET /users?fields=id,name,email`
- Search: `GET /products?q=search+term`

**Pagination:**
- Use cursor-based pagination for large or frequently changing datasets:
  ```
  GET /orders?cursor=abc123&limit=25
  ```
  Response includes `next_cursor` (or null if no more results)
- Use offset-based pagination only for small, stable datasets:
  ```
  GET /products?offset=0&limit=25
  ```
  Response includes `total_count` and pagination metadata
- Always set a maximum `limit` (e.g., 100) and a sensible default (e.g., 25)
- Return pagination metadata in the response body:
  ```json
  {
    "data": [...],
    "pagination": {
      "next_cursor": "abc123",
      "has_more": true
    }
  }
  ```
{{/if}}

{{#if (eq apiDesign.style "graphql")}}
**Style: GraphQL API**

**Schema Design:**
- Design the schema from the client's perspective — not as a mirror of database tables
- Use descriptive type and field names; avoid abbreviations
- Make fields non-nullable by default; use nullable only when absence is semantically meaningful
- Use custom scalar types for domain-specific values: `DateTime`, `Email`, `URL`, `UUID`

**Queries & Mutations:**
- Queries are read operations; mutations are write operations — never modify data in a query resolver
- Name mutations as verb-noun: `createUser`, `updateOrder`, `deleteProduct`
- Return the affected entity from mutations to reduce follow-up queries
- Use input types for mutation arguments: `input CreateUserInput { name: String!, email: Email! }`

**Pagination:**
- Implement Relay-style cursor pagination for all list fields:
  ```graphql
  type UserConnection {
    edges: [UserEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }
  type UserEdge {
    cursor: String!
    node: User!
  }
  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }
  ```
- Accept `first`, `after`, `last`, `before` arguments for pagination

**Performance & Security:**
- Implement query complexity analysis to prevent abuse (limit depth and breadth)
- Set a maximum query depth (e.g., 10 levels) and cost limit
- Use DataLoader pattern to batch and cache database lookups within a single request
- Disable introspection in production unless the API is public
- Implement persisted queries for production clients to avoid arbitrary query execution
- Apply field-level authorization in resolvers; do not rely on type-level checks alone

**Subscriptions:**
- Use subscriptions for real-time features; prefer WebSocket transport
- Keep subscription payloads small — send IDs and let clients refetch if needed
- Implement proper connection lifecycle: connect, subscribe, keep-alive, unsubscribe, disconnect
{{/if}}

{{#if (eq apiDesign.style "grpc")}}
**Style: gRPC API**

**Proto File Organization:**
- Define services and messages in `.proto` files under a `proto/` directory
- Use proto3 syntax for all new definitions
- Organize by domain: `proto/users/v1/users.proto`, `proto/orders/v1/orders.proto`
- Use well-known types from `google/protobuf/` (Timestamp, Duration, Empty, FieldMask, etc.)

**Service Design:**
- Name services as `<Domain>Service`: `UserService`, `OrderService`
- Name RPCs as verb-noun: `GetUser`, `ListOrders`, `CreateProduct`, `DeleteOrder`
- Use specific request/response messages — not generic wrappers
- Every RPC has its own `<RPC>Request` and `<RPC>Response` messages, even if they seem similar

**Message Design:**
- Use `int32`/`int64` for IDs; use `string` for UUIDs
- Use `google.protobuf.Timestamp` for datetimes, not string or int64
- Use `google.protobuf.FieldMask` for partial update requests
- Use `oneof` for mutually exclusive fields
- Use enums with a `_UNSPECIFIED = 0` default value for forward compatibility:
  ```protobuf
  enum OrderStatus {
    ORDER_STATUS_UNSPECIFIED = 0;
    ORDER_STATUS_PENDING = 1;
    ORDER_STATUS_CONFIRMED = 2;
    ORDER_STATUS_SHIPPED = 3;
  }
  ```

**Patterns:**
- **Unary RPC**: Standard request-response; use for most operations
- **Server streaming**: Use for large result sets or real-time updates
- **Client streaming**: Use for bulk uploads or aggregation
- **Bidirectional streaming**: Use for real-time bidirectional communication
- Implement proper deadline/timeout propagation; always set deadlines on clients
- Use gRPC interceptors for cross-cutting concerns (auth, logging, tracing)
- Return standard gRPC status codes with detailed error messages

**Pagination:**
- Use token-based pagination for List RPCs:
  ```protobuf
  message ListOrdersRequest {
    int32 page_size = 1;
    string page_token = 2;
  }
  message ListOrdersResponse {
    repeated Order orders = 1;
    string next_page_token = 2;
  }
  ```
{{/if}}

{{#if (eq apiDesign.style "trpc")}}
**Style: tRPC**

**Router Organization:**
- Define routers by domain: `userRouter`, `orderRouter`, `productRouter`
- Merge into an `appRouter` exported from `src/server/routers/index.ts`
- Use `query` for read operations and `mutation` for write operations
- Keep router files focused — split large routers into sub-routers

**Procedures:**
- Define input validation with Zod schemas on every procedure
- Return typed objects directly — tRPC infers the types for the client
- Use `middleware` for cross-cutting concerns (authentication, logging, rate limiting)
- Name procedures descriptively: `getById`, `list`, `create`, `update`, `delete`

```typescript
export const userRouter = router({
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.user.findUniqueOrThrow({ where: { id: input.id } });
    }),

  create: protectedProcedure
    .input(createUserSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.db.user.create({ data: input });
    }),
});
```

**Type Safety:**
- Export the `AppRouter` type for the client to consume
- Use the tRPC client hooks (`useQuery`, `useMutation`) for React integration
- Leverage the inferred types — do not duplicate type definitions on the client
- Use `transformer: superjson` for transparent Date, Map, Set serialization

**Error Handling:**
- Use `TRPCError` with appropriate codes: `NOT_FOUND`, `UNAUTHORIZED`, `BAD_REQUEST`, `FORBIDDEN`, `INTERNAL_SERVER_ERROR`
- Include a human-readable `message` in all error responses
- Client-side: handle errors per-query with `onError` callbacks or React Error Boundaries

**Performance:**
- Use `useUtils` for optimistic updates and cache invalidation
- Implement request batching (enabled by default in the HTTP link)
- Use SSR prefetching for initial page loads in Next.js projects
{{/if}}

### API Versioning

{{#if (eq apiDesign.versioning "url-path")}}
**Strategy: URL Path Versioning**

- Include the version in the URL path: `/api/v1/users`, `/api/v2/users`
- Increment the major version only for breaking changes
- Maintain the previous version for a deprecation period (minimum 6 months)
- Document the deprecation timeline and migration guide for each version transition
- New features and non-breaking additions are added to the current version
- Default to the latest stable version if no version is specified

```
/api/v1/users          # Version 1 (deprecated, sunset date: YYYY-MM-DD)
/api/v2/users          # Version 2 (current)
```
{{/if}}

{{#if (eq apiDesign.versioning "header")}}
**Strategy: Header Versioning**

- Use a custom header to specify the API version: `API-Version: 2` or `Accept: application/vnd.myapp.v2+json`
- Default to the latest stable version if no version header is provided
- Return the active version in the response header: `API-Version: 2`
- Document available versions and their deprecation status in API documentation
- Include a `Deprecation` header and `Sunset` header for deprecated versions per RFC 8594

```
Request:  API-Version: 2
Response: API-Version: 2
          Sunset: Sat, 01 Jun 2025 00:00:00 GMT  (for deprecated versions)
```
{{/if}}

{{#if (eq apiDesign.versioning "query-param")}}
**Strategy: Query Parameter Versioning**

- Specify the version as a query parameter: `/api/users?version=2`
- Default to the latest stable version if no parameter is provided
- Log the version used in each request for analytics and deprecation planning
- Maintain backward compatibility within a version; increment for breaking changes
- Document the deprecation timeline for each version

```
/api/users?version=1    # Version 1 (deprecated)
/api/users?version=2    # Version 2 (current)
/api/users              # Defaults to latest stable (v2)
```
{{/if}}

{{#if (eq apiDesign.versioning "none")}}
No explicit API versioning is configured. For internal or early-stage APIs, this is acceptable. Before going public:
- Design the API for extensibility (additive changes only)
- Consider adopting a versioning strategy before external consumers depend on the API
- Use feature flags or capability negotiation for gradual evolution
{{/if}}

### Error Response Format

{{#if (eq apiDesign.errorFormat "rfc7807")}}
**Format: RFC 7807 (Problem Details for HTTP APIs)**

All error responses must conform to the RFC 7807 standard:

```json
{
  "type": "https://api.example.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 422,
  "detail": "The 'email' field is not a valid email address.",
  "instance": "/users/123",
  "errors": [
    {
      "field": "email",
      "message": "Must be a valid email address",
      "code": "INVALID_FORMAT"
    }
  ]
}
```

**Required Fields:**
- `type` — A URI reference identifying the error type (use a documentation URL)
- `title` — A short, human-readable summary (same for all instances of this type)
- `status` — The HTTP status code
- `detail` — A human-readable explanation specific to this occurrence

**Optional Fields:**
- `instance` — A URI reference identifying the specific occurrence
- `errors` — An array of field-level errors for validation failures (extension field)
- Additional extension fields as needed for your domain

**Rules:**
- Set `Content-Type: application/problem+json` for error responses
- Use consistent error type URIs; document them in the API reference
- Never expose internal stack traces, file paths, or system details in error responses
{{/if}}

{{#if (eq apiDesign.errorFormat "custom-json")}}
**Format: Custom JSON Error Response**

Use a consistent error envelope for all error responses:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": [
      {
        "field": "email",
        "message": "Must be a valid email address",
        "code": "INVALID_FORMAT"
      }
    ],
    "requestId": "req_abc123xyz"
  }
}
```

**Required Fields:**
- `error.code` — A machine-readable error code (UPPER_SNAKE_CASE)
- `error.message` — A human-readable description of the error

**Optional Fields:**
- `error.details` — Array of specific sub-errors (field validation, etc.)
- `error.requestId` — Correlation ID for debugging and support

**Error Code Conventions:**
- `VALIDATION_ERROR` — Input validation failure (400/422)
- `NOT_FOUND` — Resource does not exist (404)
- `UNAUTHORIZED` — Authentication required or failed (401)
- `FORBIDDEN` — Insufficient permissions (403)
- `CONFLICT` — State conflict or duplicate (409)
- `RATE_LIMITED` — Too many requests (429)
- `INTERNAL_ERROR` — Unexpected server error (500)

**Rules:**
- Wrap all error responses in the `error` object — differentiate from success responses
- Never expose internal details (stack traces, SQL queries, file paths) in production
- Include the `requestId` in every response for support and debugging
{{/if}}

{{#if (eq apiDesign.errorFormat "graphql-errors")}}
**Format: GraphQL Errors**

Follow the GraphQL specification for error responses:

```json
{
  "data": null,
  "errors": [
    {
      "message": "User not found",
      "locations": [{ "line": 2, "column": 3 }],
      "path": ["user"],
      "extensions": {
        "code": "NOT_FOUND",
        "timestamp": "2024-01-15T10:30:00Z",
        "requestId": "req_abc123xyz"
      }
    }
  ]
}
```

**Rules:**
- Always include the `extensions.code` field for machine-readable error classification
- Use standardized error codes: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT`, `INTERNAL_SERVER_ERROR`
- Partial data is valid — return `data` with null fields alongside `errors` when some fields resolve
- Never expose internal details in error messages; use `extensions` for structured metadata
- Log detailed error context server-side; return only safe information to the client
- Classify errors as user errors (input, auth) vs. system errors (bugs, outages) for monitoring
{{/if}}

### API Documentation

{{#if (eq apiDesign.documentation "openapi")}}
**Documentation: OpenAPI (Swagger)**

- Maintain an `openapi.yaml` or `openapi.json` file at the API root
- Use OpenAPI 3.1 specification (aligns with JSON Schema 2020-12)
- Generate the spec from code annotations or maintain it as the source of truth (design-first)
- Include descriptions for all endpoints, parameters, request bodies, and responses
- Include example values for request and response bodies
- Publish interactive documentation (Swagger UI, Redoc, or Scalar) alongside the API
- Validate the OpenAPI spec in CI to catch schema drift
{{/if}}

{{#if (eq apiDesign.documentation "graphql-schema")}}
**Documentation: GraphQL Schema**

- The schema itself is the primary documentation — write descriptions for all types, fields, and arguments
- Use schema directives like `@deprecated(reason: "...")` for deprecation notices
- Generate a schema reference page from the SDL using tools like GraphQL Voyager or SpectaQL
- Maintain a human-readable API guide covering authentication, pagination, rate limits, and error handling
- Disable introspection in production if the API is private; provide static schema docs instead
{{/if}}

{{#if (eq apiDesign.documentation "protobuf")}}
**Documentation: Protocol Buffers**

- Document all services, RPCs, messages, and fields with proto comments
- Use `//` comments above each definition — these are extracted into generated documentation
- Generate HTML documentation from proto files using `protoc-gen-doc` or Buf's documentation features
- Maintain a companion API guide for authentication, error handling, streaming patterns, and client setup
- Publish the generated docs as part of the CI pipeline
{{/if}}

{{#if (eq apiDesign.documentation "none")}}
No formal API documentation tool is configured. At minimum:
- Document endpoints, parameters, and response shapes in the project README or wiki
- Include example requests and responses for each endpoint
- Consider adopting OpenAPI, GraphQL schema docs, or protobuf docs as the API stabilizes
{{/if}}

### General API Principles

- Design APIs for the consumer — prioritize clarity and ease of use over internal convenience
- Use consistent naming, response shapes, and error formats across all endpoints
- Implement rate limiting and return `429` with `Retry-After` header when limits are exceeded
- Include a `requestId` (correlation ID) in every response for debugging and support
- Support `gzip` / `br` compression for response bodies
{{#if isEnterprise}}
- Implement API gateway patterns for routing, rate limiting, authentication, and observability
- Maintain an API changelog and notify consumers of deprecations with adequate lead time
- Conduct API design reviews before implementing new endpoints
{{/if}}
{{#if isOpenSource}}
- Publish API changelogs and migration guides for version upgrades
- Provide client SDKs or code generation for popular languages
{{/if}}

{{else}}
### API Design Defaults

- Use consistent resource naming (plural nouns, kebab-case)
- Use standard HTTP methods and status codes
- Return consistent error response shapes with machine-readable error codes
- Implement pagination for all list endpoints
- Document all endpoints with descriptions, parameters, and example responses
- Include request IDs in all responses
- Implement rate limiting for public endpoints
- Version the API before external consumers depend on it
{{/if}}
