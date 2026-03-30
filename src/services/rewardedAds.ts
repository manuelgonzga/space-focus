import Constants from 'expo-constants';

const APP_ID = 'ca-app-pub-2998281942732349~2089629486';

// Rewarded video ad placement: MissionScreen buttons
// - WATCH AD TO PAUSE
// - WATCH AD TO CONTINUE
const REWARDED_VIDEO_AD_UNIT_ID = 'ca-app-pub-2998281942732349/9042050648';

// Interstitial ad placement: Post mission return
// - MissionScreen success flow, button: RETURN TO BASE
const POST_MISSION_INTERSTITIAL_AD_UNIT_ID = 'ca-app-pub-2998281942732349/6958812788';

type AdResult =
    | { ok: true; source: 'admob' | 'expo-go-fallback' }
    | { ok: false; reason: string };

let initialized = false;

let rewardedAdCache: any | null = null;
let rewardedLoaded = false;
let rewardedLoadingPromise: Promise<boolean> | null = null;
let rewardedUnsubLoaded: (() => void) | null = null;
let rewardedUnsubError: (() => void) | null = null;

let interstitialAdCache: any | null = null;
let interstitialLoaded = false;
let interstitialLoadingPromise: Promise<boolean> | null = null;
let interstitialUnsubLoaded: (() => void) | null = null;
let interstitialUnsubError: (() => void) | null = null;

const PRELOAD_RETRY_MS = 12000;

const isExpoGoRuntime = () => {
    const ownership = Constants.appOwnership;
    const environment = (Constants as any).executionEnvironment;
    return ownership === 'expo' || environment === 'storeClient';
};

const getAdsSdk = () => {
    // Lazy require prevents crashes in Expo Go where native module is not available.
    return require('react-native-google-mobile-ads');
};

const ensureInitialized = async () => {
    if (initialized) return;

    const sdk = getAdsSdk();
    await sdk.default().initialize();
    initialized = true;
};

const resetRewardedCache = () => {
    rewardedUnsubLoaded?.();
    rewardedUnsubError?.();
    rewardedUnsubLoaded = null;
    rewardedUnsubError = null;
    rewardedAdCache = null;
    rewardedLoaded = false;
    rewardedLoadingPromise = null;
};

const resetInterstitialCache = () => {
    interstitialUnsubLoaded?.();
    interstitialUnsubError?.();
    interstitialUnsubLoaded = null;
    interstitialUnsubError = null;
    interstitialAdCache = null;
    interstitialLoaded = false;
    interstitialLoadingPromise = null;
};

const preloadRewarded = async (): Promise<boolean> => {
    if (isExpoGoRuntime()) return true;
    if (rewardedLoaded && rewardedAdCache) return true;
    if (rewardedLoadingPromise) return rewardedLoadingPromise;

    rewardedLoadingPromise = (async () => {
        try {
            await ensureInitialized();
            const sdk = getAdsSdk();
            const { RewardedAd, RewardedAdEventType, AdEventType } = sdk;

            resetRewardedCache();
            rewardedAdCache = RewardedAd.createForAdRequest(REWARDED_VIDEO_AD_UNIT_ID, {
                requestNonPersonalizedAdsOnly: true,
            });

            const loaded = await new Promise<boolean>((resolve) => {
                rewardedUnsubLoaded = rewardedAdCache.addAdEventListener(RewardedAdEventType.LOADED, () => {
                    rewardedLoaded = true;
                    resolve(true);
                });

                rewardedUnsubError = rewardedAdCache.addAdEventListener(AdEventType.ERROR, () => {
                    resolve(false);
                });

                rewardedAdCache.load();
            });

            if (!loaded) {
                resetRewardedCache();
            }

            return loaded;
        } catch {
            resetRewardedCache();
            return false;
        } finally {
            rewardedLoadingPromise = null;
        }
    })();

    return rewardedLoadingPromise;
};

const preloadInterstitial = async (): Promise<boolean> => {
    if (isExpoGoRuntime()) return true;
    if (interstitialLoaded && interstitialAdCache) return true;
    if (interstitialLoadingPromise) return interstitialLoadingPromise;

    interstitialLoadingPromise = (async () => {
        try {
            await ensureInitialized();
            const sdk = getAdsSdk();
            const { InterstitialAd, AdEventType } = sdk;

            resetInterstitialCache();
            interstitialAdCache = InterstitialAd.createForAdRequest(POST_MISSION_INTERSTITIAL_AD_UNIT_ID, {
                requestNonPersonalizedAdsOnly: true,
            });

            const loaded = await new Promise<boolean>((resolve) => {
                interstitialUnsubLoaded = interstitialAdCache.addAdEventListener(AdEventType.LOADED, () => {
                    interstitialLoaded = true;
                    resolve(true);
                });

                interstitialUnsubError = interstitialAdCache.addAdEventListener(AdEventType.ERROR, () => {
                    resolve(false);
                });

                interstitialAdCache.load();
            });

            if (!loaded) {
                resetInterstitialCache();
            }

            return loaded;
        } catch {
            resetInterstitialCache();
            return false;
        } finally {
            interstitialLoadingPromise = null;
        }
    })();

    return interstitialLoadingPromise;
};

