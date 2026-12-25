# Luxury Events by Fola

A responsive event-planning website for Luxury Events by Fola.

## Tech stack
- React
- TypeScript
- Vite
- Tailwind CSS
- Supabase (optional enquiry storage)

## Run locally
```bash
npm install
npm run dev
```

## Build for production
```bash
npm run build
```
The production website is generated in the `dist` folder.

## Deploy on Render
Create a **Static Site** connected to this GitHub repository and use:
- Build command: `npm install && npm run build`
- Publish directory: `dist`

For the event enquiry form to save submissions, configure these environment variables in Render:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The matching Supabase table migration is in `supabase/migrations/`. Do not put service-role keys or other private secrets in frontend environment variables.
