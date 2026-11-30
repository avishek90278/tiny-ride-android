export interface GuideStep {
  id: string;
  number: string;
  title: string;
  duration: string;
  summary: string;
  whatYouDo: string[];
  beginnerTip: string;
  linkedFileId?: string;
}

export const BEGINNER_ROADMAP_STEPS: GuideStep[] = [
  {
    id: 'step-1-playtest',
    number: '01',
    title: 'Playtest the 3D Multiverse Mechanics Here First',
    duration: '3 min',
    summary:
      'Before packaging an Android APK, test the full Tiny Ride loop right here in your browser: 3 cosmic dimensions, 3 RC machines, 3-life chassis system, touch + gyro steering, and stunt flips.',
    whatYouDo: [
      'Try Sanctum Mirror Dimension, Bifrost Cosmic Citadel, and Subatomic Quantum Nexus from the Title screen.',
      'Test both Thumb Touch controls and Gyroscope tilt steering on your phone.',
      'Notice how mid-air stunt tricks build Nitro boost and score multipliers.',
    ],
    beginnerTip:
      'Real studios always validate jump arcs, speed feel, and camera angles in a fast playable build before uploading to an app store.',
  },
  {
    id: 'step-2-stack',
    number: '02',
    title: 'Understand Your Android 13+ 120fps Stack',
    duration: '4 min',
    summary:
      'Instead of mixing conflicting frameworks (Flutter + UE5 Nanite/Lumen + Compose), your clean native stack pairs Kotlin + Jetpack Compose MVVM with Google Filament (Vulkan) and Google AdMob.',
    whatYouDo: [
      'Kotlin + Jetpack Compose renders every menu, HUD counter, and thumb pad natively.',
      'MVVM (GameViewModel + StateFlow) separates game state from Compose UI so 120Hz rendering never stutters.',
      'Google Filament 1.81.0 runs PBR materials & image-based lighting directly on Android Vulkan.',
    ],
    beginnerTip:
      'Desktop Unreal Engine 5 Nanite & Lumen require multi-GB builds and desktop GPUs—Filament Vulkan gives you sharp lighting at true 120fps in a ~22 MB app.',
    linkedFileId: 'app-gradle',
  },
  {
    id: 'step-3-download',
    number: '03',
    title: 'Download Your Play-Store & AdMob-Ready Android ZIP',
    duration: '1 min',
    summary:
      'Switch to the "Android Code & APK" tab and tap Download APK Kit (.zip). It includes Gradle API 35 scripts, Kotlin MVVM code, Vulkan renderer, AdMobManager.kt, app-ads.txt, Privacy Policy, and the cloud build script.',
    whatYouDo: [
      'Open the Android Code & APK tab in this studio.',
      'Tap "Download APK Kit (.zip)" to save tiny-ride-android13-vulkan-kit.zip on your phone.',
      'Use your phone’s built-in Files app to extract the ZIP so you can inspect every file.',
    ],
    beginnerTip:
      'Zero PC or Android Studio installation is needed—GitHub’s free Linux servers compile both .apk and Play Store .aab bundles for you.',
    linkedFileId: 'github-workflow',
  },
  {
    id: 'step-4-github',
    number: '04',
    title: 'Create a Free GitHub Repository on Your Phone',
    duration: '3 min',
    summary:
      'GitHub hosts your Kotlin files, gives you 2,000 free cloud build minutes every month via GitHub Actions, AND gives you free GitHub Pages hosting for your Privacy Policy and app-ads.txt.',
    whatYouDo: [
      'Open github.com in Chrome on your phone and sign in (or create a free account).',
      'Tap the + icon -> New repository -> name it tiny-ride-android -> Create repository.',
      'Upload the extracted project files (keep exact paths like .github/workflows/build-apk.yml and docs/app-ads.txt).',
    ],
    beginnerTip:
      'Tip on mobile Chrome: turn on "Desktop site" in Chrome’s three-dot menu when uploading folders to GitHub so drag-and-drop works smoothly.',
    linkedFileId: 'readme',
  },
  {
    id: 'step-5-actions',
    number: '05',
    title: 'Build Your APK & Play Store AAB in GitHub Actions',
    duration: '4 min',
    summary:
      'Once pushed, GitHub Actions boots a cloud machine with JDK 17 and Android SDK 35, compiles your Kotlin, Vulkan & AdMob code, and outputs BOTH app-debug.apk and app-release.aab.',
    whatYouDo: [
      'Open the Actions tab inside your tiny-ride-android repository.',
      'Select "Build Tiny Ride Android 13+ APK & Play Store AAB" and tap "Run workflow".',
      'Wait ~3 minutes for the green checkmark indicating both artifacts compiled cleanly.',
    ],
    beginnerTip:
      'Every time you edit a Kotlin file right inside GitHub’s web editor, Actions automatically compiles a fresh APK and AAB.',
    linkedFileId: 'github-workflow',
  },
  {
    id: 'step-6-install',
    number: '06',
    title: 'Install Directly on Your Phone Right Now (No Play Console Needed)',
    duration: '2 min',
    summary:
      'You do NOT need Google Play Console to install and play your own game on your phone. Download the APK artifact from GitHub Actions and install it directly.',
    whatYouDo: [
      'Tap the completed workflow run and scroll down to the Artifacts section.',
      'Tap "TinyRide-Android13-120fps-APK" to download the ZIP, then extract app-debug.apk.',
      'Tap app-debug.apk -> allow "Install unknown apps" for your Files app -> tap Install.',
    ],
    beginnerTip:
      'Core 3D gameplay works 100% offline—if you are in airplane mode, AdMobManager safely skips ad requests without crashing.',
    linkedFileId: 'manifest',
  },
  {
    id: 'step-7-120hz',
    number: '07',
    title: 'Verify True 120fps Frame Pacing & Add Custom 3D Models',
    duration: '5 min',
    summary:
      'Confirm your display is locked at 120Hz and drop custom Blender .glb models into app/src/main/assets/ whenever you want to expand the game.',
    whatYouDo: [
      'In Android Developer Options, enable "Show refresh rate" and launch Tiny Ride to verify 120 Hz.',
      'Notice how FilamentVulkanRenderer calls Surface.setFrameRate(120f) and ADPF PerformanceHintManager.',
      'Export low-poly PBR .glb assets into app/src/main/assets/ and load them via Filament gltfio AssetLoader.',
    ],
    beginnerTip:
      'Keep total scene draw calls under 80 and use KTX2 compressed textures to stay under the strict 8.33 ms frame budget at 120fps.',
    linkedFileId: 'filament-renderer',
  },
  {
    id: 'step-8-admob',
    number: '08',
    title: 'Connect Google AdMob & Earn USD Revenue in Bangladesh',
    duration: '15 min',
    summary:
      'Google AdMob is 100% supported in Bangladesh and pays directly to Bangladeshi banks via USD SWIFT Wire Transfer (EBL, City Bank, Brac Bank, DBBL).',
    whatYouDo: [
      'Create a free account at admob.google.com (18+) and register your Tiny Ride Android app.',
      'Create 1 Rewarded Ad unit (Extra Life on Game Over) and 1 Interstitial Ad unit (every 2 runs).',
      'Swap Google’s Test IDs in AndroidManifest.xml and AdMobManager.kt ONLY right before uploading to a store—never click live ads on your own phone!',
      'Put your real Publisher ID into docs/app-ads.txt and enable GitHub Pages so AdMob verifies your app and pays full eCPM.',
    ],
    beginnerTip:
      'Rewarded Video ads ("Watch Ad -> +1 Extra Life") pay 3x-5x more per 1,000 views than banner ads and players actually like them because they are optional.',
    linkedFileId: 'admob-manager',
  },
  {
    id: 'step-9-publish-bd',
    number: '09',
    title: 'Publish Free (No Play Console) OR Open Play Console from Bangladesh',
    duration: '20 min',
    summary:
      'You can publish today for $0 on AdMob-supported free stores (Samsung Galaxy Store, Amazon Appstore, Huawei AppGallery) or unlock Google Play Console from Bangladesh with a passport-endorsed dual-currency card.',
    whatYouDo: [
      'Zero-cost path ($0): Upload your signed release APK + Privacy Policy URL to Samsung Galaxy Store, Amazon Appstore, Huawei AppGallery, and itch.io.',
      'Google Play path ($25 one-time): Endorse your passport on a Bangladeshi dual-currency Visa/Mastercard (EBL Aqua, City Bank, Brac Bank, or SCB), verify KYC with Smart NID/Passport, and upload app-release.aab.',
      'Remember Google Play’s Personal Account rule: run a Closed Test with 12 testers opted-in for 14 continuous days before Production release unlocks.',
    ],
    beginnerTip:
      'Check the "Publish & Earn (BD)" tab in this studio for the complete Bangladesh store comparison, card guide, and bank payout checklist.',
    linkedFileId: 'app-ads-txt',
  },
];

