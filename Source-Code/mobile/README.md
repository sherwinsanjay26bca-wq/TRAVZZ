# NestBox Containers Mobile

Expo mobile companion for the NestBox Containers Next.js application.

## Setup

```powershell
npm install
copy .env.example .env
npm start
```

Set `EXPO_PUBLIC_API_URL` to the reachable Next.js server URL. For a physical
device, use the computer LAN address rather than `localhost`.

## Scripts

```powershell
npm start
npm run android
npm run ios
npx tsc --noEmit
npx eas build --platform android --profile preview
```
