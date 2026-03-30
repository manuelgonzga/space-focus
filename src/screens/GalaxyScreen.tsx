import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Alert,
    Animated, Dimensions, Image, Modal, ScrollView, Pressable,
    PanResponder, Share,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStore, Planet } from '../store/useStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import Starfield from '../components/Starfield';
import {
    PLANET_IMAGES,
    PLANET_CLASSIFICATION, PLANET_CLASS_COLORS,
} from '../constants/planets';
import {
    MAP_SECTIONS, ALL_BODIES, MapBody, MapSection,
} from '../constants/galaxyMapData';
import { useT } from '../i18n/LanguageContext';
import { planetNames, planetDescriptions, planetClassLabels, sectionTranslations } from '../i18n';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const MIN_ZOOM = 0.35;
const MAX_ZOOM = 1.8;

/* ═══════════════════════════════════════════════════
   MAIN SCREEN — Hub or active sub-map
   ═══════════════════════════════════════════════════ */
export default function GalaxyScreen() {
    const navigation = useNavigation();
    const { galaxyHistory, totalFocusMinutes } = useStore();
    const t = useT();
    const language = useStore((s) => s.language);
    const secT = sectionTranslations[language];
    const [activeSection, setActiveSection] = useState<MapSection | null>(null);
    const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);
    const [selectedBody, setSelectedBody] = useState<MapBody | null>(null);

    // Discovered set
    const discoveredIndices = useMemo(() => {
        const s = new Set<number>();
        galaxyHistory.forEach((p) => {
            const idx = p.imageIndex || ((parseInt(p.id, 10) % 46) + 1 || 1);
            s.add(idx);
        });
        return s;
    }, [galaxyHistory]);

    const findPlanetByIndex = (idx: number): Planet | undefined =>
        galaxyHistory.find((p) => {
            const pIdx = p.imageIndex || ((parseInt(p.id, 10) % 46) + 1 || 1);
            return pIdx === idx;
        });

    const countDiscovered = (section: MapSection) =>
        section.bodies.filter(b => discoveredIndices.has(b.imageIndex)).length;

    const handleBodyPress = (body: MapBody) => {
        if (discoveredIndices.has(body.imageIndex)) {
            const planet = findPlanetByIndex(body.imageIndex);
            if (planet) setSelectedPlanet(planet);
        } else {
            setSelectedBody(body);
        }
    };

    // Header animations
    const headerOpacity = useRef(new Animated.Value(0)).current;
    const headerTranslate = useRef(new Animated.Value(-20)).current;
    const contentOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.stagger(200, [
            Animated.parallel([
                Animated.timing(headerOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.timing(headerTranslate, { toValue: 0, duration: 600, useNativeDriver: true }),
            ]),
            Animated.timing(contentOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    const totalDiscovered = discoveredIndices.size;

    return (
        <View style={styles.container}>
            <Starfield speed="slow" density={50} />

            <SafeAreaView style={styles.safeArea}>
                {/* HEADER */}
                <Animated.View style={[styles.header, {
                    opacity: headerOpacity,
                    transform: [{ translateY: headerTranslate }],
                }]}>
                    <TouchableOpacity style={styles.backButton} onPress={() => {
                        if (activeSection) {
                            setActiveSection(null);
                        } else {
                            navigation.goBack();
                        }
                    }}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.title}>
                            {activeSection
                                ? (secT as any)[`title_${activeSection.id}`] ?? activeSection.title
                                : t.yourGalaxy}
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {activeSection
                                ? `${countDiscovered(activeSection)} / ${activeSection.bodies.length} ${t.discovered}`
                                : `${totalDiscovered} / ${ALL_BODIES.length} ${t.discovered}`
                            }
                        </Text>
                    </View>
                    <View style={{ width: 40 }} />
                </Animated.View>

                {/* STATS (hub only) */}
                {!activeSection && galaxyHistory.length > 0 && (
                    <Animated.View style={[styles.statsBar, { opacity: headerOpacity }]}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{totalFocusMinutes}</Text>
                            <Text style={styles.statUnit}>{t.minFocused}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{galaxyHistory.length}</Text>
                            <Text style={styles.statUnit}>{t.missions}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{Math.round((totalDiscovered / ALL_BODIES.length) * 100)}%</Text>
                            <Text style={styles.statUnit}>{t.explored}</Text>
                        </View>
                    </Animated.View>
                )}

                {/* CONTENT */}
                <Animated.View style={[{ flex: 1 }, { opacity: contentOpacity }]}>
                    {activeSection ? (
                        <SectionMap
                            section={activeSection}
                            discoveredIndices={discoveredIndices}
                            onBodyPress={handleBodyPress}
                        />
                    ) : (
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.hubContent}
                        >
                            {MAP_SECTIONS.map((section) => (
                                <SectionCard
                                    key={section.id}
                                    section={section}
                                    discovered={countDiscovered(section)}
                                    total={section.bodies.length}
                                    onPress={() => setActiveSection(section)}
                                />
                            ))}
                        </ScrollView>
                    )}
                </Animated.View>
            </SafeAreaView>

            {/* Modals */}
            {selectedPlanet && (
                <PlanetDetailModal planet={selectedPlanet} onClose={() => setSelectedPlanet(null)} />
            )}
            {selectedBody && (
                <LockedPlanetModal body={selectedBody} onClose={() => setSelectedBody(null)} />
            )}
        </View>
    );
}

/* ═══════════════════════════════════════════════════
   SECTION CARD (hub)
   ═══════════════════════════════════════════════════ */
function SectionCard({ section, discovered, total, onPress }: {
    section: MapSection; discovered: number; total: number; onPress: () => void;
}) {
    const scaleAnim = useRef(new Animated.Value(0.92)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const language = useStore((s) => s.language);
    const secT = sectionTranslations[language];
    const translatedTitle = (secT as any)[`title_${section.id}`] ?? section.title;
    const translatedSubtitle = (secT as any)[`subtitle_${section.id}`] ?? section.subtitle;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    const pct = total > 0 ? Math.round((discovered / total) * 100) : 0;

    return (
        <Animated.View style={{ opacity: opacityAnim, transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={[styles.sectionCard, { borderColor: section.color + '30' }]}
                onPress={onPress}
                activeOpacity={0.75}
            >
                {/* Glow background */}
                <View style={[styles.sectionGlow, { backgroundColor: section.glowColor }]} />

                <View style={styles.sectionCardContent}>
                    {/* Icon + Title */}
                    <View style={styles.sectionHeader}>
                        {section.icon ? <Text style={styles.sectionIcon}>{section.icon}</Text> : null}
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.sectionTitle, { color: section.color }]}>
                                {translatedTitle}
                            </Text>
                            <Text style={styles.sectionSubtitle}>{translatedSubtitle}</Text>
                        </View>
                        <Text style={styles.sectionArrow}>→</Text>
                    </View>

                    {/* Progress bar */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, {
                                width: `${pct}%` as any,
                                backgroundColor: section.color,
                            }]} />
                        </View>
                        <Text style={[styles.progressText, { color: section.color }]}>
                            {discovered}/{total}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

/* ═══════════════════════════════════════════════════
   SECTION MAP — pannable, zoomable map for one section
   ═══════════════════════════════════════════════════ */
function SectionMap({ section, discoveredIndices, onBodyPress }: {
    section: MapSection;
    discoveredIndices: Set<number>;
    onBodyPress: (body: MapBody) => void;
}) {
    /* ── Animated values (drive native layer, no re-renders) ── */
    const scaleAnim = useRef(new Animated.Value(0.5)).current;
    const transX = useRef(new Animated.Value(0)).current;
    const transY = useRef(new Animated.Value(0)).current;
    const language = useStore((s) => s.language);
    const secT = sectionTranslations[language];

    /* ── Current numeric values (refs for perf) ── */
    const curScale = useRef(0.5);
    const curTx = useRef(0);
    const curTy = useRef(0);

    /* ── Zoom label — only updates on gesture end / button press ── */
    const [zoomPct, setZoomPct] = useState(50);

    /* ── Gesture tracking refs ── */
    const isPinching = useRef(false);
    const pinchBaseDist = useRef(0);
    const pinchBaseScale = useRef(0.5);
    const pinchBaseTx = useRef(0);
    const pinchBaseTy = useRef(0);
    const pinchMidX = useRef(0);
    const pinchMidY = useRef(0);
    const panLastDx = useRef(0);
    const panLastDy = useRef(0);

    /* ── Centre on mount ── */
    useEffect(() => {
        const t = setTimeout(() => {
            const s = 0.5;
            const tx = SCREEN_W / 2 - section.centerX * s;
            const ty = SCREEN_H / 2 - section.centerY * s;
            curTx.current = tx;
            curTy.current = ty;
            transX.setValue(tx);
            transY.setValue(ty);
        }, 100);
        return () => clearTimeout(t);
    }, [section.id]);

    /* ── Helpers ── */
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

    const touchDist = (touches: any[]) => {
        const dx = touches[0].pageX - touches[1].pageX;
        const dy = touches[0].pageY - touches[1].pageY;
        return Math.sqrt(dx * dx + dy * dy);
    };

    /* ── PanResponder — pan + pinch ── */
    const panResponder = useRef(
        PanResponder.create({
            // Don't capture taps — let planet buttons receive them
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (evt, gs) =>
                (evt.nativeEvent.touches?.length ?? gs.numberActiveTouches) >= 2 ||
                Math.abs(gs.dx) > 5 || Math.abs(gs.dy) > 5,

            onPanResponderGrant: (evt) => {
                panLastDx.current = 0;
                panLastDy.current = 0;
                isPinching.current = false;
                const touches = evt.nativeEvent.touches;
                if (touches && touches.length >= 2) {
                    isPinching.current = true;
                    pinchBaseDist.current = touchDist(touches);
                    pinchBaseScale.current = curScale.current;
                    pinchBaseTx.current = curTx.current;
                    pinchBaseTy.current = curTy.current;
                    pinchMidX.current = (touches[0].pageX + touches[1].pageX) / 2;
                    pinchMidY.current = (touches[0].pageY + touches[1].pageY) / 2;
                }
            },

            onPanResponderMove: (evt, gs) => {
                const touches = evt.nativeEvent.touches;

                if (touches && touches.length >= 2) {
                    // ── Start new pinch if transitioning from pan ──
                    if (!isPinching.current) {
                        isPinching.current = true;
                        pinchBaseDist.current = touchDist(touches);
                        pinchBaseScale.current = curScale.current;
                        pinchBaseTx.current = curTx.current;
                        pinchBaseTy.current = curTy.current;
                        pinchMidX.current = (touches[0].pageX + touches[1].pageX) / 2;
                        pinchMidY.current = (touches[0].pageY + touches[1].pageY) / 2;
                    }

                    // ── Pinch-to-zoom with focal point ──
                    const d = touchDist(touches);
                    const newScale = clamp(
                        pinchBaseScale.current * (d / pinchBaseDist.current),
                        MIN_ZOOM, MAX_ZOOM,
                    );
                    // Keep pinch midpoint fixed on screen
                    const ratio = newScale / pinchBaseScale.current;
                    const newTx = pinchMidX.current - (pinchMidX.current - pinchBaseTx.current) * ratio;
                    const newTy = pinchMidY.current - (pinchMidY.current - pinchBaseTy.current) * ratio;
                    curScale.current = newScale;
                    curTx.current = newTx;
                    curTy.current = newTy;
                    scaleAnim.setValue(newScale);
                    transX.setValue(newTx);
                    transY.setValue(newTy);
                } else {
                    // ── Transition from pinch to pan ──
                    if (isPinching.current) {
                        isPinching.current = false;
                        panLastDx.current = gs.dx;
                        panLastDy.current = gs.dy;
                        return;
                    }
                    // ── Single-finger pan ──
                    const ddx = gs.dx - panLastDx.current;
                    const ddy = gs.dy - panLastDy.current;
                    panLastDx.current = gs.dx;
                    panLastDy.current = gs.dy;
                    curTx.current += ddx;
                    curTy.current += ddy;
                    transX.setValue(curTx.current);
                    transY.setValue(curTy.current);
                }
            },

            onPanResponderRelease: () => {
                isPinching.current = false;
                setZoomPct(Math.round(curScale.current * 100));
            },
            onPanResponderTerminate: () => {
                isPinching.current = false;
            },
        })
    ).current;

    /* ── Button zoom — zooms toward viewport centre ── */
    const changeZoom = useCallback((delta: number) => {
        const oldS = curScale.current;
        const newS = clamp(oldS + delta, MIN_ZOOM, MAX_ZOOM);
        if (newS === oldS) return;
        const fx = SCREEN_W / 2;
        const fy = SCREEN_H / 2;
        const ratio = newS / oldS;
        const newTx = fx - (fx - curTx.current) * ratio;
        const newTy = fy - (fy - curTy.current) * ratio;
        curScale.current = newS;
        curTx.current = newTx;
        curTy.current = newTy;
        scaleAnim.setValue(newS);
        transX.setValue(newTx);
        transY.setValue(newTy);
        setZoomPct(Math.round(newS * 100));
    }, []);

    const cx = section.centerX;
    const cy = section.centerY;

    return (
        <View style={{ flex: 1 }}>
            {/* Zoom controls */}
            <View style={styles.zoomControls}>
                <TouchableOpacity
                    style={[styles.zoomBtn, zoomPct <= Math.round(MIN_ZOOM * 100) && styles.zoomBtnDisabled]}
                    onPress={() => changeZoom(-0.15)}
                    disabled={zoomPct <= Math.round(MIN_ZOOM * 100)}
                >
                    <Text style={styles.zoomBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.zoomLabel}>{zoomPct}%</Text>
                <TouchableOpacity
                    style={[styles.zoomBtn, zoomPct >= Math.round(MAX_ZOOM * 100) && styles.zoomBtnDisabled]}
                    onPress={() => changeZoom(0.15)}
                    disabled={zoomPct >= Math.round(MAX_ZOOM * 100)}
                >
                    <Text style={styles.zoomBtnText}>+</Text>
                </TouchableOpacity>
            </View>

            {/* Map — fully gesture-driven */}
            <View style={{ flex: 1, overflow: 'hidden' }} {...panResponder.panHandlers}>
                <Animated.View style={{
                    width: section.width,
                    height: section.height,
                    transform: [
                        { translateX: transX },
                        { translateY: transY },
                        { scale: scaleAnim },
                    ],
                    // @ts-ignore — transformOrigin supported on RN 0.73+
                    transformOrigin: 'top left',
                }}>
                    <View style={[styles.mapCanvas, {
                        width: section.width,
                        height: section.height,
                    }]}>
                        {/* Orbit rings */}
                        {section.orbitRings.map((ring, i) => (
                            <View
                                key={`ring-${i}`}
                                style={[styles.orbitRing, {
                                    width: ring.radius * 2,
                                    height: ring.radius * 2,
                                    left: cx - ring.radius,
                                    top: cy - ring.radius,
                                    borderRadius: ring.radius,
                                    borderWidth: ring.dashed ? 1.5 : 1,
                                    borderColor: ring.dashed
                                        ? 'rgba(255,255,255,0.1)'
                                        : 'rgba(255,255,255,0.04)',
                                }]}
                            />
                        ))}

                        {/* Ring labels */}
                        {section.orbitRings.filter(r => r.label).map((ring, i) => {
                            const key = ring.label.replace(/[^A-Z]/g, '_').toLowerCase();
                            const label =
                                ring.label === 'ASTEROID BELT' ? secT.asteroidBelt :
                                ring.label === 'KUIPER BELT'   ? secT.kuiperBelt   :
                                ring.label === 'EXOPLANET ZONE' ? secT.exoplanetZone :
                                ring.label === 'NEBULAE & GALAXIES' ? secT.nebulaeGalaxies :
                                ring.label;
                            return (
                                <View key={`rl-${i}`} style={[styles.ringLabelWrapper, {
                                    left: cx - 70, top: cy - ring.radius - 40,
                                }]}>
                                    <Text style={styles.ringLabel}>{label}</Text>
                                </View>
                            );
                        })}

                        {/* Zone labels */}
                        {section.zoneLabels.map((z, i) => {
                            const label =
                                z.text === 'INNER SYSTEM'        ? secT.innerSystem        :
                                z.text === 'OUTER SYSTEM'        ? secT.outerSystem        :
                                z.text === 'DEEP SPACE'          ? secT.deepSpaceCenter    :
                                z.text === '⚠ UNCHARTED TERRITORY' ? secT.unchartedTerritory :
                                z.text;
                            return (
                                <View key={`zl-${i}`} style={[styles.zoneLabelWrapper, {
                                    left: z.x - 100, top: z.y,
                                }]}>
                                    <Text style={styles.zoneLabel}>{label}</Text>
                                </View>
                            );
                        })}

                        {/* Sun (solar system only) */}
                        {section.hasSun && (
                            <View style={[styles.sunContainer, { left: cx - 32, top: cy - 32 }]}>
                                <View style={styles.sunOuter}>
                                    <View style={styles.sunInner} />
                                </View>
                                <Text style={styles.sunLabel}>{secT.sun}</Text>
                            </View>
                        )}

                        {/* Centre marker (non-solar sections) */}
                        {!section.hasSun && (
                            <View style={[styles.centerMarker, { left: cx - 20, top: cy - 20 }]}>
                                <View style={[styles.centerDot, { backgroundColor: section.color + '30', borderColor: section.color + '50' }]}>
                                    <View style={[styles.centerDotInner, { backgroundColor: section.color }]} />
                                </View>
                            </View>
                        )}

                        {/* Bodies */}
                        {section.bodies.map((body) => (
                            <MapNode
                                key={body.imageIndex}
                                body={body}
                                discovered={discoveredIndices.has(body.imageIndex)}
                                onPress={() => onBodyPress(body)}
                            />
                        ))}
                    </View>
                </Animated.View>
            </View>
        </View>
    );
}

/* ═══════════════════════════════════════════════════
   MAP NODE
   ═══════════════════════════════════════════════════ */
function MapNode({ body, discovered, onPress }: {
    body: MapBody; discovered: boolean; onPress: () => void;
}) {
    const pulseAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const language = useStore((s) => s.language);

    const planetImage = PLANET_IMAGES[body.imageIndex] || PLANET_IMAGES[1];
    const name = planetNames[language][body.imageIndex] || planetNames['en'][body.imageIndex] || 'Unknown';
    const planetClass = PLANET_CLASSIFICATION[body.imageIndex] || 'PLANET';
    const classColors = PLANET_CLASS_COLORS[planetClass];

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: 1, friction: 6, tension: 80,
            useNativeDriver: true,
            delay: Math.random() * 600,
        }).start();

        if (discovered) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
                ])
            ).start();
        }
    }, [discovered]);

    const glowOpacity = pulseAnim.interpolate({
        inputRange: [0, 1], outputRange: [0.3, 0.8],
    });

    const sz = body.displaySize;

    return (
        <Animated.View style={[styles.nodeWrapper, {
            left: body.x - sz / 2 - 14,
            top: body.y - sz / 2 - 8,
            width: sz + 28,
            transform: [{ scale: scaleAnim }],
        }]}>
            <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.nodeTouchable}>
                {discovered && (
                    <Animated.View style={[styles.glowRing, {
                        width: sz + 14, height: sz + 14,
                        borderRadius: (sz + 14) / 2,
                        borderColor: classColors.border,
                        opacity: glowOpacity,
                        alignSelf: 'center',
                    }]} />
                )}
                <View style={[styles.nodeImageContainer, {
                    width: sz, height: sz, borderRadius: sz / 2, alignSelf: 'center',
                }]}>
                    {discovered ? (
                        <Image source={planetImage} style={{ width: sz, height: sz, borderRadius: sz / 2 }} />
                    ) : (
                        <View style={[styles.lockedCircle, { width: sz, height: sz, borderRadius: sz / 2 }]}>
                            <Text style={[styles.lockedIcon, { fontSize: Math.max(sz * 0.4, 10) }]}>?</Text>
                        </View>
                    )}
                </View>
                <Text
                    style={[styles.nodeLabel, { color: discovered ? '#fff' : 'rgba(255,255,255,0.25)' }]}
                    numberOfLines={1}
                >{discovered ? name : '???'}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

