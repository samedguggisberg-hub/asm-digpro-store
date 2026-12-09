# ASM DigPro storefront

Static storefront for ASM DigPro. Product details load from `products.json`; lead submissions
are sent to the Supabase Edge Function in `supabase/functions/submit-lead`.
The site includes a web app manifest and service worker for installability and offline
access to the storefront shell, product catalog, and product images after the first visit.

## Deploy the lead endpoint

The endpoint must be deployed and configured before the site can save leads. From a
Supabase CLI project linked to the target project:

```powershell
supabase secrets set SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
supabase secrets set STOREFRONT_ORIGIN=https://YOUR_PUBLISHED_STOREFRONT_ORIGIN
supabase functions deploy submit-lead
```

Set these values in the Supabase Function secret store, not in this repository or
browser JavaScript. Keep the service-role key private. `STOREFRONT_ORIGIN` must exactly
match the published site origin (scheme and host, no trailing slash). The function
allows requests only from that origin and applies a best-effort per-instance rate cap.
Without deployment, forms report that the lead could not be saved.
