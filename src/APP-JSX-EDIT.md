# Add MyFinance Buddy to your existing App.jsx

Your uploaded `App.jsx` already contains the main dashboard and the profile photo uploader. Keep those parts unchanged. The buddy is a separate cartoon character and does not use the user's profile photo.

## 1. Add this import at the top of `src/App.jsx`

```jsx
import MiniBuddy from "./components/MiniBuddy";
```

Keep your existing imports (`supabase`, `Investments`, `AvatarUpload`, etc.).

## 2. Render the buddy once, near the end of the main app return

Find the final part of the signed-in app JSX. It currently ends approximately like this:

```jsx
        <footer>
          Made for mindful money moments <span>✦</span>
        </footer>
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
```

Insert the buddy after `</main>` and before the toast:

```jsx
        <footer>
          Made for mindful money moments <span>✦</span>
        </footer>
      </main>

      <MiniBuddy name={data.profile.name || "Buddy"} />

      {toast && <div className="toast">{toast}</div>}
    </div>
```

Do not add the buddy in multiple places. It should be rendered exactly once.

## 3. Copy the files into your repository

- Copy `src/components/MiniBuddy.jsx` into `src/components/MiniBuddy.jsx`.
- Copy `src/components/MiniBuddy.css` into `src/components/MiniBuddy.css`.
- Copy the three PNGs from `public/buddy/` into your project's `public/buddy/` folder.

Vite serves files in `public` from the site root, so the `/buddy/...` image paths in the component are correct.

## Outfit behaviour

The character rotates through three outfits based on the local calendar day: signature hoodie, striped shirt with mid-blue jeans, and night pajamas. It updates after midnight while the app remains open. The shirt/jeans and pajamas artwork is cropped from the supplied three-look character sheet. The shirt outfit crop is a visual asset; you can replace it later with a standalone transparent PNG without changing the React component.

The buddy wanders gently, idles, and randomly changes gestures/messages. The five controls let the user trigger gestures or cycle outfits manually.
