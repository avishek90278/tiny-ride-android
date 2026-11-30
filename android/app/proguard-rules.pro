# Keep Google Filament JNI bindings intact for release builds
-keep class com.google.android.filament.** { *; }
-dontwarn com.google.android.filament.**

# Keep Google Mobile Ads & UMP consent classes
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.ump.** { *; }
