import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Modal, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useStore, ROCKETS } from '../store/useStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import Starfield from '../components/Starfield';
import RocketPreview from '../components/RocketPreview';
import { signalMissionStarted } from '../services/telemetry';
import { useT } from '../i18n/LanguageContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const { width } = Dimensions.get('window');

export default function HomeScreen() {
    const navigation = useNavigation<NavigationProp>();
    const { launchMission, galaxyHistory, totalFocusMinutes, coins, activeRocketId } = useStore();
    const activeRocket = ROCKETS.find(r => r.id === activeRocketId) || ROCKETS[0];
    const t = useT();

    const TIME_OPTIONS = [
        { label: '20', value: 20 * 60, subtitle: 'MIN' },
        { label: '40', value: 40 * 60, subtitle: 'MIN' },
        { label: '60', value: 60 * 60, subtitle: 'MIN' },
    ];

    const [selectedTime, setSelectedTime] = useState(TIME_OPTIONS[0].value);
    const [customSelected, setCustomSelected] = useState(false);
    const [showCustomModal, setShowCustomModal] = useState(false);
    const [customMinutes, setCustomMinutes] = useState('');
    const [showDndModal, setShowDndModal] = useState(false);

    const fadeIn = useRef(new Animated.Value(0)).current;
    const buttonGlow = useRef(new Animated.Value(0.4)).current;
    const buttonScale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.timing(fadeIn, { toValue: 1, duration: 1000, useNativeDriver: true }).start();
        Animated.loop(
            Animated.sequence([
                Animated.timing(buttonGlow, { toValue: 0.8, duration: 1500, useNativeDriver: true }),
                Animated.timing(buttonGlow, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const handleSelectCustom = () => {
        setShowCustomModal(true);
    };

    const confirmCustom = () => {
        const mins = parseInt(customMinutes, 10);
        if (mins >= 20 && mins <= 180) {
            setSelectedTime(mins * 60);
            setCustomSelected(true);
            setShowCustomModal(false);
        }
    };

    const handleLaunch = () => {
        setShowDndModal(true);
    };

    const confirmLaunch = () => {
        setShowDndModal(false);
        Animated.sequence([
            Animated.timing(buttonScale, { toValue: 0.92, duration: 100, useNativeDriver: true }),
            Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
        ]).start(() => {
            launchMission(selectedTime);
            signalMissionStarted(selectedTime);
            navigation.reset({ index: 1, routes: [{ name: 'Home' }, { name: 'Mission' }] });
        });
    };

    return (
        <View style={styles.container}>
            <Starfield speed="slow" density={70} />

            <SafeAreaView style={styles.safeArea}>
                <Animated.View style={[styles.content, { opacity: fadeIn }]}>
                    {/* Header */}
                    <View style={styles.topBar}>
                        <View>
                            <View style={styles.headerRow}>
                                <Text style={styles.logo}>STAY</Text>
                                <Text style={styles.logoAccent}>FOCUS</Text>
                            </View>
                            <Text style={styles.subtitle}>{t.subtitle}</Text>
                        </View>
                        <View style={styles.coinBadge}>
                            <View style={styles.coinDot} />
                            <Text style={styles.coinText}>{coins}</Text>
                        </View>
                    </View>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <TouchableOpacity
                            style={styles.statCard}
                            onPress={() => navigation.navigate('Galaxy')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.statNumber}>{galaxyHistory.length}</Text>
                            <Text style={styles.statLabel}>{t.cosmicBodies}</Text>
                        </TouchableOpacity>
                        <View style={styles.statCard}>
                            <Text style={styles.statNumber}>{totalFocusMinutes}</Text>
                            <Text style={styles.statLabel}>{t.minutes}</Text>
                        </View>
                    </View>

                    {/* Static Rocket */}
                    <View style={styles.rocketSection}>
                        <RocketPreview rocket={activeRocket} size="medium" />
                        <Text style={styles.rocketLabel}>{activeRocket.name}</Text>
                    </View>

                    {/* Time Selector */}
                    <View style={styles.selectorSection}>
                        <Text style={styles.sectionLabel}>{t.missionDuration}</Text>
                        <View style={styles.timeRow}>
                            {TIME_OPTIONS.map((option) => {
                                const isSelected = !customSelected && selectedTime === option.value;
                                return (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[styles.timeChip, isSelected && styles.timeChipSelected]}
                                        onPress={() => {
                                            setSelectedTime(option.value);
                                            setCustomSelected(false);
                                        }}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[styles.timeChipNumber, isSelected && styles.timeChipNumberSel]}>
                                            {option.label}
                                        </Text>
                                        <Text style={[styles.timeChipSub, isSelected && styles.timeChipSubSel]}>
                                            {option.subtitle}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                            {/* Custom */}
                            <TouchableOpacity
                                style={[styles.timeChip, customSelected && styles.timeChipSelected]}
                                onPress={handleSelectCustom}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.timeChipNumber, customSelected && styles.timeChipNumberSel]}>
                                    {customSelected ? Math.floor(selectedTime / 60) : '?'}
                                </Text>
                                <Text style={[styles.timeChipSub, customSelected && styles.timeChipSubSel]}>
                                    {t.custom}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Launch Button */}
                    <Animated.View style={[styles.launchContainer, { transform: [{ scale: buttonScale }] }]}>
                        <Animated.View style={[styles.launchGlow, { opacity: buttonGlow }]} />
                        <TouchableOpacity style={styles.launchButton} onPress={handleLaunch} activeOpacity={0.8}>
                            <Text style={styles.launchText}>{t.launchMission}</Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Bottom links */}
                    <View style={styles.bottomLinks}>
                        <TouchableOpacity style={styles.bottomLink} onPress={() => navigation.navigate('Shop')}>
                            <Text style={styles.bottomLinkText}>{t.hangar}</Text>
                        </TouchableOpacity>
                        <View style={styles.linkDivider} />
                        <TouchableOpacity style={styles.bottomLink} onPress={() => navigation.navigate('Galaxy')}>
                            <Text style={styles.bottomLinkText}>{t.galaxy}</Text>
                        </TouchableOpacity>
                        <View style={styles.linkDivider} />
                        <TouchableOpacity style={styles.bottomLink} onPress={() => navigation.navigate('Options')}>
                            <Text style={styles.bottomLinkText}>{t.options}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </SafeAreaView>

            {/* Custom Duration Modal */}
            <Modal visible={showCustomModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{t.customDuration}</Text>
                        <Text style={styles.modalSub}>{t.enterMinutes}</Text>
                        <TextInput
                            style={styles.modalInput}
                            keyboardType="number-pad"
                            placeholder="25"
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            value={customMinutes}
                            onChangeText={setCustomMinutes}
                            maxLength={3}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setShowCustomModal(false)}
                            >
                                <Text style={styles.modalCancelText}>{t.cancel}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirm}
                                onPress={confirmCustom}
                            >
                                <Text style={styles.modalConfirmText}>{t.set}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Do Not Disturb Modal */}
            <Modal visible={showDndModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.dndIconContainer}>
                            <Text style={styles.dndIcon}>🔕</Text>
                        </View>
                        <Text style={styles.modalTitle}>{t.silenceIsGolden}</Text>
                        <Text style={styles.dndText}>
                            {t.dndText} <Text style={{ color: '#fff', fontWeight: 'bold' }}>{t.dndBold}</Text> {t.dndText2}
                        </Text>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setShowDndModal(false)}
                            >
                                <Text style={styles.modalCancelText}>{t.wait}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalConfirm, { backgroundColor: '#00e5ff' }]}
                                onPress={confirmLaunch}
                            >
                                <Text style={styles.modalConfirmText}>{t.launch}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    safeArea: { flex: 1 },
    content: { flex: 1, paddingHorizontal: 24 },
    topBar: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'flex-start', marginTop: 12,
    },
    headerRow: { flexDirection: 'row', alignItems: 'baseline' },
    logo: { fontSize: 36, fontWeight: '100', color: '#ffffff', letterSpacing: 6 },
    logoAccent: { fontSize: 36, fontWeight: '900', color: '#00e5ff', letterSpacing: 2 },
    subtitle: { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 4, letterSpacing: 1 },
    coinBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,215,0,0.1)',
        paddingHorizontal: 12, paddingVertical: 7,
        borderRadius: 18, gap: 6,
        borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)', marginTop: 4,
    },
    coinDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#ffd700' },
    coinText: { color: '#ffd700', fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
    statsRow: { flexDirection: 'row', marginTop: 20, gap: 12 },
    statCard: {
        flex: 1, backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 18, paddingVertical: 16, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    },
    statNumber: { fontSize: 24, fontWeight: '800', color: '#00e5ff', fontVariant: ['tabular-nums'] },
    statLabel: {
        fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 3,
        letterSpacing: 1.5, textTransform: 'uppercase',
    },
    rocketSection: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    rocketLabel: {
        color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: '600',
        letterSpacing: 2, marginTop: 20,
    },
    selectorSection: { marginBottom: 18 },
    sectionLabel: {
        color: 'rgba(255,255,255,0.22)', fontSize: 10, fontWeight: '700',
        letterSpacing: 3, marginBottom: 12, textAlign: 'center',
    },
    timeRow: { flexDirection: 'row', gap: 10 },
    timeChip: {
        flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    },
    timeChipSelected: { backgroundColor: '#00e5ff', borderColor: '#00e5ff' },
    timeChipNumber: { fontSize: 18, fontWeight: '800', color: 'rgba(255,255,255,0.5)' },
    timeChipNumberSel: { color: '#050510' },
    timeChipSub: { fontSize: 8, fontWeight: '700', color: 'rgba(255,255,255,0.2)', letterSpacing: 1.5, marginTop: 2 },
    timeChipSubSel: { color: 'rgba(5,5,16,0.5)' },
    launchContainer: { alignItems: 'center', marginBottom: 10 },
    launchGlow: {
        position: 'absolute', width: width - 48, height: 56, borderRadius: 28,
        backgroundColor: '#00e5ff', top: 0,
        shadowColor: '#00e5ff', shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1, shadowRadius: 30, elevation: 20,
    },
    launchButton: {
        width: width - 48, alignItems: 'center', justifyContent: 'center',
        paddingVertical: 17, backgroundColor: '#00e5ff', borderRadius: 28,
    },
    launchText: { color: '#050510', fontSize: 14, fontWeight: '900', letterSpacing: 3 },
    bottomLinks: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
        paddingVertical: 12, marginBottom: 4, gap: 20,
    },
    bottomLink: { paddingVertical: 4, paddingHorizontal: 8 },
    bottomLinkText: { color: 'rgba(255,255,255,0.25)', fontSize: 11, fontWeight: '600', letterSpacing: 2 },
    linkDivider: { width: 1, height: 14, backgroundColor: 'rgba(255,255,255,0.1)' },
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center', alignItems: 'center',
    },
    modalContent: {
        width: width - 80, backgroundColor: '#111122',
        borderRadius: 24, padding: 30, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    modalTitle: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 2 },
    modalSub: { color: 'rgba(255,255,255,0.35)', fontSize: 12, marginTop: 6, marginBottom: 20 },
    modalInput: {
        width: '100%', backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20,
        color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    modalButtons: {
        flexDirection: 'row', marginTop: 20, gap: 12, width: '100%',
    },
    modalCancel: {
        flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    modalCancelText: { color: 'rgba(255,255,255,0.4)', fontWeight: '600', fontSize: 14, letterSpacing: 1 },
    modalConfirm: {
        flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center',
        backgroundColor: '#00e5ff',
    },
    modalConfirmText: { color: '#050510', fontWeight: '800', fontSize: 14, letterSpacing: 2 },
    dndIconContainer: {
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: 'rgba(255,170,0,0.1)',
        borderWidth: 1, borderColor: 'rgba(255,170,0,0.3)',
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 20,
    },
    dndIcon: { fontSize: 28 },
    dndText: {
        color: 'rgba(255,255,255,0.6)', fontSize: 14,
        textAlign: 'center', marginTop: 12, marginBottom: 16,
        lineHeight: 22, paddingHorizontal: 10,
    },
});
