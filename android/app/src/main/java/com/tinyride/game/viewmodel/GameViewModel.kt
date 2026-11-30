package com.tinyride.game.viewmodel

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
