# BriefReady
Paste a vague project request and get a draft brief: Confirmed, Unclear and Missing points, a checklist and client questions. A point is only Confirmed if its quote appears word-for-word in the request ("No quote, no Confirmed").

Run: `npm install`, copy `.env.example` to `.env.local` and add a Gemini key (https://aistudio.google.com/apikey), then `npm run dev`. Test the quote check: `npm test`.
Deploy: import the repo into Vercel and add GEMINI_API_KEY (and optionally GEMINI_MODEL) as environment variables.
No requests are stored. AI disclosure: Google Gemini is used for extraction; AI assistance was used to write code.
