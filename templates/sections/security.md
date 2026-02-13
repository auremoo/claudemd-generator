---
id: security
name: Security Practices
category: quality
order: 35
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: owaspLevel
    type: enum
    enumValues: ["basic", "standard", "strict"]
    default: "standard"
    description: "OWASP compliance level"
  - name: secretsManagement
    type: enum
    enumValues: ["env-files", "vault", "cloud-secrets", "none"]
    default: "env-files"
    description: "Secrets management approach"
  - name: authPattern
    type: enum
    enumValues: ["jwt", "session", "oauth2", "api-key", "none"]
    default: "none"
    description: "Authentication pattern"
---

## Security Practices

{{#if security}}
### OWASP Compliance

{{#if (eq security.owaspLevel "basic")}}
**Level: Basic**

Apply foundational security practices to prevent the most common vulnerabilities:

**Input Validation:**
- Validate all user input on the server side — never trust client-side validation alone
- Use allowlists over denylists for input validation (accept known-good, reject everything else)
- Sanitize output to prevent XSS: escape HTML entities in rendered content
- Use parameterized queries or ORM methods — never concatenate user input into SQL

**Authentication & Session Management:**
- Hash passwords with bcrypt, scrypt, or Argon2 — never MD5 or SHA-1
- Enforce minimum password length of 8 characters
- Implement account lockout after 10 failed login attempts
- Set secure cookie attributes: `HttpOnly`, `Secure`, `SameSite=Lax`

**General:**
- Set security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`
- Use HTTPS for all connections — redirect HTTP to HTTPS
- Keep dependencies updated; run `npm audit` / `pip audit` / equivalent in CI
- Do not expose stack traces or internal error details in production responses
{{/if}}

{{#if (eq security.owaspLevel "standard")}}
**Level: Standard**

Apply comprehensive protection against the OWASP Top 10 and common attack vectors:

**A01 — Broken Access Control:**
- Implement role-based access control (RBAC) with default-deny
- Validate authorization on every request — check at the controller and service layer
- Use indirect object references; never expose internal IDs in URLs without authorization checks
- Disable directory listing and restrict access to metadata files (`.git`, `.env`, etc.)
- Log all access control failures and alert on anomalous patterns

**A02 — Cryptographic Failures:**
- Encrypt sensitive data at rest and in transit (TLS 1.2+ required)
- Hash passwords with Argon2id (preferred), bcrypt (cost factor >= 12), or scrypt
- Do not store sensitive data unnecessarily — minimize data retention
- Use authenticated encryption (AES-256-GCM) for application-level encryption
- Rotate encryption keys and secrets on a defined schedule

**A03 — Injection:**
- Use parameterized queries or ORM methods for all database operations
- Validate and sanitize all user input on the server side
- Use context-aware output encoding (HTML, URL, JavaScript, CSS, SQL contexts)
- Apply Content Security Policy (CSP) headers to prevent inline script execution
- Avoid deserializing untrusted data; use safe parsers with strict schemas

**A04 — Insecure Design:**
- Apply threat modeling during design phase for new features
- Use secure design patterns: input validation, output encoding, least privilege
- Implement rate limiting on authentication, password reset, and API endpoints
- Design for failure — assume any component can be compromised

**A05 — Security Misconfiguration:**
- Remove default credentials and sample data before deployment
- Disable debug mode, verbose error messages, and unnecessary features in production
- Apply the principle of least privilege to all service accounts and API keys
- Automate security configuration with infrastructure-as-code; no manual tweaks

**A06 — Vulnerable Components:**
- Run dependency vulnerability scanning in CI (`npm audit`, `pip audit`, `cargo audit`, Dependabot)
- Update vulnerable dependencies within 7 days (critical), 30 days (high), 90 days (medium)
- Pin dependency versions; use lockfiles; review updates before merging
- Remove unused dependencies from the project

**A07 — Authentication Failures:**
- Enforce strong passwords (minimum 12 characters, no common passwords list)
- Implement multi-factor authentication (MFA) for privileged accounts
- Use secure session management with appropriate timeouts
- Rate-limit login attempts (5 attempts per minute per account)
- Never log or expose credentials in error messages, URLs, or logs

**A08 — Data Integrity Failures:**
- Verify integrity of dependencies and build artifacts (checksums, signatures)
- Use Subresource Integrity (SRI) for CDN-hosted scripts
- Sign releases and verify signatures in deployment pipelines
- Implement CI/CD pipeline security: protected branches, required reviews, signed commits

**A09 — Logging & Monitoring Failures:**
- Log all authentication events (login, logout, failed attempts, password changes)
- Log all access control failures and input validation failures
- Never log sensitive data: passwords, tokens, credit card numbers, PII
- Use structured logging (JSON) with correlation IDs for traceability
- Set up alerts for suspicious patterns (brute force, unusual access, privilege escalation)

**A10 — Server-Side Request Forgery (SSRF):**
- Validate and allowlist all URLs that the server fetches on behalf of users
- Block requests to internal network ranges (10.x, 172.16.x, 192.168.x, 127.x, metadata endpoints)
- Use a dedicated HTTP client with timeouts and redirect limits for outbound requests
- Disable unnecessary URL schemes (file://, gopher://, etc.)
{{/if}}

{{#if (eq security.owaspLevel "strict")}}
**Level: Strict**

Apply all Standard-level protections plus additional hardening for high-security applications:

**All Standard-level rules apply, plus:**

**Advanced Authentication & Authorization:**
- Require multi-factor authentication for all users, not just privileged accounts
- Implement step-up authentication for sensitive operations (payment, account deletion)
- Use short-lived tokens (15 minutes or less) with secure refresh mechanisms
- Implement device fingerprinting and anomaly detection for session validation
- Apply attribute-based access control (ABAC) for fine-grained permissions

**Defense in Depth:**
- Implement Web Application Firewall (WAF) rules for common attack patterns
- Use runtime application self-protection (RASP) or similar runtime monitoring
- Deploy with read-only file systems where possible
- Network segmentation: separate application, database, and management tiers
- Implement egress filtering — restrict outbound connections to known endpoints

**Data Protection:**
- Classify data by sensitivity (public, internal, confidential, restricted)
- Apply field-level encryption for PII and sensitive business data
- Implement data masking in non-production environments
- Enforce data retention policies with automated purging
- Maintain a data processing register for compliance (GDPR, HIPAA, SOC 2)

**Security Testing:**
- Run SAST (Static Application Security Testing) on every PR
- Run DAST (Dynamic Application Security Testing) against staging on every deployment
- Conduct penetration testing quarterly (or after major changes)
- Perform dependency composition analysis (SCA) with license compliance checks
- Implement security unit tests for authentication, authorization, and input validation

**Incident Response:**
- Maintain a documented incident response plan with roles and escalation paths
- Conduct security incident tabletop exercises quarterly
- Implement automated alerting for security anomalies with on-call rotation
- Maintain an audit trail of all administrative actions (immutable, tamper-evident)
{{#if isEnterprise}}
- Comply with relevant frameworks: SOC 2, ISO 27001, GDPR, HIPAA as applicable
- Conduct annual third-party security audits
- Maintain a vulnerability disclosure program
{{/if}}
{{/if}}

### Secrets Management

{{#if (eq security.secretsManagement "env-files")}}
**Approach: Environment Files**

- Store secrets in `.env` files for local development only
- **Never commit `.env` files** — ensure `.env*` is in `.gitignore`
- Use `.env.example` (committed) with placeholder values to document required variables
- In CI/CD and production, inject secrets via the platform's native secrets mechanism
- Validate that all required environment variables are present at application startup
- Prefix secret variables clearly: `DB_PASSWORD`, `API_SECRET_KEY`, `JWT_SIGNING_KEY`

```
# .env.example (committed — no real values)
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
JWT_SECRET=replace-with-a-real-secret
STRIPE_API_KEY=sk_test_replace_me
```

- Rotate secrets on a defined schedule (90 days for application secrets, immediately on compromise)
- Never log environment variables at startup — log only variable names, not values
{{/if}}

{{#if (eq security.secretsManagement "vault")}}
**Approach: HashiCorp Vault**

- Store all application secrets in Vault; never in environment files or source code
- Use dynamic secrets where possible (database credentials, cloud IAM tokens)
- Authenticate applications to Vault using AppRole, Kubernetes auth, or cloud IAM
- Apply least-privilege policies — each service gets access only to its own secrets
- Enable audit logging on the Vault cluster for compliance traceability
- Rotate static secrets automatically using Vault's rotation capabilities

**Access Patterns:**
- Applications fetch secrets at startup via the Vault API or agent sidecar
- Use Vault Agent with auto-auth and templating for transparent secret injection
- Set TTLs on all secrets; short-lived is preferred (1 hour for dynamic, 30 days for static)
- Implement graceful secret renewal — applications must handle secret rotation without restart

**Operations:**
- Seal/unseal procedures must be documented and tested
- Back up Vault storage backend regularly; test restoration
- Use namespaces or multiple mounts for environment isolation (dev, staging, prod)
{{/if}}

{{#if (eq security.secretsManagement "cloud-secrets")}}
**Approach: Cloud Secrets Manager**

- Use the cloud provider's native secrets manager (AWS Secrets Manager, GCP Secret Manager, Azure Key Vault)
- Grant secret access via IAM roles/policies — no long-lived API keys
- Enable automatic rotation for database credentials and API keys where supported
- Use resource-level policies: each service accesses only its required secrets
- Enable audit logging for all secret access events

**Access Patterns:**
- Applications retrieve secrets at startup via the cloud SDK
- Cache secrets in memory with a TTL; re-fetch on rotation events
- Use the provider's SDK caching and retry mechanisms
- In Kubernetes, use the cloud provider's CSI driver or external-secrets-operator to sync secrets

**Rules:**
- Never download secrets to local machines for production environments
- Version secrets in the manager; maintain the ability to roll back
- Set up alerts for unauthorized access attempts
- Tag secrets with owner, environment, and rotation schedule metadata
{{/if}}

{{#if (eq security.secretsManagement "none")}}
No dedicated secrets management is configured. At minimum:
- Never commit secrets to version control
- Use environment variables for configuration
- Rotate credentials regularly
- Consider adopting a secrets manager as the project matures
{{/if}}

### Authentication Pattern

{{#if (eq security.authPattern "jwt")}}
**Pattern: JWT (JSON Web Tokens)**

- Use short-lived access tokens (15 minutes) paired with longer-lived refresh tokens (7 days)
- Sign tokens with RS256 (asymmetric) for distributed systems or HS256 (symmetric) for monoliths
- Store the signing key securely — never commit it or expose it to the client
- Validate all token claims on every request: `iss`, `aud`, `exp`, `iat`
- Include minimal claims in the token — just the subject ID and roles; fetch full user data from the database
- Implement token revocation via a short blocklist or by tracking token families

**Client-Side:**
- Store access tokens in memory (JavaScript variable); store refresh tokens in `HttpOnly` cookies
- Never store JWTs in `localStorage` or `sessionStorage` — they are vulnerable to XSS
- Attach the access token via the `Authorization: Bearer <token>` header
- Implement silent refresh: renew the access token before it expires using the refresh token

**Server-Side:**
- Verify the token signature and expiration on every request in middleware
- Reject tokens with `none` algorithm — always enforce the expected algorithm
- Rotate signing keys periodically; support multiple valid keys during rotation
- Log token validation failures for security monitoring
{{/if}}

{{#if (eq security.authPattern "session")}}
**Pattern: Session-Based Authentication**

- Use server-side sessions stored in a fast backend (Redis, database, encrypted cookies)
- Generate session IDs with a cryptographically secure random generator (minimum 128 bits)
- Set session cookies with: `HttpOnly`, `Secure`, `SameSite=Strict`, appropriate `Path` and `Domain`
- Implement absolute session timeout (8 hours) and idle timeout (30 minutes)
- Regenerate the session ID after login, privilege escalation, and password change

**CSRF Protection:**
- Implement CSRF tokens for all state-changing operations (POST, PUT, DELETE)
- Use the synchronizer token pattern or the double-submit cookie pattern
- Validate the `Origin` and `Referer` headers as a defense-in-depth measure

**Session Lifecycle:**
- Create a new session on login; invalidate the old session completely
- Destroy sessions on logout — clear the server-side data and expire the cookie
- Implement "log out everywhere" by invalidating all sessions for a user
- Monitor concurrent sessions and alert on anomalies
{{/if}}

{{#if (eq security.authPattern "oauth2")}}
**Pattern: OAuth 2.0 / OpenID Connect**

- Use the Authorization Code flow with PKCE for web and mobile applications
- Never use the Implicit flow — it is deprecated and insecure
- Validate the `state` parameter to prevent CSRF attacks
- Validate ID tokens (signature, issuer, audience, expiration, nonce)
- Store tokens securely: access tokens in memory, refresh tokens in secure `HttpOnly` cookies

**Provider Integration:**
- Register your application with the OAuth provider; keep client secrets confidential
- Request only the scopes you need — follow the principle of least privilege
- Handle token refresh transparently; implement back-off on refresh failures
- Validate that the `redirect_uri` exactly matches the registered value (no wildcards)

**Security Rules:**
- Implement token introspection or local validation for API authorization
- Log all OAuth events: authorization grants, token exchanges, refresh attempts
- Implement account linking carefully — verify email ownership before linking identities
- Handle provider outages gracefully with appropriate error messages
{{/if}}

{{#if (eq security.authPattern "api-key")}}
**Pattern: API Key Authentication**

- Generate API keys with a cryptographically secure random generator (minimum 256 bits)
- Store API keys hashed (SHA-256 or bcrypt) in the database — never store plaintext
- Prefix API keys with an identifier for easy recognition: `myapp_live_`, `myapp_test_`
- Show the full API key only once at creation time; display only the last 4 characters afterward
- Transmit API keys via the `Authorization` header or a custom header — never in URL query parameters

**Key Management:**
- Support multiple active keys per account for rotation without downtime
- Implement key expiration with configurable TTL
- Allow users to revoke keys immediately through the dashboard or API
- Apply rate limiting per API key (not just per IP) to prevent abuse

**Security Rules:**
- Associate each key with specific scopes/permissions — no master keys unless absolutely necessary
- Log all API key usage with the key identifier (not the full key) for auditing
- Monitor for unusual usage patterns (volume spikes, geographic anomalies)
- Implement key rotation reminders (90-day maximum lifetime recommended)
{{/if}}

{{#if (eq security.authPattern "none")}}
No authentication pattern is specified. If this application handles any user data or protected resources, implement an appropriate authentication mechanism before going to production.
{{/if}}

### General Security Rules

- Apply the principle of least privilege everywhere: code, infrastructure, access controls
- Keep all dependencies up to date; automate vulnerability scanning in CI
- Never log sensitive data (passwords, tokens, PII, credit card numbers)
- Validate all input; encode all output; use parameterized queries
- Use HTTPS everywhere; enforce HSTS with a minimum max-age of 1 year
{{#if hasDocker}}
- Use minimal base images (Alpine, distroless); run containers as non-root
- Scan container images for vulnerabilities in CI (Trivy, Snyk, Grype)
- Never include secrets in Docker images — inject at runtime via environment or secrets manager
{{/if}}
- Conduct security reviews for new features that handle authentication, authorization, payments, or PII
- Document security-relevant decisions in ADRs or security design documents

{{else}}
### Security Defaults

- Validate all input on the server side; never trust client input
- Use parameterized queries to prevent SQL injection
- Escape output to prevent XSS
- Hash passwords with bcrypt or Argon2
- Use HTTPS everywhere
- Keep dependencies updated; run vulnerability scans in CI
- Never commit secrets to version control
- Set secure cookie attributes: `HttpOnly`, `Secure`, `SameSite`
- Log security events; never log sensitive data
- Apply the principle of least privilege
{{/if}}
