import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Language } from '../i18n';

export type MissionState = 'Idle' | 'Active' | 'Paused' | 'Failed' | 'Success';

export interface Planet {
  id: string;
  name: string;
  date: number;
  duration: number;
  color: string;
  size: number;
  imageIndex?: number; // 1-20, references planet asset images
}

export interface Rocket {
  id: string;
  name: string;
  price: number;
  bodyColor: string;
  noseColor: string;
  wingColor: string;
  flameColor: string;
  flameInnerColor: string;
  description: string;
}

export const ROCKETS: Rocket[] = [
  {
    id: 'default',
    name: 'Explorer I',
    price: 0,
    bodyColor: '#e8e8f0',
    noseColor: '#00e5ff',
    wingColor: '#c0c0d0',
    flameColor: '#ff6600',
    flameInnerColor: '#ffaa00',
    description: 'Standard exploration vessel',
  },
  {
    id: 'crimson',
    name: 'Crimson Arrow',
    price: 3000,
    bodyColor: '#ff4444',
    noseColor: '#ff8888',
    wingColor: '#cc2222',
    flameColor: '#ff2200',
    flameInnerColor: '#ffcc00',
    description: 'Fast and fierce',
  },
  {
    id: 'phantom',
    name: 'Phantom',
    price: 6000,
    bodyColor: '#2a2a3a',
    noseColor: '#8855ff',
    wingColor: '#1a1a2a',
    flameColor: '#8855ff',
    flameInnerColor: '#cc99ff',
    description: 'Stealth dark matter engine',
  },
  {
    id: 'goldstar',
    name: 'Gold Star',
    price: 10000,
    bodyColor: '#ffd700',
    noseColor: '#ffaa00',
    wingColor: '#cc9900',
    flameColor: '#ff8800',
    flameInnerColor: '#ffffaa',
    description: 'Luxurious golden cruiser',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    price: 18000,
    bodyColor: '#00ffaa',
    noseColor: '#00ff66',
    wingColor: '#00cc88',
    flameColor: '#00ff88',
    flameInnerColor: '#aaffee',
    description: 'Powered by northern lights',
  },
  {
    id: 'nebula',
    name: 'Nebula Drift',
    price: 30000,
    bodyColor: '#ff66cc',
    noseColor: '#ff99dd',
    wingColor: '#cc44aa',
    flameColor: '#ff44bb',
    flameInnerColor: '#ffaaee',
    description: 'Born from cosmic dust',
  },
  {
    id: 'titan',
    name: 'Titan X',
    price: 50000,
    bodyColor: '#ffffff',
    noseColor: '#00e5ff',
    wingColor: '#e0e0e0',
    flameColor: '#00ccff',
    flameInnerColor: '#ffffff',
    description: 'The ultimate vessel',
  },
];

interface GameState {
  missionState: MissionState;
  timeRemaining: number;
  focusDuration: number;
  totalFailed: number;
  galaxyHistory: Planet[];
  totalFocusMinutes: number;
  coins: number;
  ownedRockets: string[];
  activeRocketId: string;
  pauseUsed: boolean;
  failedByExit: boolean;
  language: Language;

  launchMission: (duration: number) => void;
  tick: () => void;
  failMission: (byExit?: boolean) => void;
  successMission: (planet: Planet) => void;
  resetMission: () => void;
  clearHistory: () => void;
  resetAllData: () => void;
  buyRocket: (rocketId: string) => boolean;
  deletePlanet: (planetId: string) => void;
  setActiveRocket: (rocketId: string) => void;
  pauseMission: () => void;
  resumeMission: () => void;
  continueAfterAd: () => void;
  setLanguage: (lang: Language) => void;
}

export const useStore = create<GameState>()(
  persist(
    (set, get) => ({
      missionState: 'Idle',
      timeRemaining: 0,
      focusDuration: 0,
      totalFailed: 0,
      galaxyHistory: [],
      totalFocusMinutes: 0,
      coins: 0,
      ownedRockets: ['default'],
      activeRocketId: 'default',
      pauseUsed: false,
      failedByExit: false,
      language: 'en',

      launchMission: (duration: number) => set({
        missionState: 'Active',
        timeRemaining: duration,
        focusDuration: duration,
        pauseUsed: false,
        failedByExit: false,
      }),

      tick: () => {
        const current = get().timeRemaining;
        if (current > 0 && get().missionState === 'Active') {
          set({ timeRemaining: current - 1 });
        }
      },

      failMission: (byExit = false) => set((state) => ({
        missionState: 'Failed',
        totalFailed: byExit ? state.totalFailed : state.totalFailed + 1,
        failedByExit: byExit,
      })),

      successMission: (planet: Planet) => set((state) => ({
        missionState: 'Success',
        galaxyHistory: [...state.galaxyHistory, planet],
        timeRemaining: 0,
        totalFocusMinutes: state.totalFocusMinutes + Math.floor(planet.duration / 60),
        coins: state.coins + planet.duration, // 1 coin per second
      })),

      resetMission: () => set({
        missionState: 'Idle',
        timeRemaining: 0,
        focusDuration: 0,
        pauseUsed: false,
        failedByExit: false,
      }),

      pauseMission: () => set({ missionState: 'Paused', pauseUsed: true }),

      resumeMission: () => set({ missionState: 'Active' }),

      continueAfterAd: () => set({ missionState: 'Active', failedByExit: false }),

      setLanguage: (lang: Language) => set({ language: lang }),

      clearHistory: () => set({
        galaxyHistory: [],
        totalFailed: 0,
        totalFocusMinutes: 0,
      }),

      resetAllData: () => set({
        missionState: 'Idle',
        timeRemaining: 0,
        focusDuration: 0,
        totalFailed: 0,
        galaxyHistory: [],
        totalFocusMinutes: 0,
        coins: 0,
        ownedRockets: ['default'],
        activeRocketId: 'default',
        pauseUsed: false,
        failedByExit: false,
      }),

      buyRocket: (rocketId: string) => {
        const state = get();
        const rocket = ROCKETS.find(r => r.id === rocketId);
        if (!rocket) return false;
        if (state.ownedRockets.includes(rocketId)) return false;
        if (state.coins < rocket.price) return false;

        set({
          coins: state.coins - rocket.price,
          ownedRockets: [...state.ownedRockets, rocketId],
        });
        return true;
      },

      setActiveRocket: (rocketId: string) => {
        if (get().ownedRockets.includes(rocketId)) {
          set({ activeRocketId: rocketId });
        }
      },

      deletePlanet: (planetId: string) => set((state) => ({
        galaxyHistory: state.galaxyHistory.filter(p => p.id !== planetId),
      })),
    }),
    {
      name: 'spacefocus-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
