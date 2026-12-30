# ALMOST · Unfinished journeys

Capture a goal, inspect recurring barriers and replay a fictional workflow. Compare versions in the Intervention Lab and read the Impact Report. Each visitor gets a separate browser workspace. The hosted URL will not include your laptop's saved journeys.

## Get a shareable URL on Windows

1. Extract the ZIP into a new folder. Open the folder containing package.json and src. Keep your existing local project separate.
2. At https://github.com/new create an empty private repository called almost. Leave the starter README, license and gitignore options unchecked.
3. Click **uploading an existing file**. From File Explorer drag the extracted contents, including the src folder, onto GitHub. Commit the files. Check that package.json, package-lock.json and src appear together at the repository root. Never upload .env.local or a key.
4. At https://vercel.com/new sign in with GitHub and import the repository. If it is missing, grant Vercel access to this repository. Use Next.js, Node 24.x, root directory ./ and the standard build and output settings. Click Deploy. You can skip environment variables for the first demo.
5. When Ready appears, open Visit and copy the production URL. Check it in a private window before sharing. If it asks for a login, review the project's Deployment Protection settings. Share the production domain rather than a Vercel dashboard link.

## Optional Gemini review

The public demo works without AI credentials. For private AI review, add both values under Vercel project Settings > Environment Variables, scope them to Production, then redeploy.

| Variable | Value |
| --- | --- |
| GEMINI_API_KEY | Your private Google AI Studio key, restricted to the Gemini API where available |
| ALMOST_ACCESS_CODE | A different random password. Use 24 or more ASCII letters and digits, minimum 16 characters. |
| GEMINI_MODEL | Optional. Leave unset for automatic model selection or enter a supported Gemini text model ID without the models/ prefix. |

Keep these values out of GitHub, chats and screenshots. Never use NEXT_PUBLIC_ for them. On the deployed site, capture a fictional journey, open My journeys, select Investigate and expand Optional AI review. Enter only the private demo code in the code box. Review the text and click Send to Google Gemini. The API key remains on the server. Provider quotas, charges and data policies apply. No code is needed for local guidance. Visitors with the code can use your quota, so keep it private. The short cooldown is per server instance. Set provider quotas before broader use.

## Local development

Use Node 24 and run npm ci, npm test, npm run check, then npm run dev -- --port 3002. Visit http://127.0.0.1:3002/dashboard. Use npm run build to verify a production build. For local AI, set GEMINI_API_KEY in a git-ignored .env.local and restart the development server. The production AI endpoint requires HTTPS and the private code.

Demo journeys are fictional. Local trials and self-reported outcomes do not establish population-wide effects. Highlighted quotes verify text matches only. Treat AI explanations as hypotheses.
