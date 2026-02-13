---
id: performance
name: Performance
category: quality
order: 55
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: caching
    type: enum
    enumValues: ["redis", "in-memory", "cdn", "none"]
    default: "none"
    description: "Caching strategy"
  - name: pagination
    type: enum
    enumValues: ["cursor", "offset", "keyset", "none"]
    default: "offset"
    description: "Pagination implementation pattern"
  - name: bundleOptimization
    type: boolean
    default: false
    description: "Enable frontend bundle optimization rules"
  - name: lazyLoading
    type: boolean
    default: false
    description: "Enable lazy loading patterns"
---

## Performance

{{#if performance}}
### Caching Strategy

{{#if (eq performance.caching "redis")}}
Use **Redis** as the primary caching layer.

**Cache architecture:**
- Application-level caching for expensive computations and frequently-read data
- Session storage (if applicable) via Redis with appropriate TTLs
- Cache-aside (lazy-loading) pattern as the default: read from cache first, fall back to source, populate cache on miss

**Implementation rules:**
{{#if (oneOf language "typescript" "python" "ruby" "php")}}
- Use a dedicated Redis client library with connection pooling
- Configure separate Redis databases or key prefixes per environment
{{/if}}
{{#if (oneOf language "csharp" "java" "kotlin")}}
- Use `IDistributedCache` (.NET) or Spring Cache abstraction (Java/Kotlin) for cache-agnostic code
- Configure Redis as the backing implementation in infrastructure setup
{{/if}}
{{#if (oneOf language "go" "rust")}}
- Use a connection pool with configurable max connections and timeout
- Implement a cache interface to allow swapping implementations in tests
{{/if}}

**Key naming convention:**
```
{service}:{entity}:{identifier}:{version}
```
Example: `user-service:profile:usr-123:v2`

**TTL guidelines:**
| Data Type | TTL | Rationale |
|-----------|-----|-----------|
| User session data | 30 minutes | Security balance between UX and session hijacking risk |
| API response cache | 5-15 minutes | Balance between freshness and load reduction |
| Configuration/feature flags | 1-5 minutes | Short TTL to allow rapid config changes |
| Static reference data | 1-24 hours | Rarely changes, high read frequency |
| Computed aggregations | 15-60 minutes | Expensive to compute, acceptable staleness |

**Cache invalidation:**
- Prefer TTL-based expiration over explicit invalidation when eventual consistency is acceptable
- For data requiring immediate consistency, invalidate on write using publish/subscribe or event-driven invalidation
- Never rely solely on cache — always have a fallback path to the source of truth
- Implement circuit breakers: if Redis is unavailable, degrade gracefully (serve stale or bypass cache)
{{#if isEnterprise}}
- Use Redis Cluster or Sentinel for high availability in production
- Monitor cache hit rates — target above 85% for primary cache paths
- Set up alerts for cache eviction spikes and memory pressure
{{/if}}
{{/if}}

{{#if (eq performance.caching "in-memory")}}
Use **in-memory caching** for single-instance deployments or frequently accessed, small datasets.

{{#if (oneOf language "typescript")}}
- Use a bounded LRU cache (e.g., `lru-cache` package) with configurable max entries and TTL
- Never use unbounded `Map` or plain objects as caches — always set size limits
{{/if}}
{{#if (eq language "csharp")}}
- Use `IMemoryCache` with `MemoryCacheEntryOptions` for TTL and size limits
- Register as a singleton in the DI container
{{/if}}
{{#if (oneOf language "python")}}
- Use `functools.lru_cache` for pure function memoization or `cachetools` for TTL-based caching
- Be mindful of memory in long-running processes — set max sizes
{{/if}}
{{#if (oneOf language "go")}}
- Use a concurrent-safe cache implementation (e.g., `sync.Map` with expiration, or `groupcache`)
- Implement cache eviction to prevent unbounded memory growth
{{/if}}
{{#if (oneOf language "java" "kotlin")}}
- Use Caffeine for high-performance concurrent caching with size-based eviction
- Configure `maximumSize` and `expireAfterWrite` on all caches
{{/if}}
{{#if (oneOf language "rust")}}
- Use `moka` crate for concurrent, bounded in-memory caching
- Configure max capacity and TTL for all cache instances
{{/if}}

**Rules:**
- Set a maximum cache size (entries or bytes) to prevent OOM in production
- All cache entries must have a TTL — no indefinite caching
- Document which data is cached and the expected staleness window
- In multi-instance deployments, be aware that each instance has its own cache (no shared state)
{{/if}}

{{#if (eq performance.caching "cdn")}}
Use a **CDN** (Content Delivery Network) as the primary caching layer for static and semi-static content.

**Cache-Control headers:**
```
# Immutable static assets (hashed filenames)
Cache-Control: public, max-age=31536000, immutable

# Dynamic HTML pages
Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300

# API responses (public, cacheable)
Cache-Control: public, max-age=60, stale-while-revalidate=30

# Private user data (never cache at CDN)
Cache-Control: private, no-store
```

**Rules:**
- Use content-hashed filenames for all static assets (JS, CSS, images) to enable aggressive caching
- Set `s-maxage` (CDN TTL) separately from `max-age` (browser TTL) when they differ
- Use `stale-while-revalidate` to serve stale content while fetching fresh data in the background
- Never cache responses containing user-specific or sensitive data at the CDN layer
- Implement cache purge mechanisms for content corrections and emergency updates
{{#if (oneOf framework "nextjs" "react" "vue" "svelte" "angular")}}
- Configure the build pipeline to output hashed static assets automatically
- Use `immutable` directive for versioned static assets
{{/if}}
{{/if}}

{{#if (eq performance.caching "none")}}
No dedicated caching layer is configured. Apply caching judiciously as performance bottlenecks are identified:

- Profile before adding caching — do not cache speculatively
- When caching is added, follow the cache-aside pattern with explicit TTLs
- Document the caching rationale in code comments
{{/if}}

### Pagination

{{#if (eq performance.pagination "cursor")}}
Use **cursor-based pagination** for all list endpoints.

```
GET /api/items?cursor=eyJpZCI6MTAwfQ&limit=25
```

**Response format:**
```json
{
  "data": [...],
  "pagination": {
    "nextCursor": "eyJpZCI6MTI1fQ",
    "previousCursor": "eyJpZCI6NzZ9",
    "hasNext": true,
    "hasPrevious": true
  }
}
```

**Rules:**
- Encode cursors as opaque base64 strings — clients must not parse or construct cursors
- Default page size: 25 items. Maximum page size: 100 items.
- Cursors should encode the sort key(s) and direction, not just an offset
- Cursor-based pagination provides stable results even when data is inserted or deleted between requests
- Always include `hasNext` and `hasPrevious` flags in the response
{{#if (oneOf database "postgresql" "mysql" "sqlserver")}}
- Implement cursors using `WHERE id > :lastId ORDER BY id LIMIT :limit` for simple cases
- For multi-column sort, encode all sort column values in the cursor
{{/if}}
{{/if}}

{{#if (eq performance.pagination "offset")}}
Use **offset-based pagination** for list endpoints.

```
GET /api/items?page=3&pageSize=25
```

**Response format:**
```json
{
  "data": [...],
  "pagination": {
    "page": 3,
    "pageSize": 25,
    "totalItems": 1250,
    "totalPages": 50
  }
}
```

**Rules:**
- Default page size: 25 items. Maximum page size: 100 items. Page numbers start at 1.
- Always return `totalItems` and `totalPages` in the response
- Be aware: offset pagination can return duplicate or skipped items if data changes between requests
- For large datasets (> 100K rows), offset pagination degrades — consider switching to cursor-based for those endpoints
{{#if (oneOf database "postgresql" "mysql" "sqlserver")}}
- Use `OFFSET` and `LIMIT` / `FETCH NEXT` in SQL, but index the sort column
- Cache total counts for expensive `COUNT(*)` queries when acceptable
{{/if}}
{{/if}}

{{#if (eq performance.pagination "keyset")}}
Use **keyset pagination** (also called seek method) for high-performance list endpoints.

```
GET /api/items?after_id=100&after_created=2024-01-15T10:00:00Z&limit=25
```

**Rules:**
- Use the last row's sort key values as the "seek" position for the next page
- Requires a deterministic, unique sort order (e.g., `created_at DESC, id DESC`)
- More efficient than offset for large datasets — always uses an index scan
- Default page size: 25 items. Maximum page size: 100 items.
{{#if (oneOf database "postgresql" "mysql" "sqlserver")}}
- Implement as: `WHERE (created_at, id) < (:lastCreatedAt, :lastId) ORDER BY created_at DESC, id DESC LIMIT :limit`
- Ensure a composite index exists on the sort columns
{{/if}}
- Keyset pagination does not support jumping to arbitrary pages — only forward/backward traversal
{{/if}}

{{#if (eq performance.pagination "none")}}
No pagination pattern is enforced. When implementing list endpoints:

- Always limit the number of returned results (never return unbounded lists)
- Set a sensible default limit (e.g., 25-50 items) and a maximum limit (e.g., 100-200 items)
- Return metadata about total count when feasible
{{/if}}

{{#if performance.bundleOptimization}}
### Bundle Optimization

{{#if (oneOf framework "nextjs" "react" "vue" "svelte" "angular")}}
**Bundle size targets:**
| Metric | Target | Maximum |
|--------|--------|---------|
| Initial JS bundle (compressed) | < 100 KB | 200 KB |
| Per-route chunk (compressed) | < 50 KB | 100 KB |
| Total CSS (compressed) | < 30 KB | 50 KB |
| Largest Contentful Paint (LCP) | < 2.0s | 2.5s |
| First Input Delay (FID) | < 50ms | 100ms |
| Cumulative Layout Shift (CLS) | < 0.05 | 0.1 |

**Rules:**
- Run bundle analysis on every PR that adds a new dependency (`webpack-bundle-analyzer`, `@next/bundle-analyzer`, or equivalent)
- Code-split by route — never load JavaScript for routes the user has not navigated to
- Use dynamic `import()` for heavy libraries that are not needed on initial page load (e.g., chart libraries, rich text editors, date pickers)
- Prefer smaller alternatives: `date-fns` over `moment`, `zustand` over `redux` (if applicable), native `fetch` over `axios`
- Tree-shake aggressively — only import specific functions: `import { debounce } from 'lodash-es'`, never `import _ from 'lodash'`
- Compress all static assets with Brotli (preferred) or gzip
- Set a CI check that fails the build if the main bundle exceeds the maximum threshold
{{#if (eq framework "nextjs")}}
- Use Next.js `next/dynamic` for component-level code splitting
- Leverage automatic static optimization and ISR where applicable
- Use `@next/bundle-analyzer` in CI to track bundle size regressions
{{/if}}
{{#if (eq framework "angular")}}
- Enable production build optimizations: `ng build --configuration production`
- Use Angular's built-in lazy loading for feature modules via the router
- Monitor bundle sizes with `source-map-explorer`
{{/if}}
{{/if}}

{{#if (oneOf projectType "api" "cli" "library" "microservices")}}
**Server-side / library optimization:**
- Minimize dependency count — audit with `npm ls --depth=0` or equivalent
- Prefer zero-dependency or lightweight alternatives when available
- For libraries, externalize all peer dependencies — never bundle them
- Monitor cold start time for serverless deployments — target under 500ms
{{/if}}
{{/if}}

{{#if performance.lazyLoading}}
### Lazy Loading

{{#if (oneOf framework "nextjs" "react" "vue" "svelte" "angular")}}
**Component lazy loading:**
{{#if (oneOf framework "nextjs" "react")}}
- Use `React.lazy()` with `Suspense` for route-level and heavy component splitting
- Use `next/dynamic` (Next.js) for SSR-aware lazy loading with custom loading states
- Always provide a meaningful loading fallback — never show a blank screen
```tsx
const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false,
});
```
{{/if}}
{{#if (eq framework "vue")}}
- Use `defineAsyncComponent` for component-level lazy loading
- Use Vue Router's dynamic imports for route-level code splitting
```vue
const UserDashboard = defineAsyncComponent({
  loader: () => import('./UserDashboard.vue'),
  loadingComponent: DashboardSkeleton,
  delay: 200,
});
```
{{/if}}
{{#if (eq framework "angular")}}
- Use Angular's `loadChildren` and `loadComponent` for route-level lazy loading
- Use `@defer` blocks (Angular 17+) for template-level lazy loading with built-in triggers
```typescript
// Route-level
{ path: 'dashboard', loadComponent: () => import('./dashboard.component') }
```
{{/if}}
{{#if (eq framework "svelte")}}
- Use dynamic imports with `{#await}` blocks for component-level lazy loading
- Use SvelteKit's automatic route-based code splitting
{{/if}}

**Image lazy loading:**
- Use `loading="lazy"` attribute on all below-the-fold images
- Use responsive images with `srcset` and `sizes` attributes
- Serve images in modern formats (WebP, AVIF) with fallbacks
{{#if (eq framework "nextjs")}}
- Use `next/image` for automatic optimization, lazy loading, and responsive sizing
{{/if}}
- Do not lazy-load images that are visible in the initial viewport (above the fold)
{{/if}}

{{#if (oneOf projectType "api" "microservices")}}
**Data lazy loading (backend):**
- Avoid N+1 query patterns — use eager loading for known relationships, lazy loading only for optional/rarely-accessed relations
- Implement field selection (sparse fieldsets) to let clients request only needed fields
- Use database-level lazy loading judiciously — prefer explicit joins for predictable query patterns
{{/if}}
{{/if}}

### General Performance Guidelines

- **Measure before optimizing**: use profiling tools and real performance data, not assumptions
- **Set performance budgets**: define measurable targets and enforce them in CI
{{#if (oneOf framework "nextjs" "react" "vue" "svelte" "angular")}}
- Monitor Core Web Vitals (LCP, FID/INP, CLS) in production with real user metrics
- Target a Lighthouse Performance score of 90+ for all public-facing pages
{{/if}}
- **Database queries**: ensure all queries used in list endpoints are backed by appropriate indexes
- **N+1 detection**: use query logging in development to detect and fix N+1 query patterns
{{#if (oneOf projectType "api" "webapp" "microservices")}}
- Set response time targets: p50 < 100ms, p95 < 500ms, p99 < 1000ms for API endpoints
- Implement request timeouts for all external service calls (default: 5s for HTTP, 2s for cache)
{{/if}}
{{#if isEnterprise}}
- Conduct load testing before major releases — validate performance under expected peak traffic
- Implement graceful degradation: shed non-critical work under load (e.g., skip analytics, serve cached responses)
{{/if}}

{{else}}
### Performance Defaults

- Profile before optimizing — avoid premature optimization
- Set response time targets for API endpoints and measure against them
- Use pagination for all list endpoints — never return unbounded result sets
- Cache expensive computations and frequently-read data with explicit TTLs
- Monitor Core Web Vitals for frontend applications
- Ensure database queries are indexed appropriately for production workloads
{{/if}}
