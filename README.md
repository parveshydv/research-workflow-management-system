# Research Workflow Management System

A complete React + Supabase project for managing research form submissions, role-based approvals, secure workflow tracking, and reporting.

## Tech Stack

- React
- Vite
- Supabase Auth
- Supabase PostgreSQL
- Row Level Security
- SQL views and functions

## Features

- User sign up and login
- Role-based access: `researcher`, `reviewer`, `admin`
- Create research submissions
- Track workflow status: draft, submitted, in review, changes requested, approved, rejected
- Reviewer approval decisions
- Admin dashboard
- Reporting dashboard with workflow counts
- Secure database policies

## Project Structure

```txt
research-workflow-management-system/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── README.md
```

## Setup

### 1. Create Supabase project

Go to Supabase and create a new project.

### 2. Run SQL

Open Supabase SQL Editor and run:

1. `database/schema.sql`
2. `database/seed.sql`

### 3. Add environment variables

Copy `.env.example` to `.env`.

```bash
cp .env.example .env
```

Add your Supabase URL and anon key:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Install dependencies

```bash
npm install
```

### 5. Run the app

```bash
npm run dev
```

Open:

```txt
http://localhost:5173
```

## How Roles Work

When a user signs up, they are automatically added as a `researcher`.

To make someone an admin or reviewer, run this in Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'person@example.com';

update public.profiles
set role = 'reviewer'
where email = 'person@example.com';
```

## Demo Workflow

1. Sign up as a researcher.
2. Create a submission.
3. Submit it for review.
4. Change your role to reviewer in Supabase.
5. Review the submission and approve/reject/request changes.
6. Change your role to admin to view admin controls and reporting.

## Resume Description

Research Workflow Management System | React, SQL, Supabase  
- Developed a structured workflow system for managing form submissions and approval tracking.
- Implemented role-based authentication, secure database workflows, and reporting functionality.
- Worked with relational databases and structured data models to support workflow organization.
- Strengthened experience with testing, debugging, and user-focused system design.
