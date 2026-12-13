# A Question for You

A responsive React proposal experience with a playful, evasive “No” button,
animated opening lines, and a date-planning form.

## Run locally

```bash
npm install
npm run dev
```

## Connect the form

Copy `.env.example` to `.env` and set one integration:

- `VITE_MAKE_WEBHOOK_URL`: the Make webhook URL that receives the form JSON.
- `VITE_TALLY_FORM_URL`: a Tally form URL. The form answers are appended as
  query parameters and the Tally form opens in a new tab. Configure that Tally
  form to trigger your Make scenario.

If neither variable is set, the app runs in demo mode and shows a success state
without sending data.

### Make.com scenario

1. In Make, add a **Webhook → Custom webhook** module and copy its generated URL.
2. Put that URL in `.env` as `VITE_MAKE_WEBHOOK_URL`.
3. Add a **Google Sheets → Add a Row** module after the webhook.
4. Map the JSON fields: `name`, `email`, `plan`, `location`, `date`, `timing`,
   `firstChapter`, `note`, `submittedAt`, and `source`.
5. Add an **Email → Send an Email** module after Sheets. Use `email` as the
   recipient when the form should email the person who submitted it.
6. Rebuild/redeploy the app after changing `.env`.

Make generates the public webhook URL; the app is configured to POST JSON to
that URL. The browser must be able to reach the Make webhook over HTTPS.

The webhook receives:

```json
{
  "name": "Reebs",
  "email": "reebs@example.com",
  "plan": "dinner",
  "location": "mountains",
  "date": "2026-12-20",
  "timing": "19:00",
  "firstChapter": "The one with the good conversation",
  "consent": "full-spark",
  "note": "Optional note",
  "submittedAt": "ISO timestamp",
  "source": "The Proposal"
}
```

## Deploy with GitHub + Netlify

1. Create a GitHub repository and push this project.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Select the GitHub repository.
4. Netlify will detect the Vite build. Confirm:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Open **Site configuration → Environment variables** and add
   `VITE_MAKE_WEBHOOK_URL` with your Make webhook URL.
6. Deploy the site. Netlify will rebuild whenever GitHub receives a push.

A `netlify.toml` file is included so the app has a single-page-app redirect.
The webhook URL is bundled into the frontend at build time, so changing it in
Netlify requires a new deploy.
