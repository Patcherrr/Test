# Payment Service Testbed

This repository is a self-contained TypeScript payment service with settlement, audit, and ledger coverage. PatchForge can open a realistic regression pull request against it so the CI failure, diagnosis, sandbox repair, and GitHub review happen on one branch.

## Run locally

```bash
npm install
npm test
npm run build
```

GitHub Actions runs the same tests on every pull request. The default branch is kept green; PatchForge introduces the controlled regression on a separate improvement PR during the live walkthrough.
