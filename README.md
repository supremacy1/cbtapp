# JAMBSharp CBT

JAMBSharp is a React Native CBT practice app backed by the existing Express/MySQL API and PHP admin pages.

## Features

- Student registration with name, phone number, email, and password
- Post-login exam-type selection (JAMB, WAEC, or Post-UTME), saved to the user's profile
- Subject selection, 40-question practice, and timed exam mode
- Question navigation, answer review, and an in-exam calculator
- Scored results with correct answers and explanations
- Weekly top-10 leaderboard
- Manual and AI-generated questions held for admin approval before they appear in the app

## Local setup

1. Apply the migrations in order to the existing `cbt_app` database:

   ```sh
   mysql -u root -p cbt_app < server/migrations/001_exam_app.sql
   mysql -u root -p cbt_app < server/migrations/002_exam_type_after_login.sql
   mysql -u root -p cbt_app < server/migrations/003_seed_jamb_subjects.sql
   ```

   If migration `001` was already applied, apply any later migrations that have not been run. Migration `003` adds the built-in JAMB subjects missing from the `exams` table.

2. Configure `server/.env` with the MySQL connection values and a long random `JWT_SECRET`. Keep secrets out of the mobile app and source control.
3. Start the API in one terminal:

   ```sh
   cd server
   npm start
   ```

4. Start Metro from the repository root in another terminal:

   ```sh
   npm start
   ```

5. Start Android:

   ```sh
   npm run android
   ```

The mobile API base URL is configured with `API_HOST` in `src/services/api.js`. Set it to the host computer's LAN address for a physical device, and keep both devices on the same network with incoming connections allowed on port 5000.

## Admin

Serve the `admin` directory through PHP with PDO MySQL enabled, then open `login.php`. The admin pages support subject creation, manual question entry, AI question generation, and pending-question approval. AI generation includes built-in JAMB and WAEC subject/topic choices; Post-UTME subjects remain configurable under Manage Subjects. Migration `003` preloads the built-in JAMB subjects; a WAEC subject is added to the exams table when questions are first generated for it.

AI generation uses the Groq chat completions API. Copy `.env.example` to `.env`, add your `GROQ_API_KEY`, and optionally change `GROQ_MODEL` (defaults to `llama-3.3-70b-versatile`). The PHP admin loads this file from the project root; `.env` is ignored by Git. Generated questions remain pending until an administrator approves them.

## Checks

```sh
npm test -- --runInBand
npm run lint
```