export interface PublishTrackOption {
  id: string;
  badge: string;
  title: string;
  cost: string;
  format: string;
  admobSupported: string;
  bestFor: string;
  steps: string[];
  warning?: string;
}

export const BANGLADESH_PUBLISH_TRACKS: PublishTrackOption[] = [
  {
    id: 'direct-phone',
    badge: 'Easiest · 10 Seconds · No GitHub',
    title: '1-Tap Install on Your Phone Right Now (PWA + PWABuilder)',
    cost: '$0 (Free)',
    format: 'Instant Offline App + PWABuilder APK/AAB',
    admobSupported: 'Play offline now · Convert to Play Store APK/AAB free on pwabuilder.com',
    bestFor: 'Installing the full 3D Multiverse game on your phone today with ZERO GitHub billing issues',
    steps: [
      'Open this game’s Shared Web URL directly in Google Chrome on your Android phone.',
      'Tap "Install App" on the Title screen (or Chrome ⋮ menu -> Install app) — installs with its own icon, fullscreen, and works offline!',
      'Need a real .apk / .aab file without GitHub Actions? Paste your live game URL into pwabuilder.com (free by Microsoft) to download a signed Android APK & Play Store AAB in 1 click, OR use codemagic.io (500 free cloud build min/mo, no GitHub billing lock).',
    ],
  },
  {
    id: 'free-stores',
    badge: 'No Play Console Needed',
    title: 'Free Android App Stores That Accept Bangladesh',
    cost: '$0 Registration',
    format: 'Signed app-release.apk',
    admobSupported: 'Yes — Samsung Galaxy Store, Amazon Appstore & Huawei/Oppo/Xiaomi are AdMob-supported stores!',
    bestFor: 'Publishing publicly & earning AdMob ad revenue without paying $25 for Play Console',
    steps: [
      'Samsung Galaxy Store (seller.samsungapps.com): Free account, huge Samsung audience in Bangladesh & worldwide, officially supported by AdMob.',
      'Amazon Appstore (developer.amazon.com): Free developer account, officially supported by AdMob for app-ads.txt verification.',
      'Huawei AppGallery & itch.io: Free global distribution (use Huawei Ads / Unity Ads on AppGallery, or share direct APK on itch.io).',
      'Enable GitHub Pages on your repo /docs folder so you have a free Privacy Policy URL and app-ads.txt required by every store.',
    ],
    warning:
      'Important: AdMob requires your app to be listed on an AdMob-supported store (Google Play, Samsung Galaxy Store, Amazon Appstore, Oppo, Vivo, or Xiaomi) before serving full live ads.',
  },
  {
    id: 'google-play-bd',
    badge: 'Largest Global Reach',
    title: 'How to Open Google Play Console From Bangladesh',
    cost: '$25 USD One-Time',
    format: 'Signed app-release.aab',
    admobSupported: 'Full AdMob Support + Highest Global eCPM',
    bestFor: 'Maximum downloads and highest USD ad revenue worldwide',
    steps: [
      'Get a Dual-Currency Card in BD: Bring your Bangladeshi Passport to Eastern Bank (EBL Aqua Prepaid), City Bank, Brac Bank, or Standard Chartered to endorse USD e-commerce transactions ($25 fee).',
      'Verify Identity (KYC): Use your Smart NID or Passport matching the exact name and address on your Google Payments profile.',
      'Complete 12-Tester Closed Test: New Personal Play Console accounts must invite at least 12 friends/testers to opt-in to Closed Testing for 14 continuous days before Production launch unlocks.',
      'Upload app-release.aab (built automatically by our GitHub Actions workflow) + your GitHub Pages Privacy Policy URL.',
    ],
    warning:
      'Never buy a "pre-made" Play Console account from third-party sellers — Google permanently bans linked accounts and freezes your AdMob earnings.',
  },
];

