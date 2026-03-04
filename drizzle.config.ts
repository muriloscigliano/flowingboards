import { defineConfig } from 'drizzle-kit';

process.loadEnvFile?.();

export default defineConfig({
  schema: './src/lib/schema.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/flowingboards'
  },
  strict: true,
  verbose: true
});
