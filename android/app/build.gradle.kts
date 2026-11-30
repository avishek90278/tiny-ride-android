plugins {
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
    implementation("com.google.android.filament:filament-android:$filamentVersion")
    implementation("com.google.android.filament:gltfio-android:$filamentVersion")
    implementation("com.google.android.filament:filament-utils-android:$filamentVersion")

    // Google AdMob Monetization + GDPR/UMP Consent SDK
    implementation("com.google.android.gms:play-services-ads:23.6.0")
    implementation("com.google.android.ump:user-messaging-platform:3.1.0")
}