/* ═══════════════════════════════════════════════════
   LOCKED PLANET MODAL
   ═══════════════════════════════════════════════════ */
function LockedPlanetModal({ body, onClose }: { body: MapBody; onClose: () => void }) {
    const scaleAnim = useRef(new Animated.Value(0.82)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const language = useStore((s) => s.language);
    const name = planetNames[language][body.imageIndex] || planetNames['en'][body.imageIndex] || 'Unknown';
    const planetClass = PLANET_CLASSIFICATION[body.imageIndex] || 'PLANET';
    const classColors = PLANET_CLASS_COLORS[planetClass];
    const t = useT();
    const classLabel = (planetClassLabels[language] ?? planetClassLabels['en'])[planetClass] ?? planetClass;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(scaleAnim, { toValue: 0.88, duration: 180, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        ]).start(() => onClose());
    };

    return (
        <Modal transparent animationType="none" onRequestClose={handleClose}>
            <Pressable style={styles.modalOverlay} onPress={handleClose}>
                <Animated.View style={[styles.lockedModalCard, {
                    opacity: opacityAnim, transform: [{ scale: scaleAnim }],
                }]}>
                    <Pressable>
                        <View style={styles.lockedModalCircle}>
                            <Text style={styles.lockedModalIcon}>🔒</Text>
                        </View>
                        <Text style={styles.lockedModalName}>???</Text>
                        <View style={[styles.classTag, {
                            backgroundColor: classColors.bg, borderColor: classColors.border,
                            alignSelf: 'center', marginBottom: 16,
                        }]}>
                            <Text style={[styles.classTagText, { color: classColors.text }]}>{classLabel}</Text>
                        </View>
                        <Text style={styles.lockedModalHint}>
                            {t.completeMissions}
                        </Text>
                        <TouchableOpacity style={styles.modalCloseBtn} onPress={handleClose}>
                            <Text style={styles.modalCloseBtnText}>{t.close}</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Animated.View>
            </Pressable>
        </Modal>
    );
}

