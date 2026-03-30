import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

import { REAL_PLANET_NAMES } from '../constants/planets';

const PLANET_COLORS = [
    'hsl(200, 80%, 60%)',
    'hsl(280, 70%, 55%)',
    'hsl(340, 75%, 55%)',
    'hsl(160, 70%, 50%)',
    'hsl(30, 85%, 55%)',
    'hsl(45, 90%, 60%)',
    'hsl(190, 85%, 50%)',
    'hsl(320, 60%, 50%)',
    'hsl(220, 75%, 60%)',
    'hsl(140, 65%, 45%)',
    'hsl(10, 80%, 55%)',
    'hsl(260, 65%, 60%)',
];

export const useTimer = () => {
    const missionState = useStore((s) => s.missionState);
    const timeRemaining = useStore((s) => s.timeRemaining);
    const focusDuration = useStore((s) => s.focusDuration);
    const galaxyHistory = useStore((s) => s.galaxyHistory);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const totalPlanets = Object.keys(REAL_PLANET_NAMES).length;
    const allPlanetIndexes = Array.from({ length: totalPlanets }, (_, i) => i + 1);

    // Timer tick — uses getState() to avoid re-render dependency issues
    useEffect(() => {
        if (missionState === 'Active') {
            intervalRef.current = setInterval(() => {
                useStore.getState().tick();
            }, 1000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [missionState]);

    // Check for success
    useEffect(() => {
        if (missionState === 'Active' && timeRemaining <= 0) {
            const discoveredIndexes = new Set(
                galaxyHistory
                    .map((planet) => planet.imageIndex)
                    .filter((index): index is number => (
                        typeof index === 'number' && index >= 1 && index <= totalPlanets
                    ))
            );

            // Avoid repeats until the user has discovered every planet at least once.
            const candidateIndexes = discoveredIndexes.size < totalPlanets
                ? allPlanetIndexes.filter((index) => !discoveredIndexes.has(index))
                : allPlanetIndexes;

            const imageIndex = candidateIndexes[Math.floor(Math.random() * candidateIndexes.length)];
            const name = REAL_PLANET_NAMES[imageIndex] || "Planeta Desconocido";

            const color = PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)];

            const mins = focusDuration / 60;
            const size = mins >= 45 ? 3 : mins >= 15 ? 2 : 1;

            useStore.getState().successMission({
                id: Date.now().toString(),
                name,
                date: Date.now(),
                duration: focusDuration,
                color,
                size,
                imageIndex: imageIndex,
            });
        }
    }, [timeRemaining, missionState, focusDuration, galaxyHistory, allPlanetIndexes, totalPlanets]);
};
