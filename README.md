# Voice Sathi demo site

A static, public-safe review site for the Voice Sathi elderly wellbeing concept.

The dashboard uses anonymized demo content only. It is not a production authentication system: the demo login is intentionally client-side for hackathon review.

Demo login:

- Email: `demo@voicesathi.app`
- Password: `sathi-demo`

## Deploy

The site reads the latest record from `/.netlify/functions/bolna-webhook` on login and every 15 seconds. Configure the Bolna agent webhook URL to the deployed site’s `/.netlify/functions/bolna-webhook` endpoint. The function accepts Bolna POST events and serves the latest normalized wellbeing record to the dashboard.

For local webhook testing, run `node outputs/voice-sathi-webhook.js`; it accepts Bolna-style POST events at `/bolna/webhook` and exposes the latest record at `/api/latest`.