const scheduleRewardedRetry = () => {
    setTimeout(() => {
        void preloadRewarded();
    }, PRELOAD_RETRY_MS);
};

const scheduleInterstitialRetry = () => {
    setTimeout(() => {
        void preloadInterstitial();
    }, PRELOAD_RETRY_MS);
};

export const warmupAdInventory = async () => {
    if (isExpoGoRuntime()) return;

    const [rewardedOk, interstitialOk] = await Promise.all([
        preloadRewarded(),
        preloadInterstitial(),
    ]);

    if (!rewardedOk) scheduleRewardedRetry();
    if (!interstitialOk) scheduleInterstitialRetry();
};

export const getAdMobAppId = () => APP_ID;

export const showRewardedVideoForMission = async (): Promise<AdResult> => {
    if (isExpoGoRuntime()) {
        return { ok: true, source: 'expo-go-fallback' };
    }

    try {
        const ready = await preloadRewarded();
        if (!ready || !rewardedAdCache || !rewardedLoaded) {
            scheduleRewardedRetry();
            return { ok: false, reason: 'Rewarded ad is not ready yet.' };
        }

        const sdk = getAdsSdk();
        const { RewardedAdEventType, AdEventType } = sdk;
        const rewarded = rewardedAdCache;
        rewardedLoaded = false;

        return await new Promise<AdResult>((resolve) => {
            let rewardEarned = false;

            const cleanup = () => {
                unsubRewarded();
                unsubClosed();
                unsubError();
            };

            const unsubRewarded = rewarded.addAdEventListener(
                RewardedAdEventType.EARNED_REWARD,
                () => {
                    rewardEarned = true;
                }
            );

            const unsubClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
                cleanup();
                resetRewardedCache();
                void preloadRewarded();
                if (rewardEarned) {
                    resolve({ ok: true, source: 'admob' });
                } else {
                    resolve({ ok: false, reason: 'Ad was closed before reward.' });
                }
            });

            const unsubError = rewarded.addAdEventListener(AdEventType.ERROR, (err: unknown) => {
                cleanup();
                resetRewardedCache();
                scheduleRewardedRetry();
                const message = err && typeof err === 'object' && 'message' in err
                    ? String((err as { message?: unknown }).message)
                    : 'Ad failed to load.';
                resolve({ ok: false, reason: message });
            });

            rewarded.show();
        });
    } catch (error) {
        scheduleRewardedRetry();
        return {
            ok: false,
            reason: error instanceof Error ? error.message : 'Unknown rewarded ad error.',
        };
    }
};

export const showPostMissionInterstitial = async (): Promise<AdResult> => {
    if (isExpoGoRuntime()) {
        return { ok: true, source: 'expo-go-fallback' };
    }

    try {
        const ready = await preloadInterstitial();
        if (!ready || !interstitialAdCache || !interstitialLoaded) {
            scheduleInterstitialRetry();
            return { ok: false, reason: 'Interstitial ad is not ready yet.' };
        }

        const sdk = getAdsSdk();
        const { AdEventType } = sdk;
        const interstitial = interstitialAdCache;
        interstitialLoaded = false;

        return await new Promise<AdResult>((resolve) => {
            const cleanup = () => {
                unsubClosed();
                unsubError();
            };

            const unsubClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
                cleanup();
                resetInterstitialCache();
                void preloadInterstitial();
                resolve({ ok: true, source: 'admob' });
            });

            const unsubError = interstitial.addAdEventListener(AdEventType.ERROR, (err: unknown) => {
                cleanup();
                resetInterstitialCache();
                scheduleInterstitialRetry();
                const message = err && typeof err === 'object' && 'message' in err
                    ? String((err as { message?: unknown }).message)
                    : 'Interstitial ad failed to load.';
                resolve({ ok: false, reason: message });
            });

            interstitial.show();
        });
    } catch (error) {
        scheduleInterstitialRetry();
        return {
            ok: false,
            reason: error instanceof Error ? error.message : 'Unknown interstitial ad error.',
        };
    }
};
