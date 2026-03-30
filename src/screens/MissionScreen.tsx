import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, BackHandler, Animated, Dimensions, Easing, Image, AppState, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useStore, ROCKETS } from '../store/useStore';
import { showRewardedVideoForMission, showPostMissionInterstitial } from '../services/rewardedAds';
import RocketPreview from '../components/RocketPreview';
import { useT } from '../i18n/LanguageContext';

import { PLANET_IMAGES } from '../constants/planets';
import Starfield from '../components/Starfield';
import { useKeepAwake } from 'expo-keep-awake';
import { signalMissionFailed, signalAdWatched } from '../services/telemetry';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Mission'>;

const { width, height } = Dimensions.get('window');
const TIMER_SIZE = width * 0.5;

const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// --- Space Events ---
type EventType = 'ufo' | 'meteorite' | 'comet' | 'satellite';

interface SpaceEvent {
    id: number;
    type: EventType;
}

function SpaceEventView({ type, onDone }: { type: EventType; onDone: () => void }) {
    const posX = useRef(new Animated.Value(-80)).current;
    const posY = useRef(new Animated.Value(Math.random() * (height * 0.5) + 80)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const rotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const dur = type === 'meteorite' ? 8000 : type === 'comet' ? 10000 : 16000;
        const endX = width + 100;
        const endYOffset = type === 'meteorite' ? 200 : type === 'comet' ? 120 : 0;

        Animated.parallel([
            // Fade in then out
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
                Animated.delay(dur - 1600),
                Animated.timing(opacity, { toValue: 0, duration: 800, useNativeDriver: true }),
            ]),
            // Move across screen
            Animated.timing(posX, {
                toValue: endX,
                duration: dur,
                easing: Easing.linear,
                useNativeDriver: true,
            }),
            // Slight vertical movement for meteorites/comets
            Animated.timing(posY, {
                toValue: (posY as any)._value + endYOffset,
                duration: dur,
                easing: Easing.linear,
                useNativeDriver: true,
            }),
            // Rotation for meteorites
            type === 'meteorite' ? Animated.timing(rotation, {
                toValue: 4,
                duration: dur,
                easing: Easing.linear,
                useNativeDriver: true,
            }) : Animated.timing(rotation, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]).start(() => onDone());

        return () => { };
    }, []);

    const spin = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const renderEvent = () => {
        switch (type) {
            case 'ufo':
                return (
                    <View style={styles.ufo}>
                        <View style={styles.ufoDome} />
                        <View style={styles.ufoBody} />
                        <View style={styles.ufoLight1} />
                        <View style={styles.ufoLight2} />
                        <View style={styles.ufoLight3} />
                    </View>
                );
            case 'meteorite':
                return (
                    <Animated.View style={[styles.meteorite, { transform: [{ rotate: spin }] }]}>
                        <View style={styles.meteoriteCore} />
                        <View style={styles.meteoriteCrater1} />
                        <View style={styles.meteoriteCrater2} />
                    </Animated.View>
                );
            case 'comet':
                return (
                    <View style={styles.comet}>
                        <View style={styles.cometTail} />
                        <View style={styles.cometTail2} />
                        <View style={styles.cometHead} />
                    </View>
                );
            case 'satellite':
                return (
                    <View style={styles.satellite}>
                        <View style={styles.satPanelL} />
                        <View style={styles.satBody} />
                        <View style={styles.satPanelR} />
                    </View>
                );
        }
    };

    return (
        <Animated.View style={{
            position: 'absolute',
            opacity,
            transform: [{ translateX: posX }, { translateY: posY }],
        }}>
            {renderEvent()}
        </Animated.View>
    );
}

