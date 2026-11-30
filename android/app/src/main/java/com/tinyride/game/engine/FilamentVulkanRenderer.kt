package com.tinyride.game.engine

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
