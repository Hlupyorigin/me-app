# Deploy

This project is prepared for a free Vercel + Supabase deployment.

## 1. Supabase

1. Create a Supabase account.
2. Create a new project, for example `me-app`.
3. Open **SQL Editor**.
4. Paste and run the contents of `supabase-schema.sql`.
5. Open **Project Settings -> API**.
6. Copy:
   - `Project URL`
   - `service_role` secret key

Keep the `service_role` key private. It belongs only in server environment variables.

## 2. Vercel

1. Create a Vercel account.
2. Push this project to GitHub.
3. Import the GitHub repo in Vercel.
4. Use the default Vite build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`

## 3. Environment Variables

Set these in Vercel:

```env
VITE_USE_API=true
VITE_API_URL=/api
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_PASSWORD=your-admin-password
MAINTENANCE_MODE=true
GEMINI_API_KEY=optional-server-side-gemini-key
```

`GEMINI_API_KEY` is optional. If it is set, the server uses it for finance parsing. If it is not set, the app uses the Gemini key saved in profile settings.

## 4. Admin Access

With `MAINTENANCE_MODE=true`, public visitors see `Under Maintenance`.

Enter `ADMIN_PASSWORD` on that screen to unlock the app. The server sets an HttpOnly cookie for the browser.

## 5. Local Cloud-Like Mode

```bash
npm run dev:live
```

Without Supabase environment variables, the server falls back to `data/users.json`.
