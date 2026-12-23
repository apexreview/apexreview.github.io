# Apex Review
Science courses, practice exams and interactive tools. Plain HTML, CSS and JavaScript with Supabase for accounts, data and files. No build step.

## Setup
1. Create a Supabase project and run `supabase/migrations/0001_apex.sql`.
2. Put the project URL and publishable (public) key in `config.js`. Never use the secret or service_role key there.
3. Host this folder. On GitHub Pages: Settings, Pages, Deploy from a branch, main, root.
4. In Supabase, Authentication, URL Configuration: set the site URL and redirect URL to the site's address.
5. In Supabase, Authentication, Emails: connect your own email sender (SMTP) and keep email confirmation on.
6. Both founders sign up on the site. Once each confirms the account is theirs, run `supabase/make_owner.sql`.

## Files
- `core.js` data and scoring, `student.js` student pages, `quiz.js` quizzes, `admin.js` instructor pages
- `tools.js` science tools, `main.js` navigation, `hosted.js` accounts and storage, `seed.json` starter content