// --- Main Mission Screen ---
export default function MissionScreen() {
    useKeepAwake();
    const navigation = useNavigation<NavigationProp>();
    const { missionState, timeRemaining, focusDuration, failMission, resetMission, activeRocketId, galaxyHistory, pauseUsed, pauseMission, resumeMission, failedByExit, continueAfterAd } = useStore();
    const activeRocket = ROCKETS.find(r => r.id === activeRocketId) || ROCKETS[0];
    const t = useT();
    // The last planet in galaxyHistory is the one just discovered
    const lastPlanet = galaxyHistory.length > 0 ? galaxyHistory[galaxyHistory.length - 1] : null;
    const discoveredImgIdx = lastPlanet?.imageIndex || 1;
    const discoveredImage = PLANET_IMAGES[discoveredImgIdx] || PLANET_IMAGES[1];

    const shipY = useRef(new Animated.Value(0)).current;
    const shipX = useRef(new Animated.Value(0)).current;
    const shipRotate = useRef(new Animated.Value(0)).current;
    const flame1 = useRef(new Animated.Value(1)).current;
    const flame2 = useRef(new Animated.Value(0.6)).current;
    const bgFlash = useRef(new Animated.Value(0)).current;
    const discoveryScale = useRef(new Animated.Value(0)).current;
    const discoveryOpacity = useRef(new Animated.Value(0)).current;
    const contentOpacity = useRef(new Animated.Value(0)).current;

    const [events, setEvents] = useState<SpaceEvent[]>([]);
    const [adBusy, setAdBusy] = useState(false);
    const eventCounter = useRef(0);

    const progress = focusDuration > 0 ? 1 - (timeRemaining / focusDuration) : 0;

    // Entrance
    useEffect(() => {
        Animated.timing(contentOpacity, { toValue: 1, duration: 1200, useNativeDriver: true }).start();
    }, []);

    // Dynamic rocket flight path — drifts, tilts, and weaves
    useEffect(() => {
        if (missionState === 'Active') {
            // Vertical: asymmetric bobbing
            Animated.loop(
                Animated.sequence([
                    Animated.timing(shipY, { toValue: -12, duration: 2200, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipY, { toValue: 4, duration: 1800, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipY, { toValue: -5, duration: 2500, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipY, { toValue: 10, duration: 2000, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipY, { toValue: -8, duration: 1600, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipY, { toValue: 0, duration: 1900, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                ])
            ).start();

            // Horizontal: gentle side-to-side drift
            Animated.loop(
                Animated.sequence([
                    Animated.timing(shipX, { toValue: 14, duration: 3400, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipX, { toValue: -10, duration: 4200, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipX, { toValue: 8, duration: 2800, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipX, { toValue: -16, duration: 3600, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipX, { toValue: 0, duration: 3000, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                ])
            ).start();

            // Rotation: lean into direction of travel
            Animated.loop(
                Animated.sequence([
                    Animated.timing(shipRotate, { toValue: 0.06, duration: 3400, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipRotate, { toValue: -0.04, duration: 4200, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipRotate, { toValue: 0.03, duration: 2800, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                    Animated.timing(shipRotate, { toValue: -0.07, duration: 3600, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }),
                    Animated.timing(shipRotate, { toValue: 0, duration: 3000, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
                ])
            ).start();

            // Flame flicker
            Animated.loop(
                Animated.sequence([
                    Animated.timing(flame1, { toValue: 0.6, duration: 400, useNativeDriver: true }),
                    Animated.timing(flame1, { toValue: 1, duration: 500, useNativeDriver: true }),
                    Animated.timing(flame1, { toValue: 0.75, duration: 350, useNativeDriver: true }),
                    Animated.timing(flame1, { toValue: 1, duration: 450, useNativeDriver: true }),
                ])
            ).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(flame2, { toValue: 0.9, duration: 600, useNativeDriver: true }),
                    Animated.timing(flame2, { toValue: 0.4, duration: 700, useNativeDriver: true }),
                    Animated.timing(flame2, { toValue: 0.8, duration: 500, useNativeDriver: true }),
                    Animated.timing(flame2, { toValue: 0.5, duration: 800, useNativeDriver: true }),
                ])
            ).start();
        }
    }, [missionState]);

    // Random space events
    useEffect(() => {
        if (missionState !== 'Active') return;

        const spawnEvent = () => {
            const types: EventType[] = ['ufo', 'meteorite', 'comet', 'satellite'];
            const type = types[Math.floor(Math.random() * types.length)];
            const id = ++eventCounter.current;
            setEvents(prev => [...prev, { id, type }]);
        };

        // First event after 5-10 seconds
        const firstTimeout = setTimeout(() => {
            spawnEvent();
        }, 5000 + Math.random() * 5000);

        // Then every 12-25 seconds
        const interval = setInterval(() => {
            spawnEvent();
        }, 12000 + Math.random() * 13000);

        return () => {
            clearTimeout(firstTimeout);
            clearInterval(interval);
        };
    }, [missionState]);

    const removeEvent = useCallback((id: number) => {
        setEvents(prev => prev.filter(e => e.id !== id));
    }, []);

    // Failure
    useEffect(() => {
        if (missionState === 'Failed' && !useStore.getState().failedByExit) {
            signalMissionFailed('timeout');
            // Animación de crash solo si NO es por salir de la app
            Animated.sequence([
                Animated.timing(bgFlash, { toValue: 1, duration: 100, useNativeDriver: false }),
                Animated.timing(bgFlash, { toValue: 0, duration: 600, useNativeDriver: false }),
            ]).start();
            Animated.parallel([
                Animated.timing(shipY, { toValue: 400, duration: 2000, useNativeDriver: true }),
                Animated.timing(shipRotate, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
                Animated.timing(shipX, { toValue: 60, duration: 2000, useNativeDriver: true }),
            ]).start();
        }
    }, [missionState]);

    // Success — planet discovery
    useEffect(() => {
        if (missionState === 'Success') {
            Animated.parallel([
                Animated.timing(shipY, { toValue: -height, duration: 2000, useNativeDriver: true }),
                Animated.timing(shipX, { toValue: 0, duration: 800, useNativeDriver: true }),
                Animated.timing(shipRotate, { toValue: 0, duration: 800, useNativeDriver: true }),
            ]).start();
            Animated.sequence([
                Animated.delay(1200),
                Animated.parallel([
                    Animated.spring(discoveryScale, { toValue: 1, friction: 5, useNativeDriver: true }),
                    Animated.timing(discoveryOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
                ]),
            ]).start();
        }
    }, [missionState]);

    // Fail if app goes to background ONLY when Active (not Paused)
    useEffect(() => {
        const sub = AppState.addEventListener('change', (state) => {
            if (state === 'background' || state === 'inactive') {
                if (useStore.getState().missionState === 'Active') {
                    signalMissionFailed('exit');
                    useStore.getState().failMission(true); // Marcar que falló por salir de la app
                }
            }
        });
        return () => sub.remove();
    }, []);

    // Back button
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (missionState === 'Active') {
                handleAbort();
                return true;
            }
            if (missionState === 'Paused') {
                return true; // eat back press while paused
            }
            return false;
        });
        return () => backHandler.remove();
    }, [missionState]);

    const handleAbort = () => {
        Alert.alert(
            t.abortMissionTitle,
            t.abortMissionMsg,
            [
                { text: t.keepGoing, style: "cancel" },
                { text: t.abort, style: "destructive", onPress: () => failMission() }
            ]
        );
    };

    const goHome = async () => {
        if (adBusy) return;

        if (missionState === 'Success') {
            setAdBusy(true);
            const result = await showPostMissionInterstitial();
            setAdBusy(false);

            if (result.ok && result.source === 'expo-go-fallback') {
                Alert.alert(
                    t.expoGoDetected,
                    t.interstitialFallback
                );
            }

            // If ad fails, continue navigation anyway to avoid blocking user flow.
        }

        resetMission();
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    };

    const handleWatchAdToPause = async () => {
        if (adBusy) return;
        setAdBusy(true);

        const result = await showRewardedVideoForMission();
        setAdBusy(false);

        if (result.ok) {
            pauseMission();
            if (result.source === 'expo-go-fallback') {
                Alert.alert(
                    t.expoGoDetected,
                    t.rewardedAdFallback
                );
            }
            return;
        }

        Alert.alert(t.adNotCompleted, result.reason);
    };

    const handleWatchAdToContinue = async () => {
        if (adBusy) return;
        setAdBusy(true);

        const result = await showRewardedVideoForMission();
        setAdBusy(false);

        if (result.ok) {
            signalAdWatched();
            // Reset rocket position before resuming flow
            shipY.setValue(0);
            shipX.setValue(0);
            shipRotate.setValue(0);
            continueAfterAd();

            if (result.source === 'expo-go-fallback') {
                Alert.alert(
                    t.expoGoDetected,
                    t.continueAdFallback
                );
            }
            return;
        }

        Alert.alert(t.adNotCompleted, result.reason);
    };

    const bgColor = bgFlash.interpolate({
        inputRange: [0, 1],
        outputRange: ['#050510', '#331111'],
    });

    return (
        <Animated.View style={[styles.container, { backgroundColor: bgColor }]}>
            <Starfield speed="slow" density={80} moving={missionState === 'Active' || missionState === 'Paused'} />

            {/* Space Events */}
            {events.map(ev => (
                <SpaceEventView key={ev.id} type={ev.type} onDone={() => removeEvent(ev.id)} />
            ))}

            <Animated.View style={[styles.content, { opacity: contentOpacity }]}>
                {/* Status */}
                <View style={styles.statusBadge}>
                    <View style={[styles.statusDot, {
                        backgroundColor: missionState === 'Active' ? '#00e5ff' :
                            missionState === 'Paused' ? '#ffaa00' :
                                missionState === 'Success' ? '#00ffaa' :
                                    failedByExit ? '#ffaa00' : '#ff4444'
                    }]} />
                    <Text style={styles.statusText}>
                        {missionState === 'Active' ? t.navigating :
                            missionState === 'Paused' ? t.paused :
                                missionState === 'Success' ? t.planetDiscovered :
                                    failedByExit ? t.interrupted : t.missionFailed}
                    </Text>
                </View>

                {/* Timer */}
                <View style={styles.timerContainer}>
                    <View style={styles.timerRing}>
                        <View style={[styles.timerRingInner, {
                            borderColor: missionState === 'Failed' ? '#ff4444' :
                                missionState === 'Success' ? '#00ffaa' : '#00e5ff',
                        }]} />
                    </View>
                    <View style={styles.timerInner}>
                        <Text style={[
                            styles.timer,
                            missionState === 'Failed' && { color: '#ff4444' },
                            missionState === 'Success' && { color: '#00ffaa' },
                        ]}>
                            {formatTime(timeRemaining)}
                        </Text>
                        {focusDuration > 0 && (
                            <Text style={styles.timerProgress}>{Math.round(progress * 100)}%</Text>
                        )}
                    </View>
                </View>

                {/* Rocket */}
                <Animated.View style={[styles.rocketContainer, {
                    transform: [
                        { translateY: shipY },
                        { translateX: shipX },
                        {
                            rotate: shipRotate.interpolate({
                                inputRange: [-1, 1],
                                outputRange: ['-57.3deg', '57.3deg'],
                            })
                        },
                    ],
                }]}>
                    <RocketPreview
                        rocket={activeRocket}
                        size="large"
                        showFlame={missionState === 'Active' || missionState === 'Paused'}
                        flameStyle={{ opacity: missionState === 'Paused' ? 0.2 : flame1 }}
                    />
                </Animated.View>

                {/* Discovery overlay */}
                <Animated.View style={[styles.discoveryContainer, {
                    opacity: discoveryOpacity,
                    transform: [{ scale: discoveryScale }],
                }]}>
                    <View style={styles.discoveredPlanetWrapper}>
                        <Image source={discoveredImage} style={styles.discoveredPlanetImage} />
                    </View>
                    <Text style={styles.discoveryTitle}>{t.newBody}</Text>
                    <Text style={styles.discoverySubtitle}>+{focusDuration} {t.coinsEarned}</Text>
                </Animated.View>

                <View style={{ flex: 1 }} />

                {/* Action */}
                {missionState === 'Active' ? (
                    <View style={styles.actionRow}>
                        {/* Pause button — Infinite uses with ad */}
                        <TouchableOpacity
                            style={[styles.pauseButton, adBusy && styles.adButtonDisabled]}
                            onPress={handleWatchAdToPause}
                            disabled={adBusy}
                        >
                            <Text style={styles.pauseButtonText}>{adBusy ? t.loadingAd : t.watchAdToPause}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.abortButton} onPress={handleAbort}>
                            <Text style={styles.abortButtonText}>{t.abortMission}</Text>
                        </TouchableOpacity>
                    </View>
                ) : missionState === 'Paused' ? (
                    <View style={styles.pausedActions}>
                        <Text style={styles.pausedHint}>{t.pausedHint}</Text>
                        <TouchableOpacity style={styles.resumeButton} onPress={resumeMission}>
                            <Text style={styles.resumeButtonText}>{t.resumeMission}</Text>
                        </TouchableOpacity>
                    </View>
                ) : missionState === 'Failed' && failedByExit ? (
                    <View style={styles.failedByExitActions}>
                        <Text style={styles.failedByExitHint}>{t.missionInterrupted}</Text>
                        <TouchableOpacity
                            style={[styles.continueButton, adBusy && styles.adButtonDisabled]}
                            onPress={handleWatchAdToContinue}
                            disabled={adBusy}
                        >
                            <Text style={styles.continueButtonText}>{adBusy ? t.loadingAd : t.watchAdToContinue}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.exitButtonSmall} onPress={goHome}>
                            <Text style={styles.exitButtonSmallText}>{t.exit}</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={[styles.returnButton, adBusy && styles.adButtonDisabled]}
                        onPress={goHome}
                        disabled={adBusy}
                    >
                        <Text style={styles.returnButtonText}>
                            {missionState === 'Success'
                                ? (adBusy ? t.loadingAd : t.returnToBase)
                                : t.exit}
                        </Text>
                    </TouchableOpacity>
                )}
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    content: {
        flex: 1, alignItems: 'center',
        paddingTop: 80, paddingHorizontal: 24, paddingBottom: 40,
    },
    // Status
    statusBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 20, paddingVertical: 10,
        borderRadius: 30, gap: 8, marginBottom: 30,
    },
    statusDot: { width: 7, height: 7, borderRadius: 4 },
    statusText: {
        color: 'rgba(255,255,255,0.5)', fontSize: 11,
        fontWeight: '700', letterSpacing: 3,
    },
    // Timer
    timerContainer: {
        width: TIMER_SIZE, height: TIMER_SIZE,
        alignItems: 'center', justifyContent: 'center', marginBottom: 30,
    },
    timerRing: {
        position: 'absolute', width: TIMER_SIZE, height: TIMER_SIZE,
        borderRadius: TIMER_SIZE / 2, borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    timerRingInner: {
        position: 'absolute', width: TIMER_SIZE - 4, height: TIMER_SIZE - 4,
        borderRadius: TIMER_SIZE / 2, borderWidth: 2, borderColor: '#00e5ff', opacity: 0.25,
    },
    timerInner: { alignItems: 'center' },
    timer: {
        fontSize: 52, fontWeight: '200', color: '#fff',
        fontVariant: ['tabular-nums'], letterSpacing: 2,
    },
    timerProgress: {
        fontSize: 13, color: 'rgba(255,255,255,0.25)',
        fontWeight: '600', marginTop: 4, letterSpacing: 2,
    },
    // Rocket
    rocketContainer: { alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    // Discovery
    discoveryContainer: { position: 'absolute', top: height * 0.3, alignItems: 'center' },
    discoveredPlanetWrapper: {
        width: 140, height: 140,
        marginBottom: 20,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3, shadowRadius: 30, elevation: 15,
    },
    discoveredPlanetImage: {
        width: 140, height: 140, borderRadius: 70,
    },
    discoveryTitle: { color: '#00ffaa', fontSize: 24, fontWeight: '900', letterSpacing: 5 },
    discoverySubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 6, letterSpacing: 2 },
    // Buttons
    actionRow: {
        alignItems: 'center', gap: 12,
    },
    pauseButton: {
        borderWidth: 1, borderColor: 'rgba(255,170,0,0.35)',
        paddingVertical: 12, paddingHorizontal: 36, borderRadius: 100,
        backgroundColor: 'rgba(255,170,0,0.08)',
        marginBottom: 4,
    },
    pauseButtonText: { color: '#ffaa00', fontWeight: '700', letterSpacing: 2, fontSize: 12 },
    pausedActions: { alignItems: 'center', gap: 14 },
    pausedHint: {
        color: 'rgba(255,255,255,0.35)', fontSize: 13, textAlign: 'center', lineHeight: 20,
    },
    resumeButton: {
        backgroundColor: '#ffaa00',
        paddingVertical: 16, paddingHorizontal: 48, borderRadius: 100,
    },
    resumeButtonText: { color: '#050510', fontWeight: '800', letterSpacing: 3, fontSize: 13 },
    abortButton: {
        borderWidth: 1, borderColor: 'rgba(255,68,68,0.3)',
        paddingVertical: 16, paddingHorizontal: 48, borderRadius: 100,
        backgroundColor: 'rgba(255,68,68,0.06)',
    },
    abortButtonText: { color: '#ff6b6b', fontWeight: '700', letterSpacing: 3, fontSize: 13 },
    returnButton: {
        backgroundColor: '#fff', paddingVertical: 16,
        paddingHorizontal: 48, borderRadius: 100,
    },
    returnButtonText: { color: '#050510', fontWeight: '800', letterSpacing: 3, fontSize: 13 },
    failedByExitActions: { alignItems: 'center', gap: 12 },
    failedByExitHint: {
        color: 'rgba(255,255,255,0.4)', fontSize: 14, textAlign: 'center', lineHeight: 20,
    },
    continueButton: {
        borderWidth: 1, borderColor: 'rgba(255,170,0,0.35)',
        paddingVertical: 12, paddingHorizontal: 36, borderRadius: 100,
        backgroundColor: 'rgba(255,170,0,0.08)',
    },
    continueButtonText: { color: '#ffaa00', fontWeight: '700', letterSpacing: 2, fontSize: 12 },
    adButtonDisabled: { opacity: 0.65 },
    exitButtonSmall: {
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
        paddingVertical: 12, paddingHorizontal: 32, borderRadius: 100,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    exitButtonSmallText: { color: 'rgba(255,255,255,0.5)', fontWeight: '700', letterSpacing: 2, fontSize: 11 },

    // === SPACE EVENTS ===
    // UFO
    ufo: { alignItems: 'center' },
    ufoDome: {
        width: 20, height: 12, backgroundColor: 'rgba(100, 255, 180, 0.6)',
        borderTopLeftRadius: 10, borderTopRightRadius: 10,
    },
    ufoBody: {
        width: 42, height: 10, backgroundColor: 'rgba(180, 180, 200, 0.7)',
        borderRadius: 5, marginTop: -2,
    },
    ufoLight1: {
        position: 'absolute', bottom: -2, left: 8,
        width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255, 255, 100, 0.8)',
    },
    ufoLight2: {
        position: 'absolute', bottom: -2, left: 19,
        width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255, 100, 100, 0.8)',
    },
    ufoLight3: {
        position: 'absolute', bottom: -2, left: 30,
        width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(100, 200, 255, 0.8)',
    },
    // Meteorite
    meteorite: { alignItems: 'center', justifyContent: 'center' },
    meteoriteCore: {
        width: 22, height: 20, backgroundColor: 'rgba(160, 120, 80, 0.8)',
        borderRadius: 8, transform: [{ rotate: '15deg' }],
    },
    meteoriteCrater1: {
        position: 'absolute', top: 4, left: 6,
        width: 6, height: 5, borderRadius: 3, backgroundColor: 'rgba(100, 70, 40, 0.6)',
    },
    meteoriteCrater2: {
        position: 'absolute', bottom: 5, right: 5,
        width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(100, 70, 40, 0.6)',
    },
    // Comet
    comet: { flexDirection: 'row', alignItems: 'center' },
    cometTail: {
        width: 60, height: 4, backgroundColor: 'rgba(100, 180, 255, 0.15)',
        borderRadius: 2, marginRight: -8,
    },
    cometTail2: {
        width: 35, height: 2, backgroundColor: 'rgba(180, 220, 255, 0.25)',
        borderRadius: 1, marginRight: -6, marginTop: 0,
    },
    cometHead: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(200, 230, 255, 0.9)',
    },
    // Satellite
    satellite: { flexDirection: 'row', alignItems: 'center' },
    satPanelL: {
        width: 14, height: 6, backgroundColor: 'rgba(80, 120, 200, 0.6)',
        borderRadius: 1,
    },
    satBody: {
        width: 8, height: 8, backgroundColor: 'rgba(200, 200, 210, 0.7)',
        borderRadius: 2, marginHorizontal: 1,
    },
    satPanelR: {
        width: 14, height: 6, backgroundColor: 'rgba(80, 120, 200, 0.6)',
        borderRadius: 1,
    },
});
