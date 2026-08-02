# Ninja Budget

Create a beautiful, modern, cross-platform mobile application (Android & iOS) called Budgetly. It is specially designed for middle-class Indian families and individuals to manage their monthly finances in a simple, organized, and visually attractive way.

The app must be beginner-friendly, fast, secure, work offline, and use only Indian Rupee (₹).

Design & UI

Create a premium UI using Material Design 3.

Color Palette

 💜 Purple (Primary)

 🔵 Blue (Secondary)

 🟢 Green (Income & Savings)

 🔴 Red (Expenses & Warnings)

Support:

 ☀️ Light Mode

 🌙 Dark Mode

Use smooth animations, rounded cards, beautiful icons, gradient headers, and clean typography.

Dashboard

The Home screen should display:

 Total Money Available

 Total Income

 Total Expenses

 Total Savings

 Remaining Balance

 Today's Expenses

 Today's Budget Status

 Monthly Budget Status

 Recent Transactions

Show colorful cards and circular progress indicators.

Display:

Income

Expenses

Savings

Remaining Money

with percentages.

Wallets

Allow users to manage money separately.

Wallet Types:

 Cash

 Bank Account(s)

 UPI

Example

Cash ₹2,000

SBI Bank ₹18,000

HDFC Bank ₹7,500

UPI ₹1,500

Dashboard should automatically calculate

Total Available Money

Income

User can add unlimited income.

Income Categories

 Salary

 Bonus

 Gift

 Freelancing

 Business

 Refund

 Interest

 Rent Received

 Scholarship

 Government Benefit

 Cash Received

 Other

Each income contains

 Amount

 Date

 Category

 Wallet

 Notes

Example

Salary ₹30,000

Gift ₹2,000

Freelancing ₹6,000

Expense Management

User can add unlimited expenses.

Each expense contains

 Amount

 Date

 Category

 Wallet Used

 Notes

Example

Food ₹200

Milk ₹70

Metro ₹50

Medicine ₹450

Default Expense Categories

Food

Groceries

Milk

Vegetables

Restaurant

Tea & Snacks

Rent

Electricity

Water Bill

Gas Cylinder

Internet

Mobile Recharge

Transport

Fuel

Metro

Bus

Train

Auto

Bike

Car

Medical

Medicine

Doctor

Hospital

Insurance

Education

School

College

Books

Stationery

Coaching

Shopping

Clothes

Shoes

Electronics

Home

Furniture

Cleaning

Repair

Entertainment

Movies

OTT

Games

Travel

Investment

Emergency

Loan EMI

Credit Card

Tax

Charity

Pets

Kids

Personal Care

Other

Users can create unlimited custom categories.

Users can edit or delete categories.

Daily Budget

User can set

Daily Budget

Example

₹500/day

Dashboard displays

Spent Today

Remaining Today

Progress Bar

If budget exceeds

Show Red Alert

"You have exceeded today's budget by ₹150."

Monthly Budget

User can set

Monthly Budget

Example

₹20,000

Dashboard displays

Spent This Month

Remaining Budget

Budget Used %

Progress Bar

Warn users when

50%

75%

90%

100%

is reached.

Savings

Dedicated Savings screen.

Savings Categories

Emergency Fund

Bank Savings

Cash Savings

Fixed Deposit

Gold

Mutual Funds

Stocks

PPF

Other

Each saving includes

 Amount

 Date

 Category

 Notes

Savings Goals

Allow users to create goals.

Example

Emergency Fund

Goal ₹50,000

Saved ₹18,500

37%

Bike

Goal ₹90,000

Saved ₹25,000

28%

Laptop

Goal ₹60,000

Saved ₹15,000

25%

Use animated progress bars.

Celebrate when a goal is completed.

Monthly Reset

At the beginning of every month

Ask

"Start New Month?"

If Yes

Archive previous month.

Keep all history.

Create fresh month.

User enters

 Salary

 Other Income

 Daily Budget

 Monthly Budget

Old data remains accessible forever.

Monthly History

Display

January

February

March

etc.

Each month shows

Income

Expense

Savings

Remaining

Tap to view complete transaction history.

Reports & Analytics

Generate beautiful charts.

Pie Chart

Expenses by Category

Income Sources

Savings Distribution

Bar Chart

Monthly Expenses

Monthly Income

Savings Trend

Line Graph

Income vs Expenses

Daily Spending

Analytics

Highest Spending Category

Average Daily Spending

Monthly Savings Rate

Top 5 Categories

Largest Expense

Search & Filters

Search by

Category

Wallet

Amount

Date

Keyword

Filters

Today

Yesterday

This Week

This Month

Last Month

Custom Date Range

Notifications

Optional reminders

Add today's expense

Salary reminder

Daily budget reminder

Savings reminder

Monthly reset reminder

Smart Insights

Generate useful insights.

Examples

"You spent 32% of your income on Food."

"You are saving more than last month."

"You spent ₹1,800 more on Transport than last month."

"You reached 82% of your monthly budget."

"You saved ₹4,200 this month."

Recurring Transactions

Allow recurring entries.

Examples

Salary

Rent

Electricity

Internet

Gym

Insurance

Netflix

Monthly SIP

Users can enable

Monthly

Weekly

Daily

Recurring schedules.

Export

Export data as

PDF

Excel

CSV

Backup

Local backup

Restore backup

Future cloud sync support

Security

App Lock

PIN

Fingerprint

Face Unlock (supported devices)

Settings

Dark Mode

Light Mode

Currency (fixed to ₹)

Manage Categories

Manage Wallets

Backup

Restore

Notifications

Performance

 Offline-first architecture

 Fast and lightweight

 Optimized for low-end Android phones

 Smooth animations (60 FPS where possible)

 Secure local database

 Responsive layouts for phones and tablets

Tech Stack (Recommended)

 Flutter (Android & iOS)

 Firebase Authentication (optional, if login is added later)

 Hive or SQLite for offline storage

 Riverpod or Bloc for state management

 Material Design 3

 Sync-ready architecture for future cloud support

Future Features

 OCR receipt scanner

 Voice expense entry

 AI-powered spending advice

 Bank SMS parsing

 Barcode bill scanner

 Widgets for home screen

 Multi-language support (English, Hindi, Hinglish)

 Expense heatmaps and advanced financial reports

Important Requirements

 Every screen should look premium, modern, and colorful without feeling cluttered.

 The app should be simple enough for first-time users but powerful enough to manage complete personal finances.

 Use smooth transitions, meaningful icons, and attractive charts.

 Validate all inputs, prevent invalid transactions, and ensure all calculations update instantly.

 Keep the entire experience focused on helping Indian middle-class users understand exactly where their money comes from, where it goes, how much is left, and how much they are saving.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://budgetwiseindia.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6a978bbc-8f47-4903-87c6-efaad6633e2c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
