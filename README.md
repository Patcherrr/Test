# 🧪 Payment Service Testbed (PatchForge CI Failure Reproduction)

This repository is a self-contained TypeScript microservice containing a deliberate CI failure to demonstrate **PatchForge** live auto-healing.

## 🚀 Push to Your GitHub Account

1. Create a new repository on GitHub (e.g. `payment-service-testbed`).
2. Inside this folder (`testbed-repo/`), run:

```bash
git init
git add .
git commit -m "feat: initial commit with deliberate payment calculation bug"
git branch -M main
git remote add origin https://github.com/mrtundla0-glitch/payment-service-testbed.git
git push -u origin main
```

3. GitHub Actions will run `npm test` and **FAIL** on `tests/paymentService.test.ts`.
4. Point **PatchForge** to `mrtundla0-glitch/payment-service-testbed` to watch the agent intercept the failure, heal the code in the sandbox, pass the tests, and open the auto-healing PR!
