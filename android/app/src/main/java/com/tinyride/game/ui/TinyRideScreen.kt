package com.tinyride.game.ui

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
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context ->
                SurfaceView(context).also { surfaceView ->
                    rendererRef = FilamentVulkanRenderer(context, surfaceView, viewModel)
                }
            }
        )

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
                    Text("${uiState.distanceMeters} m", color = Color(0xFFF5F8FF), fontSize = 26.sp, fontWeight = FontWeight.Bold)
                    Text("${uiState.speedKmh} km/h · ${uiState.livesRemaining} Lives · ${uiState.measuredFps} FPS", color = Color(0xFF9FB0CE), fontSize = 12.sp)
                }

                Button(
                    onClick = { viewModel.togglePause() },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xD8090D19))
                ) {
                    Text("Pause", color = Color(0xFFF5F8FF))
                }
            }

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

        if (uiState.playState == PlayState.TITLE) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 56.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Text("TINY RIDE", color = Color(0xFFF5F8FF), fontSize = 42.sp, fontWeight = FontWeight.Bold)
                Text("Best Score: ${uiState.bestScore} · Multiverse Vulkan 120Hz", color = Color(0xFF9FB0CE), fontSize = 14.sp)
                Button(
                    onClick = { viewModel.startGame() },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF5B82E))
                ) {
                    Text("Launch Multiverse", color = Color(0xFF090D19), fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }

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
                Text("Score: ${uiState.score}  ·  Best: ${uiState.bestScore}", color = Color(0xFF9FB0CE), fontSize = 15.sp)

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