/* ═══════════════════════════════════════════════════
   PLANET DETAIL MODAL
   ═══════════════════════════════════════════════════ */
function PlanetDetailModal({ planet, onClose }: { planet: Planet; onClose: () => void }) {
    const scaleAnim = useRef(new Animated.Value(0.82)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const t = useT();
    const language = useStore((s) => s.language);

    const stableIdx = planet.imageIndex || ((parseInt(planet.id, 10) % 46) + 1 || 1);
    const planetClass = PLANET_CLASSIFICATION[stableIdx] || 'PLANET';
    const classColors = PLANET_CLASS_COLORS[planetClass];
    const classLabel = (planetClassLabels[language] ?? planetClassLabels['en'])[planetClass] ?? planetClass;
    const planetImage = PLANET_IMAGES[stableIdx] || PLANET_IMAGES[1];
    // Always resolve name from dictionary so legacy/test names never appear
    const displayName = (planetNames[language] ?? planetNames['en'])[stableIdx]
        || (planetNames['en'])[stableIdx]
        || planet.name;
    const description = (planetDescriptions[language] ?? planetDescriptions['en'])[stableIdx]
        || (planetDescriptions['en'])[stableIdx]
        || '';
    const date = new Date(planet.date).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
    });
    const duration = planet.duration >= 60
        ? t.minutesUnit(Math.floor(planet.duration / 60))
        : t.secondsUnit(planet.duration);

    const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.manuglezg.SpaceFocus';

    const handleShare = async () => {
        try {
            await Share.share({
                message: t.shareMsg(displayName, classLabel, duration, date, PLAY_STORE_URL),
            });
        } catch {
            Alert.alert(t.shareError, t.shareErrorMsg);
        }
    };

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(scaleAnim, { toValue: 0.88, duration: 180, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        ]).start(() => onClose());
    };

    return (
        <Modal transparent animationType="none" onRequestClose={handleClose}>
            <Pressable style={styles.modalOverlay} onPress={handleClose}>
                <Animated.View style={[styles.modalCard, {
                    opacity: opacityAnim, transform: [{ scale: scaleAnim }],
                }]}>
                    <Pressable style={styles.modalInner}>
                        <TouchableOpacity
                            style={styles.modalShareBtn}
                            onPress={handleShare}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.modalShareBtnIcon}>↗</Text>
                        </TouchableOpacity>

                        <View style={styles.modalImageWrapper}>
                            <Image source={planetImage} style={styles.modalPlanetImage} />
                            <View style={styles.modalImageGlow} />
                        </View>
                        <Text style={styles.modalPlanetName}>{displayName}</Text>
                        <View style={[styles.classTag, {
                            marginTop: -12, marginBottom: 20,
                            backgroundColor: classColors.bg, borderColor: classColors.border,
                        }]}>
                            <Text style={[styles.classTagText, { color: classColors.text }]}>{classLabel}</Text>
                        </View>
                        <View style={styles.modalDescBox}>
                            <Text style={styles.modalDescLabel}>{t.dataArchive}</Text>
                            <Text style={styles.modalDescText}>{description}</Text>
                        </View>
                        <View style={styles.modalStats}>
                            <View style={styles.modalStatItem}>
                                <Text style={styles.modalStatValue}>{duration}</Text>
                                <Text style={styles.modalStatLabel}>{t.focusSession}</Text>
                            </View>
                            <View style={styles.modalStatDivider} />
                            <View style={styles.modalStatItem}>
                                <Text style={styles.modalStatValue}>{date}</Text>
                                <Text style={styles.modalStatLabel}>{t.discoveredLabel}</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.modalCloseBtn} onPress={handleClose}>
                            <Text style={styles.modalCloseBtnText}>{t.close}</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Animated.View>
            </Pressable>
        </Modal>
    );
}

