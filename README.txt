World Explorer PWA
1. Create a Supabase project. Run schema.sql in SQL Editor.
2. Put Project URL and publishable/anon key in config.js. NEVER use service_role key.
3. Host the folder on HTTPS (e.g. static hosting). PWA install works on supported browsers via HTTPS, not file://.
4. Enable email confirmation and configure site URL in Supabase Auth.
5. Global data: OpenStreetMap Nominatim for location, Overpass for nearby cities, attractions and hotels; countriesnow.space for states where available. Public endpoints have rate limits. Production needs caching, proper data licensing and dedicated provider capacity.
6. Comments sync only after Supabase setup; image uploads remain local-only until private storage and moderation are implemented.
7. No Android APK or iOS IPA is included; this is an installable web app (PWA) after deployment.
