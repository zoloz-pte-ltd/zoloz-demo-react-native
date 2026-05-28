# Zoloz React Native Demo

This is a React Native demo application that integrates the ZOLOZ SDK for identity verification services.

## Prerequisites

### Environment Setup

Before starting, ensure you have the following installed:
- Node.js (v18 or later recommended)
- React Native development environment. Refer to the [React Native Environment Setup Guide](https://reactnative.dev/docs/environment-setup).

### JDK 17 Installation (Required for Android)

1. Install JDK 17 using Homebrew:
```bash
brew install openjdk@17
```

2. Verify the installation:
```bash
java -version
```

Expected output:
```
openjdk version "17.0.12" 2024-07-16
OpenJDK Runtime Environment Homebrew (build 17.0.12+0)
OpenJDK 64-Bit Server VM Homebrew (build 17.0.12+0, mixed mode, sharing)
```

## Installation

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Native Configuration

#### Android Configuration

1. The Android Gradle plugin is already included via `react-native-gradle-plugin`.

2. The following configurations are already set in `android/build.gradle`:
```gradle
buildscript {
    ext {
        // ...
        Zolozkit_compileSdkVersion = compileSdkVersion
        Zolozkit_minSdkVersion = minSdkVersion
        Zolozkit_targetSdkVersion = targetSdkVersion
    }
}
```

3. AndroidX and Jetifier are enabled in `android/gradle.properties`:
```properties
android.useAndroidX=true
android.enableJetifier=true
```

4. Additional Android dependencies are configured in `android/app/build.gradle`:
```gradle
implementation 'androidx.localbroadcastmanager:localbroadcastmanager:1.0.0'
```

#### iOS Configuration

1. The Podfile is already configured with the ZOLOZ private spec:
```ruby
source 'https://github.com/zoloz-pte-ltd/zoloz-demo-ios'
pod 'zolozkit'
```

2. Install Pods:
```bash
cd ios
bundle install
bundle exec pod install
```

3. **Xcode 15+ Configuration**: If you encounter linking issues (e.g., duplicate symbols) with Xcode 15+, add the following linker flag:
   - Open `ZolozRNDemo.xcworkspace` in Xcode
   - Go to **Target > Build Settings > Other Linker Flags**
   - Add: `-ld64`

### Step 3: Configure UI Resources (Optional)

To use custom UI configurations (Chameleon), the `config_realId.zip` file is shared between Android and iOS in the `shared-assets/` directory. It will be automatically copied during the build process.

## Running the Application

### Start Metro Bundler

```bash
npm start
```

### Run on Android

```bash
npm run android
```

### Run on iOS

```bash
npm run ios
```

## SDK Usage Guide

### 1. Import ZolozKit

```javascript
import { NativeModules } from 'react-native';
const { ZolozKit } = NativeModules;
```

### 2. Get Device Meta Info

Use the `getMetaInfo` method to retrieve ZOLOZ SDK and device metadata. This metadata is required for initializing the transaction.

```javascript
ZolozKit.getMetaInfo((metainfo) => {
  console.log(metainfo);
  // Send this metainfo to your server to initialize the transaction
});
```

### 3. Initialize Transaction

Your mobile app should send the metaInfo to your backend server, which will call the ZOLOZ initialize API to get the `clientCfg`. The server then returns this configuration to the mobile app.

### 4. Start the Transaction

Use the `clientCfg` obtained from your server to start the transaction:

```javascript
const { ZLZ_LOCAL_KEY, ZLZ_CHAMELEON_KEY } = ZolozKit.getConstants();

ZolozKit.start(
  clientCfg,  // The client configuration from your server
  {
    [ZLZ_LOCAL_KEY]: 'en',  // Language setting
    [ZLZ_CHAMELEON_KEY]: chameleonPath  // Path to UI config (optional)
  },
  (result) => {
    // Handle the result
    console.log(result);
    // result returns true when the user successfully completes the flow
  }
);
```

### Transaction Result

The result contains a status code indicating the transaction state:
- When `result` returns `true`, the end-user has successfully completed the entire interaction flow.

## Project Structure

```
zoloz_demo_rn/
├── shared-assets/          # Shared resources for both platforms
│   └── config_realId.zip # UI configuration file
├── android/                # Android native code
├── ios/                    # iOS native code
├── App.js                  # Main application component
└── package.json
```

## Troubleshooting

### Android Build Issues

1. **Gradle sync failures**: Ensure JDK 17 is properly installed and configured.
2. **Missing dependencies**: Run `npm install` and ensure all packages are installed correctly.

### iOS Build Issues

1. **Pod installation failures**: Ensure you have run `bundle install` before `pod install`.
2. **Xcode 15 linking errors**: Add `-ld64` to **Other Linker Flags** in Build Settings.

### Common Issues

1. **Chameleon file not found**: Ensure `config_realId.zip` exists in the `shared-assets/` directory.
2. **Network errors**: The demo uses a hardcoded server address. Update the `host` state in `App.js` to point to your server.

## Documentation

For more information about the ZOLOZ SDK, refer to the official documentation:
- [ZOLOZ React Native Integration Guide](https://docs.zoloz.com/zoloz/saas/cn/8b-yys1j)
- [ZOLOZ Native App SDK Integration](https://docs.zoloz.com/zoloz/saas/cn/8b-yys1j)

## License

See [LICENSE.md](./LICENSE.md) for license information.
