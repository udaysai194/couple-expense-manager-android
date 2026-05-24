# Build Instructions — Couple Expense Manager Android

## Option 1: GitHub Actions (Easiest — No Android Studio Required)

1. Create a new GitHub repository
2. Push this entire folder to it:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. Go to your repo on GitHub → **Actions** tab
4. The **Build Android APK** workflow will run automatically
5. Once done (~5 minutes), click the workflow run → **Artifacts** → download `couple-expense-manager-debug.zip`
6. Unzip to get `app-debug.apk` — install it on your Android phone!

> You can also trigger a build manually anytime from Actions → "Build Android APK" → "Run workflow"

---

## Option 2: Android Studio (Local Build)

1. Install [Android Studio](https://developer.android.com/studio)
2. Open Android Studio → **Open** → select the `android/` folder inside this project
3. Wait for Gradle sync to complete
4. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
5. APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Option 3: Command Line (If Android SDK Installed)

```bash
# From the project root
npm install
npm run build
npx cap sync android

# Build APK
cd android
./gradlew assembleDebug

# APK location:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Install on Android Phone

- Transfer the `.apk` file to your phone
- On your phone: Settings → Security → Enable "Install unknown apps"
- Tap the APK file to install

---

## App Details

- **Package name:** com.coupleexpense.app
- **API backend:** https://couple-expense-manager-production.up.railway.app
- **Min Android version:** Android 5.1 (API 22)
