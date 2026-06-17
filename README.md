# LinkLaunch AI — Free AI Marketing Website With Auto-Posting

LinkLaunch AI is a free static website starter that promotes an app or website from one pasted link.

It can:

- Generate promo captions for TikTok, Instagram, Facebook, YouTube, X, LinkedIn, Reddit, WhatsApp, and email
- Generate hashtags, SEO keywords, a UGC video script, outreach copy, a QR code, and a UTM tracking link
- Connect TikTok, Instagram, Facebook, and YouTube accounts with official OAuth
- Auto-post approved promotions to connected accounts through official platform APIs
- Run on Netlify free hosting with serverless functions

## Important truth

This project does not secretly post, scrape passwords, or bypass platform rules. Automatic posting works only after the account owner connects their account and the platform approves the correct posting permissions.

## Files

```txt
index.html
styles.css
script.js
netlify.toml
.env.example
package.json
netlify/functions/_utils.js
netlify/functions/oauth-start.js
netlify/functions/oauth-callback.js
netlify/functions/social-status.js
netlify/functions/disconnect.js
netlify/functions/publish.js
```

## How auto-posting works

1. User pastes an app or website link.
2. LinkLaunch AI generates the promo kit.
3. User connects TikTok, Instagram, Facebook, or YouTube.
4. User selects the connected platforms.
5. User adds a public image or video URL if the platform requires media.
6. User clicks **Auto-post now**.
7. The Netlify Function uses the encrypted OAuth token to publish through the official API.

## Platform support

### Facebook

Posts to an authorized Facebook Page.

Supported:

- Text + link post
- Photo post from public image URL
- Video post from public video URL

Needed permissions commonly include:

- `pages_show_list`
- `pages_read_engagement`
- `pages_manage_posts`

### Instagram

Posts to an Instagram Professional account connected to a Facebook Page.

Supported:

- Image post from public image URL
- Reel from public video URL

Needed permissions commonly include:

- `instagram_basic`
- `instagram_content_publish`
- `pages_show_list`
- `pages_read_engagement`
- `business_management`

### TikTok

Uses TikTok Content Posting API Direct Post.

Supported:

- Video post from a public video URL on a verified domain or URL prefix

Needed permissions commonly include:

- `user.info.basic`
- `video.publish`
- `video.upload`

TikTok developer app review may be required before public posting is allowed.

### YouTube

Uses YouTube Data API video upload.

Supported:

- Video upload from a public video URL

Needed permission:

- `https://www.googleapis.com/auth/youtube.upload`

This starter keeps YouTube uploads small enough for free serverless hosting. Large videos should use a dedicated resumable upload server or object-storage upload flow.

## Deploy on Netlify

1. Upload the whole folder to Netlify.
2. Make sure the build settings are:

```txt
Publish directory: .
Functions directory: netlify/functions
```

The included `netlify.toml` already sets this.

3. Add environment variables from `.env.example`.
4. Redeploy the site.

## Environment variables

```env
SITE_URL=https://your-netlify-site.netlify.app
TOKEN_ENCRYPTION_KEY=replace-with-a-long-random-secret
MAX_UPLOAD_BYTES=47185920

TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=

META_APP_ID=
META_APP_SECRET=
META_GRAPH_VERSION=v23.0

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Use a long random value for `TOKEN_ENCRYPTION_KEY`. Do not share it publicly.

## OAuth callback URLs

Use these callback URLs in each developer dashboard.

```txt
TikTok:
https://your-netlify-site.netlify.app/.netlify/functions/oauth-callback?provider=tiktok

Meta / Facebook / Instagram:
https://your-netlify-site.netlify.app/.netlify/functions/oauth-callback?provider=facebook
https://your-netlify-site.netlify.app/.netlify/functions/oauth-callback?provider=instagram

Google / YouTube:
https://your-netlify-site.netlify.app/.netlify/functions/oauth-callback?provider=youtube
```

## Local testing

Install Netlify CLI and run:

```bash
npm install
npm run dev
```

Create a local `.env` file based on `.env.example`.

## Media requirements

For auto-posting to TikTok, Instagram, Facebook video, and YouTube, enter a public media URL in the publish box.

Examples:

```txt
https://your-site.netlify.app/demo-video.mp4
https://your-site.netlify.app/promo-image.jpg
```

A link to an App Store page or website is not a video file. For video platforms, you still need a real video URL.

## Notes for production

- Store tokens in a real database if you want persistent multi-user accounts beyond a cookie-based starter.
- Add a dashboard for scheduled posts if you want posts to run later when the browser is closed.
- Use a queue or worker for large YouTube videos.
- Go through app review for public production posting permissions.
