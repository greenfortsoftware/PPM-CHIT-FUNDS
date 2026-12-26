# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Firebase setup

1. Create a Firebase project, add a Web app, and create a Cloud Firestore database.
2. Copy `.env.example` to `.env.local` and fill in the Firebase Web app values. Vite loads `.env.local` locally; add the same `VITE_FIREBASE_*` variables to the production hosting environment.
3. Publish the rules in `firestore.rules` in Firebase Console under **Firestore Database > Rules**.
4. Create `counters/enquiries` in Firestore with a numeric `count` equal to the last enquiry number already issued by Supabase. This keeps the global sequence going. Use `0` only if restarting the sequence is acceptable.
5. To preserve existing reviews, provide the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, create a Firebase service-account key and keep its file outside this repository, then set `GOOGLE_APPLICATION_CREDENTIALS` to its path. Run:

   ```sh
   node --env-file=.env.local scripts/migrate-reviews.mjs
   ```

   The migration preserves each Supabase review ID as its Firestore document ID. Keep the Supabase project until you verify the migrated reviews and enquiry-number sequence.

The Firebase Web config is intended to be public; Firestore Rules protect the data. Never put a Firebase service-account key in the frontend or commit it. Keep `.env.local` private as well. The Supabase SDK remains installed only for the one-time migration script; remove it and the Supabase environment variables after migration is verified.
