# AI-Powered UGC NET Mock Test Platform

A complete, production-ready UGC NET Quiz Generator and CBT Platform built with Next.js, Prisma, Tailwind CSS, and Google Gemini AI.

## 🚀 Features

- **Gemini AI Quiz Generation:** Automatically generates conceptual, application-based, and analytical questions matching actual UGC NET trends.
- **CBT Interface:** Simulates the real UGC NET Computer Based Test environment with Question Palette, Mark for Review, and Timers.
- **Detailed Analytics:** Shows topic mastery, score progression, and AI-driven study recommendations.
- **Responsive Dashboard:** Beautiful Dark Mode UI using `shadcn/ui` and `Tailwind CSS`.
- **Database Architecture:** Uses `Prisma` ORM. (Currently configured with SQLite for zero-setup local dev, easily scalable to PostgreSQL).

## 🛠 Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS + shadcn/ui
- **Database:** Prisma ORM + SQLite
- **Authentication:** NextAuth.js (Credentials Provider for Demo)
- **AI Integration:** Google Gemini API (`@google/genai`)

## ⚙️ Getting Started

### 1. Configure Environment Variables

Edit the `.env` file in the root directory and ensure you have your real **Gemini API Key**:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="supersecretkey123"
NEXTAUTH_URL="http://localhost:3000"
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

The SQLite database is pre-configured. To reset or apply schema changes:

```bash
npx prisma generate
npx prisma migrate dev
```

### 4. Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## 📝 Demo Login
Since this is a demo environment, you can use **any email and password** to sign in. An account will be automatically provisioned for you upon login.

## 💡 Changing to PostgreSQL / MongoDB

To switch from SQLite to PostgreSQL:
1. Open `prisma/schema.prisma`
2. Change `provider = "sqlite"` to `provider = "postgresql"`
3. Update `DATABASE_URL` in `.env` to your Postgres connection string.
4. Run `npx prisma migrate dev --name init_postgres`
