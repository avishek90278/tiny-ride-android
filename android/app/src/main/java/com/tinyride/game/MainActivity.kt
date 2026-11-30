package com.tinyride.game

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
