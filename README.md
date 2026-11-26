# Trident Cricket Scorer - Frontend

Mobile-first React app (Vite). Viewers see live scores without logging in; the
scorer logs in to manage teams, matches and ball-by-ball scoring.

## Run locally

Start the backend first, then:

```bash
npm install
npm run dev        # http://localhost:5180
```

To test on a phone, connect it to the same Wi-Fi and open the "Network" address
that `npm run dev` prints. The backend must have `CLIENT_ORIGIN=*` for this.

## Environment variables

| Name | Description |
| --- | --- |
| `VITE_API_URL` | Backend URL without a trailing slash. Required for production builds. Optional locally (defaults to port 5080 on the same host). |

It is read at **build time**, so rebuild after changing it.

## Deploy on Render

1. Deploy the backend first and copy its URL.
2. Push this folder to its own Git repository.
3. In Render choose **New > Blueprint** and select the repository.
4. Set `VITE_API_URL` to the backend URL.
5. Set the backend's `CLIENT_ORIGIN` to this site's URL and redeploy the backend.

On other static hosts: build with `npm run build`, publish `dist/`, and rewrite
all paths to `/index.html`.

## Using the app

**Scorer**

1. Login > **Teams & players**: add each team and its players.
2. **New match**: choose both teams, who is playing, and the overs.
3. **Start scoring**: toss, opening batters and bowler, then tap each ball.
4. For extras, select Wide / No ball / Bye / Leg bye, then tap the runs.
5. **OUT** records how the batter was dismissed.
6. **Undo last action** steps back one action at a time, even after the result.

After a run out, if the new batter should be at the other end, tap **Swap strike**.

**Viewers** open the site, or a match link sent with the **Share** button. Scores
update by themselves.
