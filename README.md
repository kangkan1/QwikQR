# QwikQR

QwikQR is an Expo and React Native app for scanning, creating, and sharing QR codes and barcodes.

## Run on an Android emulator

You need Android Studio with an Android Virtual Device (AVD) created, plus Node.js dependencies installed.

1. From the project directory, start the emulator in a terminal. This project has an AVD named `Medium_Phone`:

   ```bash
   "$HOME/Library/Android/sdk/emulator/emulator" -avd Medium_Phone
   ```

   If your AVD has a different name, list available devices with:

   ```bash
   "$HOME/Library/Android/sdk/emulator/emulator" -list-avds
   ```

2. Wait for Android to finish booting. In a second terminal, go to the project directory and start Expo:

   ```bash
   npm install
   npm run android
   ```

Expo starts the development server and opens QwikQR in the running emulator. Keep the Expo terminal open while using the app. If Android SDK tools are installed in a different location, replace the path in the emulator command with your SDK location.

## Run with Expo Go

Install Expo Go on your Android phone or iPhone, then start the development server from the project directory:

```bash
npm start
```

Scan the QR code shown in the terminal using Expo Go. Keep the phone and computer on the same Wi-Fi network. If local network discovery is unavailable, start Expo in tunnel mode:

```bash
npx expo start --tunnel
```

This opens the current QwikQR app in Expo Go. The camera scanner feature is planned for Phase 2 and is not available yet.

## Project structure

- `src/app/` contains Expo Router route entry points and the root layout.
- `src/screens/` contains screen UI.
- `src/components/` contains reusable UI components.
- `src/constants/` and `src/hooks/` contain shared theme values and hooks.
- `assets/` contains app icons and other static images.
- `app.json` contains Expo configuration.
- `tsconfig.json` contains TypeScript configuration.
