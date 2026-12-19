# TM Platform Documentation Index

Recommended reading order for developers and AI coding agents:

1. **Architecture & Decisions**:
   - [Architecture Overview](./architecture.md)
   - [Package Catalog](./package-catalog.md)
   - [Persisted MongoDB Data Contracts](./contracts/tm-data-contracts.md)
   - [TM-Admin Public API v1 Contract](./contracts/tm-admin-public-api-v1.md)
   - [Package Boundary Map](./audits/package-boundary-map.md)
   - [Architecture Decision Records (ADRs)](./decisions/README.md)
2. **Core Capabilities**:
   - [Configuration & Secret Boundaries](./configuration.md)
   - [Authentication](./authentication.md)
   - [RBAC & Authorization](./rbac.md)
   - [Navigation](./navigation.md)
   - [Storage Foundation & Provider Catalog](./storage/README.md)
   - [tm-auth TOTP & Passkey Upgrade](./TM-PLATFORM-TM-AUTH-TOTP-UPGRADE.md)
   - [External Connectors Plan (Facebook/Zalo/TikTok/Telegram/Notion/GitHub)](./TM-PLATFORM-SOCIAL-CONNECTORS-PLAN.md)
   - [Remote & Local AI Endpoints (Vercel / Tunnels)](./ai/remote-endpoints.md)
   - [Chrome Built-in AI (Gemini Nano + Translator)](./ai/chrome-local.md)
3. **Guides & Operations**:
   - [Installing Packages](./installing-packages.md)
   - [Deploying on Vercel](./guides/deploy-on-vercel.md)
   - [Testing](./testing.md)
   - [Security Review](./security-review.md)
4. **Audits & Reports**:
   - [Standalone Foundation Baseline (Phase 0)](./audits/standalone-foundation-baseline.md)
   - [Provider Coverage Audit](./audits/provider-coverage-audit.md)
   - [Hub Integration Gaps](./audits/integration-gaps.md)
   - [Standalone Foundation Upgrade Report](./audits/standalone-foundation-upgrade-report.md)
