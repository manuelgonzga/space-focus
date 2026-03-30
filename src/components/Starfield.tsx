import React, { useMemo } from 'react';
import { View, StyleSheet, Animated, Dimensions, Easing } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface StarfieldProps {
    speed?: 'slow' | 'medium' | 'fast';
    density?: number;
    moving?: boolean;
}

export default function Starfield({ speed = 'slow', density = 60, moving = false }: StarfieldProps) {
    const stars = useMemo(() => {
        const arr = [];
        for (let i = 0; i < density; i++) {
            arr.push({
                x: Math.random() * SCREEN_WIDTH,
                y: Math.random() * SCREEN_HEIGHT,
                size: Math.random() * 2.5 + 0.5,
                baseOpacity: Math.random() * 0.6 + 0.3,
                twinkleDelay: Math.random() * 2000,
            });
        }
        return arr;
    }, [density]);

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {stars.map((star, i) => (
                <Star key={i} star={star} moving={moving} speed={speed} />
            ))}
        </View>
    );
}

function Star({ star, moving, speed }: { star: any; moving: boolean; speed: string }) {
    const opacity = useMemo(() => new Animated.Value(star.baseOpacity), []);
    const posY = useMemo(() => new Animated.Value(star.y), []);
    const speedFactor = useMemo(() => {
        const sizeFactor = 1 + (3 - star.size) * 0.6; // Parallax effect
        const randomFactor = 0.85 + Math.random() * 0.3; // Anti-sync randomness
        return sizeFactor * randomFactor;
    }, [star.size]);

    React.useEffect(() => {
        // Twinkle
        const twinkle = Animated.loop(
            Animated.sequence([
                Animated.delay(star.twinkleDelay),
                Animated.timing(opacity, { toValue: 0.15, duration: 1000, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: star.baseOpacity, duration: 1000, useNativeDriver: true }),
            ])
        );
        twinkle.start();
        return () => twinkle.stop();
    }, []);

    React.useEffect(() => {
        if (moving) {
            const speedMod = speed === 'fast' ? 4000 : speed === 'medium' ? 8000 : 12000;
            const baseDur = speedMod * speedFactor;
            
            // Get current position
            let currentY = star.y;
            posY.stopAnimation((value) => {
                currentY = value;
            });
            
            const remainingRatio = Math.max(0, (SCREEN_HEIGHT - currentY) / SCREEN_HEIGHT);
            const firstDur = baseDur * remainingRatio;

            // First pass: from current position to bottom
            const firstPass = Animated.timing(posY, {
                toValue: SCREEN_HEIGHT + 10,
                duration: Math.max(100, firstDur), // Ensure at least 100ms
                easing: Easing.linear,
                useNativeDriver: true,
            });

            // Full passes: from top to bottom
            const fullPass = Animated.timing(posY, {
                toValue: SCREEN_HEIGHT + 10,
                duration: baseDur,
                easing: Easing.linear,
                useNativeDriver: true,
            });

            let isActive = true;
            firstPass.start(({ finished }) => {
                if (!finished || !isActive) return;
                // After first pass, loop from top
                const loop = () => {
                    if (!isActive) return;
                    posY.setValue(-10 - Math.random() * 80);
                    fullPass.start(({ finished }) => {
                        if (finished && isActive) loop();
                    });
                };
                loop();
            });

            return () => {
                isActive = false;
                posY.stopAnimation();
            };
        } else {
            // Stop animation but keep current position
            posY.stopAnimation();
        }
    }, [moving, speed]);

    const style = moving
        ? {
            position: 'absolute' as const,
            left: star.x,
            width: star.size,
            height: star.size * 2.5,
            borderRadius: star.size / 2,
            backgroundColor: '#fff',
            opacity,
            transform: [{ translateY: posY }],
        }
        : {
            position: 'absolute' as const,
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: star.size / 2,
            backgroundColor: '#fff',
            opacity,
        };

    return <Animated.View style={style} />;
}
