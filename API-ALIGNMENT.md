# Frontend / backend API alignment

## Local development API
- Backend default port: `9291` (configured in `src/config/env.ts`).
- Backend API prefix: `/api` (mounted in `src/app.ts`).
- Frontend default API base URL: `http://localhost:9291/api`.
- Copy `.env.example` to `.env.local` in the frontend project and `.env.example` to `.env` in the backend project, then fill the backend secrets/database values.

## Frontend conventions
- All API modules use the shared Axios instance at `src/services/api/client.ts`.
- The shared client enables credentialed requests for the backend's HttpOnly admin cookie.
- Auth forms use React Hook Form + Zod resolver and shared schemas in `src/lib/validation/auth.schema.ts`.
- Set `NEXT_PUBLIC_USE_MOCK_API=false` to use the real backend.

## Backend conventions
- Express routes are mounted under `/api`.
- Request validation uses the shared `src/middleware/validate.ts` middleware and module-level Zod schemas.
- Auth recovery request schemas now live in `src/modules/admin/auth/auth.validation.ts`.

## Scope
The existing feature modules, endpoint paths, Prisma models, authorization rules, and mock-preview behavior are preserved. Only API configuration and auth validation organization were aligned. The uploaded archives contain `src` trees rather than complete project roots, so package installation and full production builds cannot be verified from these files alone.