export interface AdMobRevenueStep {
  step: string;
  title: string;
  detail: string;
  linkedFileId?: string;
}

export const BANGLADESH_ADMOB_CHECKLIST: AdMobRevenueStep[] = [
  {
    step: '01',
    title: 'Register Free at admob.google.com (Bangladesh Supported)',
    detail:
      'Sign up with your Google account (must be 18+, or use a parent/guardian’s legal details with their permission). Select Bangladesh as your country and USD as currency.',
  },
  {
    step: '02',
    title: 'Use High-Earning, Player-Friendly Ad Placements',
    detail:
      'Our kit pre-wires the two highest-paying formats: Rewarded Video ("Watch Ad -> +1 Extra Life" on Game Over) and a respectful Interstitial Ad every 2 runs. Never place banners over steering buttons.',
    linkedFileId: 'admob-manager',
  },
  {
    step: '03',
    title: 'Keep Test IDs During Testing — Swap Only Before Upload',
    detail:
      'Clicking live ads on your own phone causes instant AdMob account suspension. Keep our pre-filled Google Test IDs while testing, and swap in your real AdMob App ID & Ad Unit IDs right before building your store release.',
    linkedFileId: 'manifest',
  },
  {
    step: '04',
    title: 'Host app-ads.txt & Privacy Policy Free on GitHub Pages',
    detail:
      'Put your AdMob Publisher ID (pub-xxxxxxxxxxxxxxxx) into docs/app-ads.txt, turn on GitHub Pages for the /docs folder, and paste your GitHub Pages website URL into your store listing so advertisers bid full price.',
    linkedFileId: 'app-ads-txt',
  },
  {
    step: '05',
    title: 'Verify Your Address PIN & Withdraw USD to a Bangladeshi Bank',
    detail:
      'Once earnings pass $10, Google mails an AdSense PIN to your Bangladesh address (verify with NID if needed). At $100+, AdMob wires USD directly to your EBL, City Bank, Brac Bank, or DBBL account using your Account Number + Bank SWIFT Code (automatically converted to BDT).',
  },
];

