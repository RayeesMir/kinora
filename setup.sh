#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# Kinora — AI Video Production Studio — Setup Script
# Run this with Claude Code to bootstrap the entire project
# ═══════════════════════════════════════════════════════════════

echo "🎬 Setting up Kinora — AI Video Production Studio..."
echo "=================================================="

# 1. Create Next.js project
echo "📦 Creating Next.js project..."
npx create-next-app@latest kinora \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --use-npm \
  --no-src-dir \
  --import-alias "@/*"

cd kinora

# 2. Install core dependencies
echo "📦 Installing core dependencies..."
npm install \
  prisma @prisma/client \
  next-auth @auth/prisma-adapter \
  zustand \
  recharts \
  framer-motion \
  @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities \
  lucide-react \
  class-variance-authority clsx tailwind-merge \
  zod \
  date-fns \
  nanoid

# 3. Install AI SDKs
echo "🤖 Installing AI SDKs..."
npm install \
  @anthropic-ai/sdk \
  openai \
  @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

# 4. Install dev dependencies
echo "🔧 Installing dev dependencies..."
npm install -D \
  @types/node \
  prettier prettier-plugin-tailwindcss

# 5. Initialize shadcn/ui
echo "🎨 Setting up shadcn/ui..."
npx shadcn-ui@latest init -y

# Add commonly used components
npx shadcn-ui@latest add button card input textarea select tabs dialog dropdown-menu toast badge separator scroll-area sheet tooltip avatar

# 6. Initialize Prisma
echo "🗄️ Initializing Prisma..."
npx prisma init

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy PROJECT-SPEC.md and CLAUDE.md to the project root"
echo "2. Update .env with your database URL and API keys"
echo "3. Copy the Prisma schema from PROJECT-SPEC.md Section 3"
echo "4. Run: npx prisma migrate dev --name init"
echo "5. Run: npm run dev"
echo ""
echo "Then ask Claude Code to start building Phase 1 features"
echo "referencing PROJECT-SPEC.md for the full specification."
