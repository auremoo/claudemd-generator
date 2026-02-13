---
id: enterprise
name: Enterprise Base Template
version: "1.0.0"
---
## Enterprise Standards

### Governance
- All changes must go through the standard change management process
- Code reviews are mandatory — no self-merging
- Production deployments require approval from a team lead or architect
- Maintain audit trails for all critical operations

### Compliance
- Follow company coding standards and guidelines
- All third-party dependencies must be approved and license-compatible
- Data handling must comply with relevant regulations (GDPR, HIPAA, SOC2 as applicable)
- PII must be encrypted at rest and in transit

### Documentation Requirements
- Architecture Decision Records (ADR) for significant technical decisions
- API contracts documented and versioned
- Runbook for operational procedures
- Incident response documentation maintained and up-to-date
