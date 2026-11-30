# Spousle

A daily-games scoreboard for two. Open the site on both phones, play the day's games side by side, enter your own score, and the site picks each game's winner and keeps the stats.

React + Vite, hosted on GitHub Pages, with results synced live through Firebase Firestore.

## Run locally

```sh
npm install
npm run dev
```

With no Firebase config, the app runs in **demo mode** and saves results only in the browser. Open it in two tabs, choose a different player in each, and you can test the two-device flow.

## Customize

Everything lives in [src/config.js](src/config.js):

- `PLAYERS`: your names and emoji.
- `GAMES`: the games, in play order. Each one has a link and a scoring rule:
  - `choice`: tap one option (Wordle guesses, Connections mistakes)
  - `number`: type a score (Bracket City)
  - `manual`: no score, just tap who won

  Keep each `id` the same once you've started recording results.

## Set up Firebase (live sync between phones)

1. Go to <https://console.firebase.google.com> and click **Add project**. You can turn off Google Analytics.
2. In the project, open **Build → Firestore Database → Create database**. Pick a location near you and start in **production mode**.
3. Open the **Rules** tab, replace what's there with the rules below, and click **Publish**:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /sessions/{session} {
         allow read, write: if true;
       }
     }
   }
   ```
4. Go to **Project settings** (the gear icon) → **Your apps** → click the **Web** icon (`</>`) and register the app. You don't need Firebase Hosting.
5. Copy the `firebaseConfig` object it shows into `FIREBASE_CONFIG` in `src/config.js`.

The Firebase web config isn't a secret, so committing it is fine. With the rules above, though, anyone who finds the site could write to your scoreboard. That's fine for a private URL. If it ever matters, add Google sign-in and limit the rules to your two accounts.

## Deploy to GitHub Pages

1. Create a GitHub repo and push this project to the `main` branch.
2. In the repo, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Each push to `main` builds and deploys the site through [.github/workflows/deploy.yml](.github/workflows/deploy.yml). It goes live at `https://<your-username>.github.io/<repo-name>/`.
