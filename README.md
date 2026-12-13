# ConnectFlow CRM — Frontend

**ConnectFlow CRM** is an enterprise-grade, dark-first SaaS CRM frontend built with **Angular 22** (standalone components, signals, lazy-loaded routes, functional guards & interceptors, reactive forms, SCSS CSS custom properties, Bootstrap 5 grid/utilities, Bootstrap Icons, `@angular/cdk`, and Chart.js via `ng2-charts`).

All data runs on a persistent `localStorage` mock layer (`MockDataService` + `CrmDataStore`), architected so a Node.js + Express + PostgreSQL REST API can be plugged in by toggling one flag (`environment.useMock = false`).

---

## Setup & Run (Windows PowerShell)

```powershell
npm install --legacy-peer-deps
npx ng serve
```

Open `http://localhost:4200`.

### Production Build & GitHub Pages Deployment

```powershell
npx ng build --configuration production
```

To deploy to GitHub Pages (with SPA fallback):

```powershell
npx ng build --configuration production --base-href "/<your-repo-name>/"
```

> **Tip (OneDrive):** This repository lives inside OneDrive. Syncing `node_modules` slows down builds and file watchers; exclude `node_modules` from OneDrive sync or move the folder outside OneDrive for optimal performance.

---

## Demo Login Accounts

All demo accounts use password **`Demo@1234`** (one-click chips are also available on `/auth/login`):

| Role | Email | Default Route | Scope |
|---|---|---|---|
| `admin` | `admin@connectflow.demo` | `/dashboard` | Full access across all modules, Employees, Reports, Activity Logs, User Management, Permissions |
| `employee` | `employee@connectflow.demo` | `/dashboard` | Scoped to own assigned Customers, Leads, Tasks, and Support Tickets |
| `customer` | `customer@connectflow.demo` | `/portal` | Lighter Customer Portal (Overview, My Inquiries, My Tickets, Notifications, Settings) |

---

## Folder Guide

```text
src/app/
├─ core/
│  ├─ constants/       app.constants.ts, navigation.ts, roles.ts, statuses.ts
│  ├─ guards/          authGuard, guestGuard, roleGuard
│  ├─ interceptors/    authInterceptor, errorInterceptor
│  ├─ models/          user, customer, lead, task, employee, ticket, activity, notification, inquiry, api
│  ├─ services/        AuthService, ApiService, CrmDataStore, ThemeService, ToastService,
│  │                   ConfirmService, NotificationService, CsvService, StorageService
│  └─ utils/           date, id, money, paginate, sort-filter
├─ shared/             24 reusable cf-* components (button, input, select, datepicker, search-bar,
│                      data-table, badge, stat-card, card, modal, confirm-dialog, toast, dropdown,
│                      tabs, breadcrumb, pagination, empty-state, skeleton, avatar, timeline,
│                      kanban-column/card, calendar, chart-wrapper, page-header), pipes, directives
├─ layouts/            AuthLayoutComponent (constellation split + centered), AppLayoutComponent
│                      (collapsible sidebar, 64px glass topbar, Ctrl+K command palette), PortalLayoutComponent
├─ features/
│  ├─ auth/            Login, Register (strength meter), Forgot Password (30s countdown), Reset Password
│  ├─ dashboard/       Admin & Employee Dashboard (date filters, 6 KPIs, 5 charts, 6 live widgets)
│  ├─ customers/       Directory (bulk actions, CSV export, assign/contact modals) + 7-tab Customer Profile
│  ├─ leads/           6-column CDK DragDrop Kanban + Table + Lead Detail + Convert to Customer
│  ├─ tasks/           List / CDK Board / Month-Week-Day Calendar + overdue alerts + Task Detail
│  ├─ employees/       Card/Table directory + Performance Detail (radial ring, monthly Chart.js bar)
│  ├─ tickets/         Support Desk + SLA chart + chat-style Ticket Detail (internal notes, resolution)
│  ├─ reports/         6 report tabs (Customer, Lead, Conversion, Employee, Task, Support) + CSV export
│  ├─ activities/      Day-grouped audit timeline with filters & Load More
│  ├─ notifications/   Categorized Notification Center with read/unread state & deep links
│  ├─ settings/        Profile, Account + Reset Demo Data, Appearance, Organization, Users, Permissions Matrix
│  ├─ customer-portal/ Portal Overview (completeness ring, inquiry stepper) & My Inquiries
│  ├─ errors/          Styled 403 Forbidden & 404 Not Found pages
│  └─ ui-kit/          Interactive design system showcase (/ui-kit)
├─ mock/               seed-data.ts (45 customers, 65 leads, 85 tasks, 12 employees, 35 tickets,
│                      110 activities, 18 notifications, 2 inquiries) & MockDataService
└─ environments/       environment.ts & environment.prod.ts (useMock & apiBaseUrl)
```

---

## Backend Integration Guide (Node.js + Express + PostgreSQL)

1. Open [environment.ts](src/environments/environment.ts) (and [environment.prod.ts](src/environments/environment.prod.ts)) and set:
   ```ts
   export const environment = {
     production: true,
     useMock: false,
     apiBaseUrl: 'https://your-api-domain.com/api/v1',
   };
   ```
2. Expose standard REST endpoints matching [ApiService](src/app/core/services/api.service.ts) (`GET/POST/PATCH/DELETE /:collection`) and [AuthService](src/app/core/services/auth.service.ts) (`POST /auth/login`, `POST /auth/register`, `POST /auth/forgot-password`, `POST /auth/reset-password`).
3. [authInterceptor](src/app/core/interceptors/auth.interceptor.ts) automatically attaches `Authorization: Bearer <token>` and [errorInterceptor](src/app/core/interceptors/error.interceptor.ts) handles `401`, `403`, and `5xx` responses globally.
