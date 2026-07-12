<<<<<<< HEAD
# CRM Model
Internship Project
=======
# 🏢 CRM System — Microservices ERP-Lite

A production-grade CRM with **Sales Pipeline, Billing (India GST), and Full HR Management** built as a true microservices system.

Built as an internship project to cover every modern full-stack skill: React, Redux, Node.js, MongoDB, Redis, Docker, Swagger, JWT, Socket.IO, BullMQ, and CI/CD.

---

## 🏗️ Architecture

```
Browser (React + Redux)
        │
        ▼
    Nginx (Port 80)
        │
        ▼
  API Gateway (Port 8080)
  ├── JWT Verification
  ├── Rate Limiting
  ├── Request Logging
  └── Proxy Routing
        │
        ├──→ Auth Service        (3001) — JWT, RBAC, Refresh Tokens
        ├──→ User Service        (3002) — Employee/Customer Profiles  
        ├──→ Customer Service    (3003) — Customers, Leads, Contacts
        ├──→ Sales Service       (3004) — Lead→Quote→Order Pipeline
        ├──→ Billing Service     (3005) — Invoices, GST, PDF, Payments
        ├──→ Inventory Service   (3006) — Products, Stock, Suppliers
        ├──→ HR Service          (3007) — Attendance, Leave, Payroll
        ├──→ Notification Svc    (3008) — Gmail SMTP + Socket.IO + BullMQ
        ├──→ Report Service      (3009) — PDF/Excel/CSV exports
        └──→ File Service        (3010) — Multer local file uploads
```

---

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running
- [Node.js 20+](https://nodejs.org/) (for local dev without Docker)
- [Git](https://git-scm.com/)

### 1. Clone and Configure
```bash
git clone <your-repo-url>
cd crm-system

# Copy environment template
cp .env.example .env
```

### 2. Configure `.env`
Open `.env` and fill in:
```env
JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
REFRESH_TOKEN_SECRET=<another random string>
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=<16-char Gmail App Password>
```

> **Gmail App Password**: Google Account → Security → 2-Step Verification → App Passwords → Create

### 3. Start Everything with Docker
```bash
docker-compose up -d
```

This starts: MongoDB, Redis, all 10 services, Nginx, and the frontend.

### 4. Seed the Database
```bash
docker exec -it crm-auth-service node src/seeds/seed.js
```

### 5. Access the System

| URL | Description |
|---|---|
| `http://localhost:3000` | React Frontend |
| `http://localhost:8080` | API Gateway |
| `http://localhost:8080/api-docs` | API Gateway Swagger |
| `http://localhost:3001/api-docs` | Auth Service Swagger |
| `http://localhost:3003/api-docs` | Customer Service Swagger |
| `http://localhost:3004/api-docs` | Sales Service Swagger |
| `http://localhost:3005/api-docs` | Billing Service Swagger |
| `http://localhost:3007/api-docs` | HR Service Swagger |
| `http://localhost:80` | Nginx (production) |

---

## 🔐 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@crm.com | Admin@1234 |
| **HR Manager** | hr@crm.com | HrUser@1234 |
| **Sales Rep** | sales@crm.com | Sales@1234 |
| **Accountant** | accounts@crm.com | Accounts@1234 |
| **Manager** | manager@crm.com | Manager@1234 |

---

## 🧾 India GST Features

- **CGST + SGST** for intra-state transactions
- **IGST** for inter-state transactions
- GST slabs: 0%, 5%, 12%, 18%, 28%
- GSTIN validation on customers and company
- Auto amount in words (Lakh/Crore format)
- Professional PDF invoice with company letterhead

---

## 📁 Project Structure

```
crm-system/
├── frontend/                     # React 18 + Redux Toolkit
├── api-gateway/                  # Express proxy + JWT guard
├── services/
│   ├── auth-service/             # Port 3001
│   ├── user-service/             # Port 3002
│   ├── customer-service/         # Port 3003
│   ├── sales-service/            # Port 3004
│   ├── billing-service/          # Port 3005
│   ├── inventory-service/        # Port 3006
│   ├── hr-service/               # Port 3007
│   ├── notification-service/     # Port 3008
│   ├── report-service/           # Port 3009
│   └── file-service/             # Port 3010
├── shared/                       # Common middleware, utils, constants
├── nginx/                        # Reverse proxy config
├── .github/workflows/            # CI/CD pipeline
├── docker-compose.yml
└── .env.example
```

---

## 🛠️ Local Development (without Docker)

```bash
# Start MongoDB + Redis (required)
docker-compose up -d mongodb redis

# Install and start auth service
cd services/auth-service
npm install
npm run seed    # Seed roles and users
npm run dev     # Starts on :3001

# Install and start any other service
cd services/billing-service
npm install
npm run dev     # Starts on :3005
```

---

## 🧪 Testing

```bash
# Test individual service
cd services/auth-service
npm test

# Test with coverage
npm test -- --coverage
```

---

## 🔧 Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, Material UI, Recharts, TanStack Table |
| Backend | Node.js 20, Express.js |
| Database | MongoDB + Mongoose (per-service) |
| Cache | Redis |
| Auth | JWT + Refresh Tokens + bcrypt |
| PDF | PDFKit |
| Excel | ExcelJS |
| Email | Nodemailer + Gmail SMTP |
| Queue | BullMQ + Redis |
| Real-time | Socket.IO |
| API Docs | Swagger/OpenAPI |
| DevOps | Docker, Docker Compose, Nginx |
| CI/CD | GitHub Actions |

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Commit changes: `git commit -m 'feat: add my feature'`
3. Push: `git push origin feature/my-feature`
4. Open a Pull Request

---

*Built as an internship project demonstrating modern full-stack microservices architecture.*

