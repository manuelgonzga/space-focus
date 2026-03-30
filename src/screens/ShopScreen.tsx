import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated, Dimensions, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStore, ROCKETS, Rocket } from '../store/useStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import Starfield from '../components/Starfield';
import RocketPreview from '../components/RocketPreview';
import { useT } from '../i18n/LanguageContext';
import { rocketDescriptions } from '../i18n';

const { width } = Dimensions.get('window');

export default function ShopScreen() {
    const navigation = useNavigation();
    const { coins, ownedRockets, activeRocketId, buyRocket, setActiveRocket } = useStore();
    const t = useT();

    const fadeIn = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }, []);

    const handleBuy = (rocket: Rocket) => {
        if (coins < rocket.price) {
            Alert.alert(t.notEnoughCoins, t.needMoreCoins(rocket.price - coins));
            return;
        }
        Alert.alert(
            t.buyRocketTitle(rocket.name),
            t.buyRocketMsg(rocket.price),
            [
                { text: t.cancel, style: 'cancel' },
                {
                    text: t.buy,
                    onPress: () => {
                        const success = buyRocket(rocket.id);
                        if (success) {
                            setActiveRocket(rocket.id);
                        }
                    }
                },
            ]
        );
    };

    const renderRocket = ({ item, index }: { item: Rocket; index: number }) => {
        const owned = ownedRockets.includes(item.id);
        const active = activeRocketId === item.id;
        const canAfford = coins >= item.price;

        return (
            <RocketCard
                rocket={item}
                owned={owned}
                active={active}
                canAfford={canAfford}
                onBuy={() => handleBuy(item)}
                onSelect={() => setActiveRocket(item.id)}
                index={index}
                t={t}
            />
        );
    };

    return (
        <View style={styles.container}>
            <Starfield speed="slow" density={40} />

            <SafeAreaView style={styles.safeArea}>
                <Animated.View style={[styles.content, { opacity: fadeIn }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <Text style={styles.backIcon}>←</Text>
                        </TouchableOpacity>
                        <View style={styles.headerCenter}>
                            <Text style={styles.title}>HANGAR</Text>
                        </View>
                        <View style={styles.coinBadge}>
                            <View style={styles.coinDot} />
                            <Text style={styles.coinText}>{coins}</Text>
                        </View>
                    </View>

                    <Text style={styles.subtitle}>{t.chooseVessel}</Text>

                    {/* Rocket List */}
                    <FlatList
                        data={ROCKETS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderRocket}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />
                </Animated.View>
            </SafeAreaView>
        </View>
    );
}

function RocketCard({ rocket, owned, active, canAfford, onBuy, onSelect, index, t }: {
    rocket: Rocket; owned: boolean; active: boolean; canAfford: boolean;
    onBuy: () => void; onSelect: () => void; index: number; t: ReturnType<typeof useT>;
}) {
    const cardOpacity = useRef(new Animated.Value(0)).current;
    const cardTranslate = useRef(new Animated.Value(20)).current;
    const language = useStore((s) => s.language);
    const desc = (rocketDescriptions[language] ?? rocketDescriptions['en'])[rocket.id] ?? rocket.description;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(cardOpacity, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true }),
            Animated.timing(cardTranslate, { toValue: 0, duration: 400, delay: index * 60, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <Animated.View style={[
            styles.rocketCard,
            active && styles.rocketCardActive,
            { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
        ]}>
            {/* Mini Rocket Visual */}
            <View style={{ marginRight: 16 }}>
                <RocketPreview rocket={rocket} size="mini" />
            </View>

            {/* Info */}
            <View style={styles.rocketInfo}>
                <View style={styles.rocketNameRow}>
                    <Text style={styles.rocketName}>{rocket.name}</Text>
                    {active && (
                        <View style={styles.activeBadge}>
                            <Text style={styles.activeBadgeText}>{t.active}</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.rocketDesc}>{desc}</Text>

                {!owned && (
                    <View style={styles.priceRow}>
                        <View style={styles.priceCoinDot} />
                        <Text style={[styles.priceText, !canAfford && { color: 'rgba(255,255,255,0.2)' }]}>
                            {rocket.price}
                        </Text>
                    </View>
                )}
            </View>

            {/* Action */}
            <View style={styles.actionContainer}>
                {!owned ? (
                    <TouchableOpacity
                        style={[styles.buyButton, !canAfford && styles.buyButtonDisabled]}
                        onPress={onBuy}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.buyButtonText, !canAfford && styles.buyButtonTextDisabled]}>
                            {t.buy}
                        </Text>
                    </TouchableOpacity>
                ) : !active ? (
                    <TouchableOpacity style={styles.selectButton} onPress={onSelect} activeOpacity={0.7}>
                        <Text style={styles.selectButtonText}>{t.use}</Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    safeArea: { flex: 1 },
    content: { flex: 1 },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 20, paddingVertical: 14,
    },
    backButton: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.06)',
        justifyContent: 'center', alignItems: 'center',
    },
    backIcon: { color: '#fff', fontSize: 18 },
    headerCenter: { flex: 1, alignItems: 'center' },
    title: {
        fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: 4,
    },
    coinBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,215,0,0.1)',
        paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 20, gap: 6,
        borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)',
    },
    coinDot: {
        width: 10, height: 10, borderRadius: 5,
        backgroundColor: '#ffd700',
    },
    coinText: {
        color: '#ffd700', fontSize: 15, fontWeight: '800',
        fontVariant: ['tabular-nums'],
    },
    subtitle: {
        color: 'rgba(255,255,255,0.3)', fontSize: 12,
        textAlign: 'center', marginBottom: 16, letterSpacing: 2,
    },
    list: { paddingHorizontal: 20, paddingBottom: 30 },
    rocketCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 20, padding: 16, marginBottom: 10,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    },
    rocketCardActive: {
        borderColor: 'rgba(0,229,255,0.3)',
        backgroundColor: 'rgba(0,229,255,0.04)',
    },
    rocketInfo: { flex: 1 },
    rocketNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    rocketName: { color: '#fff', fontSize: 16, fontWeight: '700' },
    rocketDesc: {
        color: 'rgba(255,255,255,0.3)', fontSize: 12, marginTop: 4,
    },
    activeBadge: {
        backgroundColor: 'rgba(0,229,255,0.15)',
        paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
    },
    activeBadgeText: {
        color: '#00e5ff', fontSize: 9, fontWeight: '800', letterSpacing: 1,
    },
    priceRow: {
        flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6,
    },
    priceCoinDot: {
        width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffd700',
    },
    priceText: {
        color: '#ffd700', fontSize: 13, fontWeight: '700',
    },
    actionContainer: { marginLeft: 10 },
    buyButton: {
        backgroundColor: '#ffd700', paddingHorizontal: 18,
        paddingVertical: 10, borderRadius: 14,
    },
    buyButtonDisabled: {
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    buyButtonText: {
        color: '#050510', fontWeight: '800', fontSize: 12, letterSpacing: 1,
    },
    buyButtonTextDisabled: {
        color: 'rgba(255,255,255,0.2)',
    },
    selectButton: {
        borderWidth: 1.5, borderColor: '#00e5ff',
        paddingHorizontal: 18, paddingVertical: 9, borderRadius: 14,
    },
    selectButtonText: {
        color: '#00e5ff', fontWeight: '800', fontSize: 12, letterSpacing: 1,
    },
});
