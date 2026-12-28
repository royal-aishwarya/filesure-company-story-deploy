# FileSure — Company Story Dashboard

A responsive React dashboard that turns the supplied fictional MCA-style filings into a readable company story.

## Features

- Company overview and key metrics
- Revenue and profit charts in ₹ lakh
- Chronological filing timeline
- Data-quality findings with handling notes
- Searchable filing register
- Download of the **original, unmodified JSON**
- Upload another JSON file to analyze it
- Friendly error state for invalid JSON or missing `filings` array
- Mobile and desktop layouts

## Requirements

- Node.js 20.19+ or 22.12+ recommended
- VS Code
- Internet connection for first-time package installation

## Run in VS Code

1. Extract the ZIP file.
2. Open VS Code.
3. Choose **File → Open Folder** and select `filesure-company-story`.
4. Open **Terminal → New Terminal**.
5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open the local URL printed in the terminal (normally `http://localhost:5173`).
7. Keep the terminal running while using the page. Press `Ctrl+C` to stop the development server.

## Production build

```bash
npm run build
npm run preview
```

The production-ready site is generated in `dist/`.

## Data handling decisions

- The source file in `public/filings.json` is never edited by the app.
- Duplicate detection compares the record content after normalizing supported date formats, so the two S1081 rows are treated as the same filing.
- Financial values are normalized to ₹ lakh: rupees ÷ 100,000; lakhs unchanged; crores × 100.
- FY 2021–22 explicitly marked `Revised` is selected for the primary financial series.
- FY 2020–21 is represented as missing, not as zero.
- The loan repayment / registration chronology conflict is flagged, not silently corrected.
- Unusual revenue movements are flagged for human review; filed values are retained.
- The JSON download exports the original loaded object, including duplicate records and original date formats.

## Deploy to Vercel

1. Create a public GitHub repository and push this project.
2. Sign in at https://vercel.com/ using GitHub.
3. Select **Add New → Project**, then import the repository.
4. Keep the detected Vite settings:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Click **Deploy**.
6. Open the public deployment URL in a private/incognito window to verify it does not require sign-in.

## Suggested Git commands

```bash
git init
git add .
git commit -m "Build FileSure company story dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/filesure-company-story.git
git push -u origin main
```

## Important before submission

- Test the app on a phone-sized viewport.
- Test original JSON download and custom JSON upload.
- Test an invalid JSON file and a valid JSON object without a `filings` array.
- Keep your real, unedited AI chat exports in `ai-chats/`. Do not fabricate chat exports. Add your own exports before pushing the repository.
- Record your own screen + face + voice demo. Do not read a generated script.
- Verify all four submission links in a signed-out browser before sending.

## Disclaimer

The supplied company and every figure are fictional. This dashboard is a take-home assignment demo, not legal, audit, accounting or investment advice.
