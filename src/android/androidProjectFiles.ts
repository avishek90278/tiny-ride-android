export interface AndroidTemplateFile {
  id: string;
  path: string;
  label: string;
  category:
    | 'github-actions'
    | 'gradle'
    | 'kotlin-mvvm'
    | 'vulkan-engine'
    | 'compose-ui'
    | 'monetization';
  language: 'yaml' | 'kotlin' | 'xml' | 'markdown' | 'html' | 'text';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidTemplateFile[] = [
  {
    id: 'github-workflow',
    path: '.github/workflows/build-apk.yml',
    label: 'Cloud APK & Play Store AAB Builder',
    category: 'github-actions',
    language: 'yaml',
    summary:
      'Builds BOTH app-debug.apk (instant direct install on your phone) AND app-release.aab (Google Play Store bundle) on free GitHub Actions servers—no PC required.',
    content: `name: Build Tiny Ride Android 13+ APK & Play Store AAB

on:
  push:
    branches: [ main ]
  workflow_dispatch: # Tap "Run workflow" directly from your phone browser

jobs:
  build-android:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17 (Required for Android Gradle Plugin 8.x)
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Set up Android SDK 35 (2025/2026 Play Store Target)
        uses: android-actions/setup-android@v3

      - name: Setup Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Decode Release Keystore (Optional — for Play Store / Free Stores)
        env:
          KEYSTORE_BASE64: \${{ secrets.KEYSTORE_BASE64 }}
        run: |
          if [ -n "\$KEYSTORE_BASE64" ]; then
            echo "\$KEYSTORE_BASE64" | base64 --decode > app/release.keystore
            echo "TINYRIDE_KEYSTORE_PATH=\$(pwd)/app/release.keystore" >> "\$GITHUB_ENV"
          else
            echo "No release keystore secret configured — building debug-signed APK & AAB."
          fi

      - name: Build Debug APK (Direct Phone Install)
        run: gradle assembleDebug --stacktrace

      - name: Build Release APK & Play Store AAB Bundle
        env:
          KEYSTORE_PASSWORD: \${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: \${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: \${{ secrets.KEY_PASSWORD }}
        run: gradle assembleRelease bundleRelease --stacktrace

      - name: Upload Direct-Install APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: TinyRide-Android13-120fps-APK
          path: |
            app/build/outputs/apk/debug/app-debug.apk
            app/build/outputs/apk/release/*.apk
          retention-days: 30

      - name: Upload Google Play Store AAB Artifact
        uses: actions/upload-artifact@v4
        with:
          name: TinyRide-PlayStore-AAB
          path: app/build/outputs/bundle/release/app-release.aab
          retention-days: 30
`,
  },
  {
    id: 'admob-manager',
    path: 'app/src/main/java/com/tinyride/game/ads/AdMobManager.kt',
    label: 'Google AdMob Revenue Manager (Kotlin)',
    category: 'monetization',
    language: 'kotlin',
    summary:
      'Production-ready Google AdMob manager with Rewarded Video (+1 Extra Life on Game Over), Interstitial ads (every 2 runs), UMP privacy consent, and safe offline fallback.',
    content: `package com.tinyride.game.ads

import android.app.Activity
import android.content.Context
import android.util.Log
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform

/**
 * Tiny Ride AdMob Monetization Controller.
 *
 * IMPORTANT:
 * - Keep Google's official TEST IDs below while testing on your own phone.
 * - Clicking LIVE ads on your own device can get your AdMob account suspended!
 * - Replace the two Unit IDs below AND the APPLICATION_ID in AndroidManifest.xml
 *   with your real AdMob IDs ONLY right before publishing to Play Store / Galaxy Store / Amazon.
 */
object AdMobManager {

    private const val TAG = "TinyRideAds"

    // Google Official TEST Ad Unit IDs — swap with your real AdMob IDs before store upload
    private const val REWARDED_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917"
    private const val INTERSTITIAL_AD_UNIT_ID = "ca-app-pub-3940256099942544/1033173712"

    private var rewardedAd: RewardedAd? = null
    private var interstitialAd: InterstitialAd? = null
    private var runsSinceLastInterstitial = 0
    private var isInitialized = false

    /**
     * Requests GDPR/UMP consent (required for Europe/UK users) and initializes AdMob.
     * Fails silently if the player is offline so gameplay is never interrupted.
     */
    fun initialize(activity: Activity) {
        if (isInitialized) return
        val params = ConsentRequestParameters.Builder().build()
        val consentInfo = UserMessagingPlatform.getConsentInformation(activity)
        consentInfo.requestConsentInfoUpdate(
            activity,
            params,
            {
                UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity) {
                    startMobileAdsSdk(activity.applicationContext)
                }
            },
            {
                // Offline or UMP error — still start ads SDK safely
                startMobileAdsSdk(activity.applicationContext)
            }
        )
    }

    private fun startMobileAdsSdk(context: Context) {
        if (isInitialized) return
        isInitialized = true
        try {
            MobileAds.initialize(context) {
                preloadRewarded(context)
                preloadInterstitial(context)
            }
        } catch (t: Throwable) {
            Log.w(TAG, "Offline mode — skipping AdMob init: \${t.message}")
        }
    }

    fun preloadRewarded(context: Context) {
        val request = AdRequest.Builder().build()
        RewardedAd.load(
            context,
            REWARDED_AD_UNIT_ID,
            request,
            object : RewardedAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedAd) {
                    rewardedAd = ad
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    rewardedAd = null
                }
            }
        )
    }

    fun preloadInterstitial(context: Context) {
        val request = AdRequest.Builder().build()
        InterstitialAd.load(
            context,
            INTERSTITIAL_AD_UNIT_ID,
            request,
            object : InterstitialAdLoadCallback() {
                override fun onAdLoaded(ad: InterstitialAd) {
                    interstitialAd = ad
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    interstitialAd = null
                }
            }
        )
    }

    fun isRewardedReady(): Boolean = rewardedAd != null

    /**
     * Shows a high-eCPM Rewarded Video Ad on Game Over so the player earns +1 Extra Life.
     */
    fun showExtraLifeRewardedAd(
        activity: Activity,
        onLifeEarned: () -> Unit,
        onClosedWithoutReward: () -> Unit
    ) {
        val ad = rewardedAd
        if (ad == null) {
            preloadRewarded(activity.applicationContext)
            onClosedWithoutReward()
            return
        }

        var earned = false
        ad.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdDismissedFullScreenContent() {
                rewardedAd = null
                preloadRewarded(activity.applicationContext)
                if (earned) onLifeEarned() else onClosedWithoutReward()
            }

            override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                rewardedAd = null
                preloadRewarded(activity.applicationContext)
                onClosedWithoutReward()
            }
        }

        ad.show(activity) {
            earned = true
        }
    }

    /**
     * Shows a respectful Interstitial Ad once every 2 completed runs (never mid-race).
     */
    fun maybeShowPostRunInterstitial(activity: Activity, onFinished: () -> Unit) {
        runsSinceLastInterstitial++
        val ad = interstitialAd
        if (runsSinceLastInterstitial < 2 || ad == null) {
            if (ad == null) preloadInterstitial(activity.applicationContext)
            onFinished()
            return
        }

        runsSinceLastInterstitial = 0
        ad.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdDismissedFullScreenContent() {
                interstitialAd = null
                preloadInterstitial(activity.applicationContext)
                onFinished()
            }

            override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                interstitialAd = null
                preloadInterstitial(activity.applicationContext)
                onFinished()
            }
        }
        ad.show(activity)
    }
}
`,
  },
  {
    id: 'app-ads-txt',
    path: 'docs/app-ads.txt',
    label: 'AdMob Verification (app-ads.txt)',
    category: 'monetization',
    language: 'text',
    summary:
      'Required by Google AdMob so advertisers bid full price on your game. Host free via GitHub Pages (Settings -> Pages -> /docs folder) and add the URL to your store listing.',
    content: `# Replace pub-0000000000000000 below with your real AdMob Publisher ID
# (Find it in AdMob -> Settings -> Account Information -> Publisher ID)
#
# Host this file free on GitHub Pages at:
# https://<your-github-username>.github.io/app-ads.txt
# Then paste https://<your-github-username>.github.io as your Developer Website
# in Google Play Console, Samsung Galaxy Store, or Amazon Appstore.

google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
`,
  },
  {
    id: 'privacy-policy',
    path: 'docs/privacy-policy.html',
    label: 'Store Privacy Policy (GitHub Pages)',
    category: 'monetization',
    language: 'html',
    summary:
      'Mandatory Privacy Policy page required by Google Play, Samsung Galaxy Store, Amazon Appstore, and Google AdMob. Host it free via GitHub Pages.',
    content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Tiny Ride — Privacy Policy</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 740px; margin: 40px auto; padding: 0 20px; line-height: 1.65; color: #1b2234; }
    h1 { color: #090d19; }
    h2 { margin-top: 28px; color: #182341; }
    code { background: #f1f4f9; padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Privacy Policy for Tiny Ride</h1>
  <p><strong>Effective Date:</strong> 2026</p>
  <p>Tiny Ride ("we", "our", or "the game") respects your privacy. This policy explains what information is processed when you play our Android game.</p>

  <h2>1. Gameplay Data Stored Locally</h2>
  <p>Your best score, selected RC machine, and dimension progress are saved locally on your Android device using Jetpack DataStore. We do not run personal user accounts or collect your name, phone number, or home address.</p>

  <h2>2. Advertising (Google AdMob)</h2>
  <p>Tiny Ride displays optional Rewarded Video ads and occasional Interstitial ads served by <strong>Google AdMob</strong>. Google AdMob may collect device identifiers (such as the Android Advertising ID), approximate location, and ad interaction metrics to serve and measure ads. You can reset or opt out of personalized ads anytime in your Android Settings under <em>Google &gt; Ads</em>.</p>
  <p>Learn more in <a href="https://policies.google.com/technologies/ads">Google's Advertising Privacy Policy</a>.</p>

  <h2>3. Children's Privacy</h2>
  <p>This game is intended for a general audience (13+). We do not knowingly collect personal information from children under 13.</p>

  <h2>4. Contact</h2>
  <p>If you have questions about this privacy policy, contact the developer at: <code>your-email@example.com</code> (replace with your support email before publishing).</p>
</body>
</html>
`,
  },
  {
    id: 'settings-gradle',
    path: 'settings.gradle.kts',
    label: 'Root Settings (Gradle)',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Declares Maven Central and Google repositories needed for Jetpack Compose, Google Filament Vulkan, and Google AdMob.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "TinyRideAndroid"
include(":app")
`,
  },
  {
    id: 'gradle-properties',
    path: 'gradle.properties',
    label: 'Gradle Properties (AndroidX Enabled)',
    category: 'gradle',
    language: 'text',
    summary: 'Enables AndroidX (required by Compose, DataStore, and AdMob) and configures Gradle JVM memory for cloud builds.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    id: 'proguard-rules',
    path: 'app/proguard-rules.pro',
    label: 'ProGuard Keep Rules (Filament & AdMob)',
    category: 'gradle',
    language: 'text',
    summary: 'Prevents R8 release minification from stripping Filament Vulkan JNI or Google AdMob classes.',
    content: `# Keep Google Filament JNI bindings intact for release builds
-keep class com.google.android.filament.** { *; }
-dontwarn com.google.android.filament.**

# Keep Google Mobile Ads & UMP consent classes
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.ump.** { *; }
`,
  },
  {
    id: 'root-gradle',
    path: 'build.gradle.kts',
    label: 'Root Build Script',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Configures Android Gradle Plugin 8.6.1, Kotlin 2.0.21, and the Compose Compiler Gradle plugin.',
    content: `plugins {
    id("com.android.application") version "8.6.1" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    id: 'app-gradle',
    path: 'app/build.gradle.kts',
    label: 'App Dependencies (API 35, Filament & AdMob)',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Targets Android 15 (targetSdk = 35 for Play Store compliance), minSdk = 33 (Android 13+), Jetpack Compose, Filament 1.81.0 Vulkan, Google AdMob 23.6.0, and release keystore signing.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.tinyride.game"
    compileSdk = 35

    defaultConfig {
        // TIP: Change applicationId to your own unique reverse domain before Play Store upload
        // e.g. "com.yourname.tinyride"
        applicationId = "com.tinyride.game"
        minSdk = 33      // Android 13+ for native 120Hz frame pacing & ADPF hints
        targetSdk = 35   // Required by Google Play Store for new apps
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            // 64-bit ARM covers all modern Android 13+ phones with minimal APK/AAB size
            abiFilters += listOf("arm64-v8a")
        }
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("TINYRIDE_KEYSTORE_PATH")
            if (!keystorePath.isNullOrBlank()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KEY_ALIAS")
                keyPassword = System.getenv("KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            val hasReleaseKey = !System.getenv("TINYRIDE_KEYSTORE_PATH").isNullOrBlank()
            signingConfig = if (hasReleaseKey) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    androidResources {
        // Keep Filament .filamat shaders & .ktx2 IBL assets uncompressed for instant offline loading
        noCompress += listOf("filamat", "ktx", "ktx2", "glb")
    }
}

dependencies {
    // Jetpack Compose BOM + Material 3 UI
    val composeBom = platform("androidx.compose:compose-bom:2024.10.00")
    implementation(composeBom)
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.6")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.6")

    // 100% Offline High-Score & Dimension Progress Persistence
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // Google Filament PBR 3D Engine (Built-in Vulkan Backend)
    val filamentVersion = "1.81.0"
    implementation("com.google.android.filament:filament-android:\$filamentVersion")
    implementation("com.google.android.filament:gltfio-android:\$filamentVersion")
    implementation("com.google.android.filament:filament-utils-android:\$filamentVersion")

    // Google AdMob Monetization + GDPR/UMP Consent SDK
    implementation("com.google.android.gms:play-services-ads:23.6.0")
    implementation("com.google.android.ump:user-messaging-platform:3.1.0")
}
`,
  },
  {
    id: 'manifest',
    path: 'app/src/main/AndroidManifest.xml',
    label: 'Android Manifest (Vulkan + AdMob ID)',
    category: 'gradle',
    language: 'xml',
    summary: 'Declares Vulkan 1.1 hardware acceleration, AdMob AD_ID permission, and the AdMob APPLICATION_ID meta-data tag (pre-loaded with Google safe Test App ID).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Require Vulkan hardware graphics for 120fps PBR rendering -->
    <uses-feature
        android:name="android.hardware.vulkan.level"
        android:version="1"
        android:required="true" />
    <uses-feature
        android:name="android.hardware.vulkan.version"
        android:version="0x401000"
        android:required="true" />

    <!-- Needed ONLY to load Google AdMob ads; core 3D game still runs 100% offline -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="com.google.android.gms.permission.AD_ID" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:label="Tiny Ride"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen">

        <!--
          Google Official TEST AdMob App ID.
          Replace with your real AdMob App ID (from admob.google.com) right before publishing!
        -->
        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="ca-app-pub-3940256099942544~3347511713" />

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    id: 'main-activity',
    path: 'app/src/main/java/com/tinyride/game/MainActivity.kt',
    label: 'MainActivity (120Hz + AdMob Init)',
    category: 'kotlin-mvvm',
    language: 'kotlin',
    summary: 'Requests 120Hz display refresh rate on Android 13+, initializes Filament & AdMob UMP consent, and mounts the Compose MVVM screen.',
    content: `package com.tinyride.game

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.google.android.filament.utils.Utils
import com.tinyride.game.ads.AdMobManager
import com.tinyride.game.ui.TinyRideScreen

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Initialize Filament native JNI bridge once
        Utils.init()

        // Initialize Google AdMob + UMP consent (gracefully skips if offline)
        AdMobManager.initialize(this)

        enableEdgeToEdge()
        configure120HzDisplayMode()
        enterImmersiveMode()

        setContent {
            TinyRideScreen(activity = this)
        }
    }

    /**
     * Queries the Android 13+ display for the highest supported refresh rate (e.g. 120Hz)
     * and requests it via WindowManager layout attributes.
     */
    private fun configure120HzDisplayMode() {
        val currentDisplay = display ?: return
        val bestMode = currentDisplay.supportedModes
            .filter {
                it.physicalWidth == currentDisplay.mode.physicalWidth &&
                    it.physicalHeight == currentDisplay.mode.physicalHeight
            }
            .maxByOrNull { it.refreshRate }

        if (bestMode != null) {
            window.attributes = window.attributes.apply {
                preferredDisplayModeId = bestMode.modeId
                preferredRefreshRate = bestMode.refreshRate
            }
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    private fun enterImmersiveMode() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }
}
`,
  },
  {
    id: 'viewmodel',
    path: 'app/src/main/java/com/tinyride/game/viewmodel/GameViewModel.kt',
    label: 'GameViewModel (MVVM + 3-Life Extra Revive)',
    category: 'kotlin-mvvm',
    language: 'kotlin',
    summary: 'Holds immutable UI state via StateFlow, supports 3-life runs + AdMob Rewarded Revive, and saves best scores offline in Jetpack DataStore.',
    content: `package com.tinyride.game.viewmodel

import android.app.Application
import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

private val Context.tinyRideStore by preferencesDataStore(name = "tiny_ride_offline_stats")

enum class Biome(val title: String) {
    MIRROR_DIMENSION("Mirror Dimension"),
    BIFROST_CITADEL("Bifrost Citadel"),
    QUANTUM_NEXUS("Quantum Nexus")
}

enum class PlayState { TITLE, PLAYING, PAUSED, GAME_OVER }

data class GameUiState(
    val playState: PlayState = PlayState.TITLE,
    val biome: Biome = Biome.MIRROR_DIMENSION,
    val speedKmh: Int = 0,
    val distanceMeters: Int = 0,
    val score: Int = 0,
    val bestScore: Int = 0,
    val boostCharge: Int = 60,
    val livesRemaining: Int = 3,
    val reviveUsedThisRun: Boolean = false,
    val measuredFps: Int = 120
)

class GameViewModel(app: Application) : AndroidViewModel(app) {

    private val bestScoreKey = intPreferencesKey("best_score")

    private val _uiState = MutableStateFlow(GameUiState())
    val uiState: StateFlow<GameUiState> = _uiState.asStateFlow()

    // Lock-free volatile steering input read by the 120Hz Filament render thread
    @Volatile var steerInput: Float = 0f
    @Volatile var boostPressed: Boolean = false

    init {
        viewModelScope.launch {
            val prefs = getApplication<Application>().tinyRideStore.data.first()
            val savedBest = prefs[bestScoreKey] ?: 0
            _uiState.update { it.copy(bestScore = savedBest) }
        }
    }

    fun selectBiome(biome: Biome) {
        _uiState.update { it.copy(biome = biome) }
    }

    fun startGame() {
        steerInput = 0f
        boostPressed = false
        _uiState.update {
            it.copy(
                playState = PlayState.PLAYING,
                distanceMeters = 0,
                score = 0,
                boostCharge = 60,
                livesRemaining = 3,
                reviveUsedThisRun = false
            )
        }
    }

    /** Called after the player completes an AdMob Rewarded Video Ad on Game Over. */
    fun grantRewardedExtraLife() {
        steerInput = 0f
        _uiState.update {
            it.copy(
                playState = PlayState.PLAYING,
                livesRemaining = 1,
                reviveUsedThisRun = true
            )
        }
    }

    fun togglePause() {
        _uiState.update {
            val next = if (it.playState == PlayState.PLAYING) PlayState.PAUSED else PlayState.PLAYING
            it.copy(playState = next)
        }
    }

    fun onTelemetryTick(
        speedKmh: Int,
        distance: Int,
        score: Int,
        boost: Int,
        lives: Int,
        biome: Biome,
        fps: Int
    ) {
        _uiState.update { current ->
            current.copy(
                speedKmh = speedKmh,
                distanceMeters = distance,
                score = score,
                boostCharge = boost,
                livesRemaining = lives,
                biome = biome,
                measuredFps = fps
            )
        }
    }

    fun onRunFinished(finalScore: Int) {
        val currentBest = _uiState.value.bestScore
        val newBest = maxOf(currentBest, finalScore)
        _uiState.update {
            it.copy(playState = PlayState.GAME_OVER, livesRemaining = 0, score = finalScore, bestScore = newBest)
        }
        if (newBest > currentBest) {
            viewModelScope.launch {
                getApplication<Application>().tinyRideStore.edit { prefs ->
                    prefs[bestScoreKey] = newBest
                }
            }
        }
    }
}
`,
  },
  {
    id: 'filament-renderer',
    path: 'app/src/main/java/com/tinyride/game/engine/FilamentVulkanRenderer.kt',
    label: 'Filament Vulkan 120Hz Renderer',
    category: 'vulkan-engine',
    language: 'kotlin',
    summary: 'Initializes Google Filament with the native Vulkan backend, locks Surface.setFrameRate(120f) on Android 13+, and drives fixed-timestep stunt physics inside Choreographer.',
    content: `package com.tinyride.game.engine

import android.content.Context
import android.os.PerformanceHintManager
import android.view.Choreographer
import android.view.Surface
import android.view.SurfaceHolder
import android.view.SurfaceView
import com.google.android.filament.Camera
import com.google.android.filament.Engine
import com.google.android.filament.EntityManager
import com.google.android.filament.LightManager
import com.google.android.filament.Renderer
import com.google.android.filament.Scene
import com.google.android.filament.Skybox
import com.google.android.filament.SwapChain
import com.google.android.filament.View
import com.google.android.filament.Viewport
import com.tinyride.game.viewmodel.Biome
import com.tinyride.game.viewmodel.GameViewModel
import com.tinyride.game.viewmodel.PlayState
import kotlin.math.min

/**
 * High-refresh (120fps) Google Filament Vulkan renderer for Android 13+.
 * Uses Vulkan explicitly, sets 120Hz surface frame pacing, and reports work duration
 * to Android Dynamic Performance Framework (ADPF) to prevent thermal throttling.
 */
class FilamentVulkanRenderer(
    private val context: Context,
    private val surfaceView: SurfaceView,
    private val viewModel: GameViewModel
) : SurfaceHolder.Callback, Choreographer.FrameCallback {

    private val engine: Engine = try {
        Engine.create(Engine.Backend.VULKAN)
    } catch (_: Throwable) {
        Engine.create()
    }

    private val renderer: Renderer = engine.createRenderer()
    private val scene: Scene = engine.createScene()
    private val view: View = engine.createView()
    private val cameraEntity: Int = EntityManager.get().create()
    private val camera: Camera = engine.createCamera(cameraEntity)
    private val sunEntity: Int = EntityManager.get().create()

    private var swapChain: SwapChain? = null
    private var lastFrameNanos: Long = 0L
    private var hudAccumulatorSec: Float = 0f
    private var frameCount = 0
    private var fpsTimerSec = 0f
    private var currentFps = 120

    private var distanceMeters = 0f
    private var speedMps = 24f
    private var carX = 0f

    // Android 13+ ADPF Hint Session for sustained 120fps (8.33ms target budget)
    private val hintSession = context
        .getSystemService(PerformanceHintManager::class.java)
        ?.createHintSession(intArrayOf(android.os.Process.myTid()), 8_333_333L)

    init {
        view.scene = scene
        view.camera = camera
        view.isPostProcessingEnabled = true
        view.dynamicResolutionOptions = View.DynamicResolutionOptions().apply {
            enabled = true
            minScale = 0.75f
            maxScale = 1.0f
            quality = View.QualityLevel.MEDIUM
        }

        // Deep cosmic obsidian skybox + warm Sanctum key light
        scene.skybox = Skybox.Builder().color(0.035f, 0.051f, 0.098f, 1.0f).build(engine)
        LightManager.Builder(LightManager.Type.SUN)
            .color(1.0f, 0.90f, 0.72f)
            .intensity(95_000f)
            .direction(-0.4f, -0.85f, -0.35f)
            .castShadows(true)
            .build(engine, sunEntity)
        scene.addEntity(sunEntity)

        surfaceView.holder.addCallback(this)
    }

    override fun surfaceCreated(holder: SurfaceHolder) {
        holder.surface.setFrameRate(
            120f,
            Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
            Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS
        )
        swapChain = engine.createSwapChain(holder.surface)
        lastFrameNanos = System.nanoTime()
        Choreographer.getInstance().postFrameCallback(this)
    }

    override fun surfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
        view.viewport = Viewport(0, 0, width, height)
        val aspect = width.toDouble() / height.coerceAtLeast(1).toDouble()
        camera.setProjection(62.0, aspect, 0.25, 260.0, Camera.Fov.VERTICAL)
    }

    override fun surfaceDestroyed(holder: SurfaceHolder) {
        Choreographer.getInstance().removeFrameCallback(this)
        swapChain?.let { engine.destroySwapChain(it) }
        swapChain = null
    }

    override fun doFrame(frameTimeNanos: Long) {
        val workStart = System.nanoTime()
        val rawDt = (frameTimeNanos - lastFrameNanos) / 1_000_000_000f
        lastFrameNanos = frameTimeNanos
        val dt = min(rawDt.coerceAtLeast(0.001f), 0.05f)

        frameCount++
        fpsTimerSec += dt
        if (fpsTimerSec >= 0.5f) {
            currentFps = (frameCount / fpsTimerSec).toInt()
            frameCount = 0
            fpsTimerSec = 0f
        }

        val state = viewModel.uiState.value
        if (state.playState == PlayState.PLAYING) {
            stepSimulation(dt, state.livesRemaining)
        }

        val chain = swapChain
        if (chain != null && renderer.beginFrame(chain, frameTimeNanos)) {
            renderer.render(view)
            renderer.endFrame()
        }

        hintSession?.reportActualWorkDuration(System.nanoTime() - workStart)
        Choreographer.getInstance().postFrameCallback(this)
    }

    private fun stepSimulation(dt: Float, lives: Int) {
        val boostBonus = if (viewModel.boostPressed) 9f else 0f
        speedMps += ((25f + boostBonus) - speedMps) * min(1f, 8f * dt)
        carX = (carX + viewModel.steerInput * 10.5f * dt).coerceIn(-4.0f, 4.0f)
        distanceMeters += speedMps * dt

        camera.lookAt(
            carX.toDouble() * 0.72, 3.6, 7.2,
            carX.toDouble() * 0.52, 1.1, -12.0,
            0.0, 1.0, 0.0
        )

        hudAccumulatorSec += dt
        if (hudAccumulatorSec >= 0.085f) {
            hudAccumulatorSec = 0f
            val biomeIndex = ((distanceMeters / 250f).toInt()) % Biome.entries.size
            viewModel.onTelemetryTick(
                speedKmh = (speedMps * 3.6f).toInt(),
                distance = distanceMeters.toInt(),
                score = (distanceMeters * 1.6f).toInt(),
                boost = if (viewModel.boostPressed) 45 else 85,
                lives = lives,
                biome = Biome.entries[biomeIndex],
                fps = currentFps
            )
        }
    }

    fun destroy() {
        Choreographer.getInstance().removeFrameCallback(this)
        hintSession?.close()
        swapChain?.let { engine.destroySwapChain(it) }
        engine.destroyRenderer(renderer)
        engine.destroyView(view)
        engine.destroyScene(scene)
        engine.destroyCameraComponent(cameraEntity)
        EntityManager.get().destroy(cameraEntity)
        engine.destroy()
    }
}
`,
  },
  {
    id: 'compose-ui',
    path: 'app/src/main/java/com/tinyride/game/ui/TinyRideScreen.kt',
    label: 'Jetpack Compose HUD & Rewarded Ad Revive',
    category: 'compose-ui',
    language: 'kotlin',
    summary: 'Hosts the Vulkan SurfaceView via AndroidView, layers the Cosmic Obsidian HUD & thumb controls, and wires the Game Over "+1 Extra Life (Watch Ad)" button to AdMobManager.',
    content: `package com.tinyride.game.ui

import android.app.Activity
import android.view.SurfaceView
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.tinyride.game.ads.AdMobManager
import com.tinyride.game.engine.FilamentVulkanRenderer
import com.tinyride.game.viewmodel.GameViewModel
import com.tinyride.game.viewmodel.PlayState

@Composable
fun TinyRideScreen(
    activity: Activity,
    viewModel: GameViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    var rendererRef by remember { mutableStateOf<FilamentVulkanRenderer?>(null) }

    DisposableEffect(Unit) {
        onDispose { rendererRef?.destroy() }
    }

    Box(modifier = Modifier.fillMaxSize().background(Color(0xFF090D19))) {
        // 1. Full-bleed Google Filament Vulkan 3D Surface
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context ->
                SurfaceView(context).also { surfaceView ->
                    rendererRef = FilamentVulkanRenderer(context, surfaceView, viewModel)
                }
            }
        )

        // 2. Reactive Jetpack Compose HUD
        if (uiState.playState == PlayState.PLAYING) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(
                    modifier = Modifier
                        .background(Color(0xD8090D19), RoundedCornerShape(14.dp))
                        .padding(horizontal = 14.dp, vertical = 10.dp)
                ) {
                    Text(uiState.biome.title, color = Color(0xFFF5B82E), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text("\${uiState.distanceMeters} m", color = Color(0xFFF5F8FF), fontSize = 26.sp, fontWeight = FontWeight.Bold)
                    Text("\${uiState.speedKmh} km/h · \${uiState.livesRemaining} Lives · \${uiState.measuredFps} FPS", color = Color(0xFF9FB0CE), fontSize = 12.sp)
                }

                Button(
                    onClick = { viewModel.togglePause() },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xD8090D19))
                ) {
                    Text("Pause", color = Color(0xFFF5F8FF))
                }
            }

            // 3. Thumb-Zone Touch Steering & Boost Controls
            Row(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 24.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    TouchHoldPad(label = "LEFT") { pressed ->
                        viewModel.steerInput = if (pressed) -1f else 0f
                    }
                    TouchHoldPad(label = "RIGHT") { pressed ->
                        viewModel.steerInput = if (pressed) 1f else 0f
                    }
                }
                TouchHoldPad(label = "BOOST", accent = Color(0xFFF5B82E)) { pressed ->
                    viewModel.boostPressed = pressed
                }
            }
        }

        // 4. Title Overlay
        if (uiState.playState == PlayState.TITLE) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 56.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Text("TINY RIDE", color = Color(0xFFF5F8FF), fontSize = 42.sp, fontWeight = FontWeight.Bold)
                Text("Best Score: \${uiState.bestScore} · Multiverse Vulkan 120Hz", color = Color(0xFF9FB0CE), fontSize = 14.sp)
                Button(
                    onClick = { viewModel.startGame() },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF5B82E))
                ) {
                    Text("Launch Multiverse", color = Color(0xFF090D19), fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }

        // 5. Game Over Overlay with AdMob Rewarded Extra-Life Monetization
        if (uiState.playState == PlayState.GAME_OVER) {
            Column(
                modifier = Modifier
                    .align(Alignment.Center)
                    .background(Color(0xEB0F1629), RoundedCornerShape(20.dp))
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("RUN COMPLETE", color = Color(0xFFF5F8FF), fontSize = 26.sp, fontWeight = FontWeight.Bold)
                Text("Score: \${uiState.score}  ·  Best: \${uiState.bestScore}", color = Color(0xFF9FB0CE), fontSize = 15.sp)

                if (!uiState.reviveUsedThisRun && AdMobManager.isRewardedReady()) {
                    Button(
                        onClick = {
                            AdMobManager.showExtraLifeRewardedAd(
                                activity = activity,
                                onLifeEarned = { viewModel.grantRewardedExtraLife() },
                                onClosedWithoutReward = {}
                            )
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF38E8FF))
                    ) {
                        Text("Watch Ad -> +1 Extra Life", color = Color(0xFF090D19), fontWeight = FontWeight.Bold)
                    }
                }

                Button(
                    onClick = {
                        AdMobManager.maybeShowPostRunInterstitial(activity) {
                            viewModel.startGame()
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF5B82E))
                ) {
                    Text("Play New Game", color = Color(0xFF090D19), fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun TouchHoldPad(
    label: String,
    accent: Color = Color(0xFF38E8FF),
    onPressedChange: (Boolean) -> Unit
) {
    Box(
        modifier = Modifier
            .size(width = 88.dp, height = 64.dp)
            .background(Color(0xD6090D19), RoundedCornerShape(16.dp))
            .pointerInput(label) {
                detectTapGestures(
                    onPress = {
                        onPressedChange(true)
                        tryAwaitRelease()
                        onPressedChange(false)
                    }
                )
            },
        contentAlignment = Alignment.Center
    ) {
        Text(label, color = accent, fontWeight = FontWeight.Bold, fontSize = 14.sp)
    }
}
`,
  },
  {
    id: 'readme',
    path: 'README.md',
    label: 'Phone Build, Play Store & AdMob Guide',
    category: 'github-actions',
    language: 'markdown',
    summary: 'Step-by-step instructions to build your APK & Play Store AAB on GitHub Actions, swap AdMob IDs, host app-ads.txt free, and publish from Bangladesh.',
    content: `# Tiny Ride — Android 13+ (120fps Vulkan + Google AdMob) Kit

Built with **Kotlin**, **Jetpack Compose**, **MVVM**, **Google Filament 1.81.0 (Vulkan)**, and **Google AdMob 23.6.0**.

## 1. Install on Your Phone Today (Free, No PC, No Play Console)
1. Create a free account at **github.com** and create a new repo named \`tiny-ride-android\`.
2. Extract this ZIP and upload all folders (keeping \`.github/workflows/build-apk.yml\`).
3. Open **Actions** -> **Build Tiny Ride Android 13+ APK & Play Store AAB** -> **Run workflow**.
4. Wait ~3 minutes, tap the green run, scroll to **Artifacts**, and download **TinyRide-Android13-120fps-APK** -> extract \`app-debug.apk\` and tap to install!

## 2. Turn On Real AdMob Revenue (Works in Bangladesh)
1. Sign up free at **admob.google.com** (18+, Bangladesh is fully supported).
2. Add your app, create a **Rewarded** ad unit and an **Interstitial** ad unit.
3. Replace the Google Test IDs in TWO places right before store release:
   - \`app/src/main/AndroidManifest.xml\` (\`APPLICATION_ID\`)
   - \`app/src/main/java/com/tinyride/game/ads/AdMobManager.kt\` (\`REWARDED_AD_UNIT_ID\` & \`INTERSTITIAL_AD_UNIT_ID\`)
4. Update \`docs/app-ads.txt\` with your real \`pub-xxxxxxxxxxxxxxxx\` ID and turn on **GitHub Pages** (\`Settings -> Pages -> Deploy from main /docs\`) to get a free \`privacy-policy.html\` and \`app-ads.txt\` URL!
5. Add your Bangladeshi bank account (EBL, City Bank, Brac Bank, or DBBL) + **SWIFT code** inside Google AdMob Payments to receive USD wire payouts.

## 3. Release Signing for Play Store (.aab) or Free Stores (.apk)
1. Generate a release keystore (\`release.keystore\`) once and encode it to base64.
2. In your GitHub repo go to **Settings -> Secrets and variables -> Actions** and add:
   - \`KEYSTORE_BASE64\`, \`KEYSTORE_PASSWORD\`, \`KEY_ALIAS\`, \`KEY_PASSWORD\`
3. Re-run the workflow and download **TinyRide-PlayStore-AAB** (\`app-release.aab\`) for Google Play, or \`app-release.apk\` for **Samsung Galaxy Store**, **Amazon Appstore**, **Huawei AppGallery**, and **itch.io** ($0 fee!).
`,
  },
];
