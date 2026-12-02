# BudgetWise India: installable app and empty new accounts

## User experience
- Add an **Install App** option in Settings that opens Android's install prompt when available and shows browser-specific home-screen guidance otherwise.
- Complete the existing BudgetWise India manifest and icons for Android installation, including the standalone display mode and valid 192px and 512px PNG icons.
- Keep ordinary website updates available to installed users without adding offline caching or a service worker.
- Start new accounts with ₹0 budgets and no automatically created wallets, transactions, savings goals, loans, repayments, or sample records. Keep existing accounts and their records unchanged.
- Preserve the welcome screen and allow a new user to continue with a ₹0 monthly budget.

## Technical details
- Add install-prompt handling to the existing Settings screen and retain the current manifest link in the app head.
- Update the existing account-creation trigger and profile defaults through Lovable Cloud so only future accounts get the empty state.
- Update client defaults and onboarding validation to match the server-side zero defaults.
- Verify the manifest/icon responses, install-option behavior where the browser supports it, account bootstrap defaults, and app diagnostics.
