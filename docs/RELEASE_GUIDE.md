# Bazar Dor — Release Guide

> Android ও iOS রিলিজের জন্য ধাপে ধাপে নির্দেশিকা এবং প্রোডাকশন রেডিনেস
> চেকলিস্ট। এই গাইডের কোনো কমান্ড এখানে চালানো হয়নি — শুধু প্রস্তুত করা হয়েছে।

---

## 1. Prerequisites

- Node.js 20+ এবং npm (প্রকল্পে `package-lock.json` আছে, তাই `npm` ব্যবহার করুন)।
- একটি Expo অ্যাকাউন্ট (https://expo.dev) — EAS Build/Submit এর জন্য।
- Android রিলিজের জন্য: Google Play Console অ্যাকাউন্ট (AAB আপলোডের জন্য)।
- iOS রিলিজের জন্য: Apple Developer Program অ্যাকাউন্ট (App Store Connect)।
- (ঐচ্ছিক) লোকাল নেটিভ টেস্টের জন্য Android Studio / Xcode।

### EAS CLI
```bash
npm install -g eas-cli
eas login
eas whoami
```
> লোকালি ইন্সটল না করতে চাইলে `npx eas-cli@latest <command>` ব্যবহার করুন।

---

## 2. Environment setup

- `.env.example` কপি করে `.env.local` (বা `.env`) তৈরি করুন।
- প্রয়োজন হলে API হোস্ট বদলান:
  ```bash
  EXPO_PUBLIC_BAZARDOR_API_URL=https://openapi.programming-hero.com/api/bazardor
  ```
- শুধু `EXPO_PUBLIC_` প্রিফিক্সযুক্ত ভ্যালু ক্লায়েন্টে যায়। কোনো গোপন
  ক্রেডেনশিয়াল এখানে রাখবেন না।
- ভুল/আপেক্ষিক URL দিলে অ্যাপ স্বয়ংক্রিয়ভাবে verified live API-তে ফিরে যায়।

---

## 3. EAS configuration (`eas.json`)

বর্তমান প্রোফাইল:

| Profile | Distribution | Android output | ব্যবহার |
| --- | --- | --- | --- |
| `development` | internal (dev client) | APK | লোকাল ডেভেলপমেন্ট |
| `preview` | internal | APK | টেস্টারদের জন্য APK |
| `production` | store | AAB | Play Store / App Store |

- `production`-এ `autoIncrement: true` — version/build number স্বয়ংক্রিয় বাড়ে।
- `submit.production` খালি রাখা হয়েছে; `eas submit` চালানোর সময় প্রম্পট
  অনুসরণ করবেন।

প্রথমবার প্রজেক্ট লিংক করতে:
```bash
eas init
```
`app.json`-এ `extra.eas.projectId` যোগ হবে (স্বয়ংক্রিয়)।

---

## 4. Android build

### টেস্টারদের জন্য APK (internal)
```bash
eas build --platform android --profile preview
```
বিল্ড শেষে ডাউনলোড লিংক/QR দেবে। ডিভাইসে ইনস্টল করে টেস্ট করুন।

### Play Store-এর জন্য AAB (production)
```bash
eas build --platform android --profile production
```
- প্রথম প্রোডাকশন বিল্ডে EAS নিজে একটি keystore তৈরি/নিয়ন্ত্রণ করবে।
- নিজের keystore ব্যবহার করতে `eas credentials` ব্যবহার করুন।

---

## 5. iOS build

```bash
eas build --platform ios --profile production
```
- Apple Developer অ্যাকাউন্ট ও App Store Connect credentials লাগবে।
- EAS provisioning profile ও certificate স্বয়ংক্রিয়ভাবে ম্যানেজ করবে
  (প্রম্পটে Apple ID দিতে হবে)।

---

## 6. APK installation (Android)

1. বিল্ড লিংক থেকে `.apk` ডাউনলোড করুন।
2. ফোনে “Unknown sources / Install unknown apps” অনুমতি দিন।
3. ফাইলটি খুলে ইনস্টল করুন।
   - অথবা USB দিয়ে: `adb install path/to/app.apk`

---

## 7. AAB preparation (Play Store)

1. `production` প্রোফাইলে AAB তৈরি করুন (উপরের কমান্ড)।
2. Google Play Console → নতুন অ্যাপ তৈরি → Internal testing → AAB আপলোড।
3. Store listing পূরণ করুন (নিচের চেকলিস্ট দেখুন)।
4. Internal → Closed → Production ধাপে ধাপে রোলআউট।

> AAB সরাসরি ফোনে ইনস্টল হয় না; Play Console-এর মাধ্যমে ডিস্ট্রিবিউট হয়।

---

## 8. Store submission preparation

### Android (Play Console)
- App name: `Bazar Dor`
- Package: `com.prantodev.bazardor`
- Icon: `./assets/images/icon.png` (1024×1024)
- Feature graphic + phone screenshots (আপনাকে তৈরি করতে হবে)
- Short & full description (বাংলা)
- Privacy policy: অ্যাপ কোনো ব্যক্তিগত তথ্য/লোকেশন সংগ্রহ করে না; আলাদা অনলাইন
  পলিসি পেজ না থাকলে Play Console-এর data-safety ফর্মে “no data collected”
  ঘোষণা করুন।
- Content rating questionnaire
- Data safety form

### iOS (App Store Connect)
- Bundle ID: `com.prantodev.bazardor`
- App icon 1024×1024 (App Store) — `icon.png` থেকে রিসাইজ করা যাবে
- Screenshots (৬.৭" ও ৫.৫")
- Description, keywords (বাংলা + প্রাসঙ্গিক ইংরেজি)
- Privacy nutrition label: কোনো ডেটা সংগ্রহ নেই
- Age rating

---

## 9. Common build troubleshooting

| সমস্যা | সমাধান |
| --- | --- |
| `eas build` এ লগইন চায় | `eas login` করুন; CI-তে `EXPO_TOKEN` সেট করুন। |
| Version conflict | `app.json`-এ `version`/`versionCode`/`buildNumber` বাড়ান (production প্রোফাইলে autoIncrement আছে)। |
| iOS credential error | `eas credentials` দিয়ে certificate/profile রিসেট করুন। |
| Android keystore হারানো | EAS-নিয়ন্ত্রিত keystore ব্যবহার করুন; নিজের হলে ব্যাকআপ রাখুন। |
| API কল ফেল করছে | `EXPO_PUBLIC_BAZARDOR_API_URL` ঠিক আছে কিনা দেখুন; ভুল হলে অ্যাপ live API-তে ফিরে যায়। |
| Font render issue | `assets/fonts/` এর Noto Sans Bengali ফাইল অক্ষত আছে কিনা যাচাই করুন। |
| Splash আটকে থাকে | `expo-splash-screen` কনফিগ ও `_layout.tsx`-এর hide লজিক যাচাই করুন। |
| Bundle size বেশি | অব্যবহৃত অ্যাসেট বাদ দিন; `expo export` দিয়ে যাচাই করুন। |
| `npm audit` moderate | Expo টুলিং-নির্ভর transitive; `--force` করলে Expo downgrade হয়, এড়িয়ে চলুন। |

---

## 10. Pre-release verification commands

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
npm run verify:search        # live API + storage logic
npm run brand:icons          # আইকন রিজেনারেট (প্রয়োজন হলে)
npx expo export --platform android
npx expo export --platform ios
```

---

## 11. Production readiness checklist

### Branding & config
- [x] App name `Bazar Dor`
- [x] Android package `com.prantodev.bazardor`
- [x] iOS bundle ID `com.prantodev.bazardor`
- [x] Version `1.0.0`, build/version code `1`
- [x] App icon (branded)
- [x] Android adaptive icon (foreground + monochrome)
- [x] Splash screen
- [x] Bengali fonts bundled locally
- [x] Status bar follows theme
- [x] Keyboard mode `resize` (Android)

### Features
- [x] Splash gate + onboarding
- [x] Home, categories, product listing, product details
- [x] Search (Bengali + English), history, filters, sorting
- [x] Favorites with persistence + storage-error handling
- [x] Profile, settings, theme (light/dark/system), about
- [x] API loading/error/retry + caching, no duplicate requests
- [x] No WebView (native RN only)

### Code quality
- [x] `tsc --noEmit` pass
- [x] `expo lint` pass
- [x] `expo-doctor` 20/20
- [x] `verify:search` pass
- [x] Android/iOS/web JS bundles export

### Before store release (manual)
- [ ] EAS Android build (APK/AAB) actually run
- [ ] EAS iOS build actually run
- [ ] Physical Android device QA (19 test cases below)
- [ ] Physical iOS device QA
- [ ] Store screenshots + descriptions prepared
- [ ] Privacy / data-safety forms completed
- [ ] Version bumped for the actual store submission

---

## 12. Manual device test matrix (must be done on hardware)

1. Fresh app launch
2. Onboarding (first run) + skip/next
3. Home screen loads live data
4. Categories grid + counts
5. Product listing by category
6. Product details
7. Bengali search (চাল)
8. English search (CHAL)
9. Search history persistence
10. Filtering (category + price)
11. Sorting (price asc/desc, name)
12. Favorites add/remove, hearts in sync
13. App restart → favorites + history + theme persist
14. Theme switching (light/dark/system)
15. API failure handling (retry)
16. Internet unavailable state
17. Navigation (back, tabs, deep links)
18. Android compatibility (keyboard, back button)
19. iOS configuration (safe area, status bar)

> এই ১৯টি ধাপের যেকোনো একটি এখানে চালানো হয়নি; এগুলো ডিভাইসে ম্যানুয়ালি
> যাচাই করতে হবে।
