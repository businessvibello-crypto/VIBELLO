# VIBELLO

VIBELLO includes a prompt-to-mobile-app concept builder at `builder.html`. It generates a set of app screens, lets you preview each screen, saves a project in the browser, and exports the result as JSON.

The VIBELLO social app prototype is available at `app.html`. It includes Firebase email/password sign-in and registration, Google sign-in, password reset, and a mobile-friendly starter feed.

## Configure authentication

1. Create a Firebase project and register a web app.
2. Copy the web app configuration into `firebase-config.js`.
3. In Firebase Console, enable **Email/Password** and **Google** under Authentication > Sign-in method.
4. Add the deployed site’s domain under Authentication > Settings > Authorized domains.

`firebase-config.js` contains public web app identifiers, not a service-account key. Never put a Firebase service-account key in this repository or browser code. The app requires these settings before it can authenticate users.

## Deploy

The builder's generation endpoint is a Vercel serverless function. Deploy the repository to Vercel and add `OPENAI_API_KEY` as an environment variable in the project settings. The key stays on the server and must not be added to client-side code or committed to the repository.

After setting the variable, open `/builder.html` on the deployed site. The builder uses the OpenAI `gpt-4o-mini` model. GitHub Pages can serve the static pages, but it does not run the `/api/generate` endpoint.
