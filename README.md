# Rick and Morty React Native App

A bare React Native application built with React Native 0.82.0, React 19, and React Navigation.

## Prerequisites

- Node.js >= 20
- JDK 17
- Android SDK with Android 15 (API 36) / NDK installed
- CocoaPods (for iOS on macOS)

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start Metro bundler**:
   ```bash
   npm start
   ```

3. **Run on Android**:
   ```bash
   npm run android
   ```

4. **Run on iOS**:
   ```bash
   npm run ios
   ```

## Available Scripts

- `npm run start`: Starts Metro packager
- `npm run android`: Runs the Android app on an emulator/device
- `npm run ios`: Runs the iOS app
- `npm run android:build`: Builds, installs, and launches the Release APK on connected devices
- `npm run android:clean`: Cleans the Android build cache
- `npm run test`: Runs Jest tests
- `npm run lint`: Runs ESLint
