# VIBELLO

VIBELLO includes a prompt-to-mobile-app concept builder at `builder.html`. It generates a set of app screens, lets you preview each screen, saves a project in the browser, and exports the result as JSON.

## Deploy

The builder's generation endpoint is a Vercel serverless function. Deploy the repository to Vercel and add `OPENAI_API_KEY` as an environment variable in the project settings. The key stays on the server and must not be added to client-side code or committed to the repository.

After setting the variable, open `/builder.html` on the deployed site. The builder uses the OpenAI `gpt-4o-mini` model. GitHub Pages can serve the static pages, but it does not run the `/api/generate` endpoint.
