# HRMS — Human Resource Management System (Multi-Organization)

ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານແບບຄົບວົງຈອນ ຮອງຮັບຫຼາຍອົງກອນ (Multi-Organization), ການສະແກນເຂົ້າ-ອອກວຽກ 4 ຮູບແບບ (QR/Barcode, GPS+Photo, Kiosk PIN, CSV Import/Manual), ລະບົບລາພັກ & ວັນພັກແບບກຳນົດເອງໄດ້, ສະຫວັດດີການແບບກຳນົດເອງໄດ້, ເງິນເດືອນ (Payroll & Payslip), KPI & ຝຶກອົບຮົມ ແລະ ລາຍງານພ້ອມພິມ A4.

## Tech Stack
- **Frontend & Backend:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4
- **Auth & RBAC:** Auth.js v5 (Credentials + bcrypt) — `ADMIN`, `MANAGER`, `EMPLOYEE`
- **Database:** Prisma ORM 6 + PostgreSQL 16 (Docker Port `5437`)
- **Theme:** Royal Navy & Gold (`#1E3A8A` + `#D97706`)

## Quick Start
```bash
bun install
bun run db:up
bun run db:generate
bun run db:push
bun run db:seed
bun run dev
```
Open `http://localhost:3001`

## Demo Accounts
- **Admin / HR:** `admin@hrms.la` / `admin123`
- **Manager:** `manager@hrms.la` / `manager123`
- **Employee:** `employee@hrms.la` / `emp123`
