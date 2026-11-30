package com.tinyride.game.ads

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
            Log.w(TAG, "Offline mode — skipping AdMob init: ${t.message}")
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
