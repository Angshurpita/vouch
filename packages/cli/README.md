# @vouchops/cli

> Zero-PII Shift-Left Static Analysis, RoPA Manifest Generator, and MCP Privacy Server for India's DPDP Act, 2023.

## Quickstart

Run a zero-code-egress scan directly against your project:

```bash
npx @vouchops/cli scan ./src
```

### Common Commands

- `npx @vouchops/cli scan ./src --sarif vouch-report.sarif` — Generate SARIF 2.1.0 report for GitHub Actions annotations.
- `npx @vouchops/cli scan ./src --manifest dpdp-manifest.yaml` — Generate declarative RoPA manifest.
- `npx @vouchops/cli scan ./src --fail-on-critical` — CI/CD gate blocking pull requests with critical PII exposures.
- `npx @vouchops/cli mcp` — Run Model Context Protocol server over stdio for Cursor, Windsurf, or Claude Code.

## Zero-PII Invariant

All static analysis executes completely on your local workstation. Source code, secrets, and scanned tokens never leave your local environment.

## License

MIT