export interface FrameBudgetBreakdown {
  hz: 60 | 120;
  budgetMs: number;
  physicsMs: number;
  vulkanSubmitMs: number;
  pbrShaderMs: number;
  composeHudMs: number;
  headroomMs: number;
  summary: string;
}

export const FRAME_BUDGETS: Record<60 | 120, FrameBudgetBreakdown> = {
  60: {
    hz: 60,
    budgetMs: 16.67,
    physicsMs: 1.2,
    vulkanSubmitMs: 1.8,
    pbrShaderMs: 6.4,
    composeHudMs: 1.1,
    headroomMs: 6.17,
    summary:
      'Standard 60Hz mode gives 16.67 ms per frame—plenty of margin for full shadow cascades and high resolution on mid-range phones.',
  },
  120: {
    hz: 120,
    budgetMs: 8.33,
    physicsMs: 0.9,
    vulkanSubmitMs: 1.1,
    pbrShaderMs: 4.1,
    composeHudMs: 0.65,
    headroomMs: 1.58,
    summary:
      'Android 13+ 120Hz cuts your budget in half to 8.33 ms. Filament Vulkan instancing, 0.75x-1.0x dynamic resolution scaling, and ADPF thermal hints keep frames locked without drops.',
  },
};

export interface StackComparisonRow {
  criterion: string;
  filamentCompose: string;
  ue5NaniteLumen: string;
  flutterHybrid: string;
}

export const STACK_COMPARISON: StackComparisonRow[] = [
  {
    criterion: '120fps on Android 13+',
    filamentCompose: 'Locked 120Hz via Vulkan + ADPF',
    ue5NaniteLumen: 'Nanite/Lumen stall mobile GPUs (<40fps)',
    flutterHybrid: 'Extra UI bridge overhead per frame',
  },
  {
    criterion: 'Jetpack Compose + MVVM',
    filamentCompose: '100% native Kotlin Compose & StateFlow',
    ue5NaniteLumen: 'Uses C++ / UMG (not Compose MVVM)',
    flutterHybrid: 'Uses Dart widgets (not Compose)',
  },
  {
    criterion: 'Build APK/AAB Without a PC',
    filamentCompose: 'Yes — 3 min on free GitHub Actions',
    ue5NaniteLumen: 'No — requires 40GB+ desktop SDK & PC',
    flutterHybrid: 'Possible, but needs native C++ 3D glue',
  },
  {
    criterion: 'Offline Gameplay + AdMob',
    filamentCompose: '100% offline play + native AdMob SDK · ~22 MB',
    ue5NaniteLumen: 'Offline · 250 MB–1 GB+ APK',
    flutterHybrid: 'Offline · ~45–70 MB APK',
  },
];