/* ═══════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════ */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    safeArea: { flex: 1 },

    // Header
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 20, paddingVertical: 12, zIndex: 10,
    },
    backButton: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.06)',
        justifyContent: 'center', alignItems: 'center',
    },
    backIcon: { color: '#fff', fontSize: 20 },
    headerCenter: { flex: 1, alignItems: 'center' },
    title: { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: 4 },
    headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 4, letterSpacing: 1 },

    // Stats
    statsBar: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
        marginHorizontal: 20, marginBottom: 8, paddingVertical: 10,
        backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 16,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', zIndex: 10,
    },
    statItem: { alignItems: 'center', paddingHorizontal: 16 },
    statValue: { fontSize: 18, fontWeight: '800', color: '#00e5ff', fontVariant: ['tabular-nums'] },
    statUnit: { fontSize: 9, color: 'rgba(255,255,255,0.3)', marginTop: 2, letterSpacing: 1 },
    statDivider: { width: 1, height: 24, backgroundColor: 'rgba(255,255,255,0.08)' },

    // Hub
    hubContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 30 },

    // Section cards
    sectionCard: {
        marginBottom: 16, borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1, overflow: 'hidden',
    },
    sectionGlow: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 80, borderRadius: 24,
    },
    sectionCardContent: { padding: 22 },
    sectionHeader: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 28,
    },
    sectionIcon: { fontSize: 36, marginRight: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 3 },
    sectionSubtitle: {
        fontSize: 11, color: 'rgba(255,255,255,0.35)',
        marginTop: 3, letterSpacing: 0.5,
    },
    sectionArrow: { color: 'rgba(255,255,255,0.3)', fontSize: 22, fontWeight: '300' },

    progressContainer: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
    },
    progressBar: {
        flex: 1, height: 6, borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.06)',
        overflow: 'hidden',
    },
    progressFill: { height: 6, borderRadius: 3 },
    progressText: {
        fontSize: 12, fontWeight: '800', letterSpacing: 1,
        fontVariant: ['tabular-nums'],
    },

    // Zoom
    zoomControls: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        marginBottom: 6, zIndex: 10, gap: 12,
    },
    zoomBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    },
    zoomBtnDisabled: { opacity: 0.3 },
    zoomBtnText: { color: '#fff', fontSize: 22, fontWeight: '600', lineHeight: 24, marginTop: -1 },
    zoomLabel: {
        color: 'rgba(255,255,255,0.4)', fontSize: 11,
        fontWeight: '700', letterSpacing: 1, minWidth: 40, textAlign: 'center',
    },

    // Map
    mapCanvas: { position: 'relative' },
    orbitRing: { position: 'absolute' },
    ringLabelWrapper: { position: 'absolute', width: 140, alignItems: 'center' },
    ringLabel: { color: 'rgba(255,255,255,0.15)', fontSize: 7, fontWeight: '700', letterSpacing: 2 },
    zoneLabelWrapper: { position: 'absolute', width: 200, alignItems: 'center' },
    zoneLabel: { color: 'rgba(255,255,255,0.12)', fontSize: 10, fontWeight: '800', letterSpacing: 3 },

    // Sun
    sunContainer: { position: 'absolute', width: 64, alignItems: 'center', zIndex: 5 },
    sunOuter: {
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: 'rgba(255,200,50,0.15)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,200,50,0.3)',
    },
    sunInner: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#ffcc33',
        shadowColor: '#ffcc33', shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8, shadowRadius: 20, elevation: 15,
    },
    sunLabel: { color: 'rgba(255,200,50,0.6)', fontSize: 8, fontWeight: '800', letterSpacing: 2, marginTop: 4 },

    // Centre marker (non-solar)
    centerMarker: { position: 'absolute', width: 40, height: 40, alignItems: 'center', justifyContent: 'center', zIndex: 5 },
    centerDot: {
        width: 28, height: 28, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1,
    },
    centerDotInner: { width: 10, height: 10, borderRadius: 5 },

    // Nodes
    nodeWrapper: { position: 'absolute', alignItems: 'center', zIndex: 3 },
    nodeTouchable: { alignItems: 'center' },
    glowRing: { position: 'absolute', top: -7, borderWidth: 2 },
    nodeImageContainer: { overflow: 'hidden' },
    lockedCircle: {
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center',
    },
    lockedIcon: { color: 'rgba(255,255,255,0.15)', fontWeight: '800' },
    nodeLabel: {
        fontSize: 8, fontWeight: '700', letterSpacing: 0.5,
        marginTop: 4, textAlign: 'center', maxWidth: 80,
    },

    // Locked modal
    lockedModalCard: {
        width: '80%', backgroundColor: '#0d0d22',
        borderRadius: 28, padding: 28,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center',
    },
    lockedModalCircle: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 16, alignSelf: 'center',
    },
    lockedModalIcon: { fontSize: 32 },
    lockedModalName: {
        color: '#fff', fontSize: 20, fontWeight: '800',
        letterSpacing: 1, textAlign: 'center', marginBottom: 8,
    },
    lockedModalHint: {
        color: 'rgba(255,255,255,0.35)', fontSize: 13, lineHeight: 20,
        textAlign: 'center', marginBottom: 24, paddingHorizontal: 10,
    },

    // Detail modal
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24,
    },
    modalCard: {
        width: '100%', backgroundColor: '#0d0d22',
        borderRadius: 28, padding: 28,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center',
    },
    modalInner: { width: '100%', alignItems: 'center', position: 'relative' },
    modalShareBtn: {
        position: 'absolute', top: -10, right: -6,
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.09)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
        zIndex: 10,
    },
    modalShareBtnIcon: {
        color: '#fff', fontSize: 20, fontWeight: '800',
        marginTop: -2,
    },
    modalImageWrapper: {
        width: 160, height: 160, marginBottom: 20,
        shadowColor: '#fff', shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.15, shadowRadius: 30, elevation: 10,
    },
    modalPlanetImage: { width: 160, height: 160, borderRadius: 80 },
    modalImageGlow: {
        position: 'absolute', width: 160, height: 160, borderRadius: 80,
        backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    },
    modalPlanetName: {
        color: '#fff', fontSize: 24, fontWeight: '800',
        letterSpacing: 1.5, textAlign: 'center', marginBottom: 20,
    },
    modalStats: {
        flexDirection: 'row', alignItems: 'center',
        width: '100%', marginBottom: 20,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 14, paddingVertical: 14,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    },
    modalStatItem: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
    modalStatValue: { color: '#fff', fontSize: 13, fontWeight: '700', textAlign: 'center', marginBottom: 3 },
    modalStatLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: '700', letterSpacing: 1.5, textAlign: 'center' },
    modalStatDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.08)' },
    modalDescBox: {
        width: '100%', backgroundColor: 'rgba(0,229,255,0.04)',
        borderRadius: 14, padding: 16, marginBottom: 22,
        borderWidth: 1, borderColor: 'rgba(0,229,255,0.12)',
    },
    modalDescLabel: { color: '#00e5ff', fontSize: 9, fontWeight: '800', letterSpacing: 2.5, marginBottom: 8 },
    modalDescText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, lineHeight: 20, fontStyle: 'italic' },
    modalCloseBtn: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        paddingVertical: 13, paddingHorizontal: 48, borderRadius: 100,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    },
    modalCloseBtnText: { color: 'rgba(255,255,255,0.5)', fontWeight: '700', fontSize: 12, letterSpacing: 3 },
    classTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1 },
    classTagText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
});
