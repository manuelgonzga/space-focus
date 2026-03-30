import React from 'react';
import { View, StyleSheet, Animated, StyleProp, ViewStyle } from 'react-native';
import { Rocket } from '../store/useStore';

/** Scale presets for different screens */
export type RocketSize = 'mini' | 'medium' | 'large';

const SCALES: Record<RocketSize, number> = { mini: 1, medium: 2.2, large: 1.7 };

interface Props {
  rocket: Rocket;
  size?: RocketSize;
  /** Hide flame (e.g. for static display) */
  showFlame?: boolean;
  /** Animated style applied only to the flame block */
  flameStyle?: StyleProp<ViewStyle>;
}

/**
 * Renders a unique rocket silhouette per rocket.id.
 * Wrapped in a scaled container so the same design works at any size.
 */
export default function RocketPreview({ rocket, size = 'mini', showFlame = true, flameStyle }: Props) {
  const s = SCALES[size];

  return (
    <View style={[styles.wrapper, size === 'mini' && styles.wrapperMini, size === 'medium' && styles.wrapperMedium, size === 'large' && styles.wrapperLarge]}>
      <View style={{ transform: [{ scale: s }] }}>
        {renderRocket(rocket, showFlame, flameStyle)}
      </View>
    </View>
  );
}

function renderRocket(r: Rocket, showFlame: boolean, flameStyle?: StyleProp<ViewStyle>) {
  switch (r.id) {
    case 'default':
      return <ExplorerRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'crimson':
      return <CrimsonRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'phantom':
      return <PhantomRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'goldstar':
      return <GoldStarRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'aurora':
      return <AuroraRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'nebula':
      return <NebulaRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    case 'titan':
      return <TitanRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
    default:
      return <ExplorerRocket r={r} showFlame={showFlame} flameStyle={flameStyle} />;
  }
}

/* ========================================================
   EXPLORER I  —  Classic exploration vessel
   Clean rounded body, symmetric swept-back wings, single porthole
   ======================================================== */
function ExplorerRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Antenna */}
      <View style={[s.antenna, { backgroundColor: r.noseColor }]} />
      {/* Wings */}
      <View style={[s.wingClassicL, { backgroundColor: r.wingColor }]} />
      <View style={[s.wingClassicR, { backgroundColor: r.wingColor }]} />
      {/* Body */}
      <View style={[s.bodyClassic, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseClassic, { backgroundColor: r.noseColor }]} />
        <View style={s.porthole}>
          <View style={[s.portholeInner, { backgroundColor: r.noseColor }]} />
        </View>
        {/* Body stripe */}
        <View style={[s.bodyStripe, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Engine base */}
      <View style={[s.engineBase, { backgroundColor: r.wingColor }]} />
      {/* Flame */}
      {showFlame && (
        <Animated.View style={[s.flameWrap, flameStyle]}>
          <View style={[s.flameOuter, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameInner, { backgroundColor: r.flameInnerColor }]} />
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   CRIMSON ARROW  —  Aggressive interceptor
   Needle-nose, large delta wings, dual exhaust, red stripes
   ======================================================== */
function CrimsonRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Needle nose tip */}
      <View style={[s.needleTip, { borderBottomColor: r.noseColor }]} />
      {/* Delta wings */}
      <View style={[s.deltaWingL, { borderBottomColor: r.wingColor }]} />
      <View style={[s.deltaWingR, { borderBottomColor: r.wingColor }]} />
      {/* Wing cannons */}
      <View style={[s.cannonL, { backgroundColor: r.wingColor }]} />
      <View style={[s.cannonR, { backgroundColor: r.wingColor }]} />
      {/* Body */}
      <View style={[s.bodyCrimson, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseCrimson, { backgroundColor: r.noseColor }]} />
        {/* Racing stripes */}
        <View style={[s.stripeL, { backgroundColor: r.noseColor }]} />
        <View style={[s.stripeR, { backgroundColor: r.noseColor }]} />
        <View style={s.porthole}>
          <View style={[s.portholeInner, { backgroundColor: '#FFE0E0' }]} />
        </View>
      </View>
      {/* Dual engines */}
      {showFlame && (
        <Animated.View style={[s.dualFlameRow, flameStyle]}>
          <View style={s.dualFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={{ width: 4 }} />
          <View style={s.dualFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   PHANTOM  —  Stealth dark matter ship
   Flat angular body, radar-absorbing panels, single violet glow
   ======================================================== */
function PhantomRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Stealth swept wings */}
      <View style={[s.stealthWingL, { backgroundColor: r.wingColor }]} />
      <View style={[s.stealthWingR, { backgroundColor: r.wingColor }]} />
      {/* Edge glow strips */}
      <View style={[s.edgeGlowL, { backgroundColor: r.noseColor }]} />
      <View style={[s.edgeGlowR, { backgroundColor: r.noseColor }]} />
      {/* Body */}
      <View style={[s.bodyPhantom, { backgroundColor: r.bodyColor }]}>
        <View style={[s.nosePhantom, { backgroundColor: r.noseColor }]} />
        {/* Sensor slit instead of porthole */}
        <View style={[s.sensorSlit, { backgroundColor: r.noseColor }]} />
        {/* Panel lines */}
        <View style={[s.panelLine1, { backgroundColor: r.noseColor }]} />
        <View style={[s.panelLine2, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Single exhaust */}
      {showFlame && (
        <Animated.View style={[s.flameWrap, flameStyle]}>
          <View style={[s.flameOuter, { backgroundColor: r.flameColor, opacity: 0.5 }]} />
          <View style={[s.flameInner, { backgroundColor: r.flameInnerColor, opacity: 0.7 }]} />
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   GOLD STAR  —  Luxury cruiser
   Wide body with side pods, crown emblem, gold accenting throughout
   ======================================================== */
function GoldStarRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Crown emblem */}
      <View style={[s.crownBase, { backgroundColor: r.noseColor }]} />
      <View style={[s.crownGem, { backgroundColor: '#fff' }]} />
      {/* Side pods */}
      <View style={[s.podL, { backgroundColor: r.wingColor }]}>
        <View style={[s.podNoseL, { backgroundColor: r.noseColor }]} />
      </View>
      <View style={[s.podR, { backgroundColor: r.wingColor }]}>
        <View style={[s.podNoseR, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Pod connectors */}
      <View style={[s.podConnL, { backgroundColor: r.wingColor }]} />
      <View style={[s.podConnR, { backgroundColor: r.wingColor }]} />
      {/* Body */}
      <View style={[s.bodyGold, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseGold, { backgroundColor: r.noseColor }]} />
        <View style={s.porthole}>
          <View style={[s.portholeInner, { backgroundColor: '#fff' }]} />
        </View>
        {/* Gold belt */}
        <View style={[s.goldBelt, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Wide engine */}
      <View style={[s.engineWide, { backgroundColor: r.wingColor }]} />
      {showFlame && (
        <Animated.View style={[s.flameWrap, flameStyle]}>
          <View style={[s.flameWideOut, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameWideIn, { backgroundColor: r.flameInnerColor }]} />
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   AURORA  —  Elegant racer powered by northern lights
   Ultra-slim body, forward-swept canard wings, halo energy ring
   ======================================================== */
function AuroraRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Energy halo ring */}
      <View style={[s.haloRing, { borderColor: r.noseColor }]} />
      <View style={[s.haloRing2, { borderColor: r.flameColor }]} />
      {/* Top canard wings */}
      <View style={[s.canardL, { backgroundColor: r.wingColor }]} />
      <View style={[s.canardR, { backgroundColor: r.wingColor }]} />
      {/* Bottom stabilizers */}
      <View style={[s.stabL, { backgroundColor: r.wingColor }]} />
      <View style={[s.stabR, { backgroundColor: r.wingColor }]} />
      {/* Body */}
      <View style={[s.bodyAurora, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseAurora, { backgroundColor: r.noseColor }]} />
        <View style={s.porthole}>
          <View style={[s.portholeInner, { backgroundColor: r.noseColor }]} />
        </View>
        {/* Light strip running down body */}
        <View style={[s.lightStrip, { backgroundColor: r.noseColor }]} />
      </View>
      {showFlame && (
        <Animated.View style={[s.flameWrap, flameStyle]}>
          <View style={[s.flameSlim, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameSlimCore, { backgroundColor: r.flameInnerColor }]} />
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   NEBULA DRIFT  —  Cosmic organic ship from nebula dust
   Round/organic body, asymmetric wing-fins, particle trail
   ======================================================== */
function NebulaRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Organic asymmetric fins */}
      <View style={[s.organicFinL, { backgroundColor: r.wingColor }]} />
      <View style={[s.organicFinR, { backgroundColor: r.wingColor }]} />
      {/* Small tentacle-like antenna */}
      <View style={[s.tentacleL, { backgroundColor: r.noseColor }]} />
      <View style={[s.tentacleR, { backgroundColor: r.noseColor }]} />
      {/* Body */}
      <View style={[s.bodyNebula, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseNebula, { backgroundColor: r.noseColor }]} />
        {/* Eye-like porthole */}
        <View style={s.eyePort}>
          <View style={[s.eyePupil, { backgroundColor: r.noseColor }]} />
        </View>
        {/* Organic ridges */}
        <View style={[s.ridge1, { backgroundColor: r.noseColor }]} />
        <View style={[s.ridge2, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Particle trail */}
      {showFlame && (
        <Animated.View style={[s.particleTrail, flameStyle]}>
          <View style={[s.particle1, { backgroundColor: r.flameInnerColor }]} />
          <View style={[s.particle2, { backgroundColor: r.flameColor }]} />
          <View style={[s.particle3, { backgroundColor: r.flameInnerColor }]} />
          <View style={[s.particle4, { backgroundColor: r.flameColor }]} />
        </Animated.View>
      )}
    </View>
  );
}

/* ========================================================
   TITAN X  —  Heavy capital ship, the ultimate vessel
   Massive armored body, shoulder thrusters, triple engines, command bridge
   ======================================================== */
function TitanRocket({ r, showFlame, flameStyle }: { r: Rocket; showFlame: boolean; flameStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={s.root}>
      {/* Command bridge top */}
      <View style={[s.bridgeTop, { backgroundColor: r.noseColor }]} />
      {/* Shoulder armour */}
      <View style={[s.shoulderL, { backgroundColor: r.wingColor }]}>
        <View style={[s.shoulderVent, { backgroundColor: r.noseColor }]} />
      </View>
      <View style={[s.shoulderR, { backgroundColor: r.wingColor }]}>
        <View style={[s.shoulderVent, { backgroundColor: r.noseColor }]} />
      </View>
      {/* Side thrusters */}
      <View style={[s.sideThrusterL, { backgroundColor: r.wingColor }]} />
      <View style={[s.sideThrusterR, { backgroundColor: r.wingColor }]} />
      {/* Body */}
      <View style={[s.bodyTitan, { backgroundColor: r.bodyColor }]}>
        <View style={[s.noseTitan, { backgroundColor: r.noseColor }]} />
        {/* Double porthole */}
        <View style={s.dblPortRow}>
          <View style={s.portholeSm}>
            <View style={[s.portholeSmInner, { backgroundColor: r.noseColor }]} />
          </View>
          <View style={s.portholeSm}>
            <View style={[s.portholeSmInner, { backgroundColor: r.noseColor }]} />
          </View>
        </View>
        {/* Armor plate lines */}
        <View style={[s.armorLine1, { backgroundColor: r.wingColor }]} />
        <View style={[s.armorLine2, { backgroundColor: r.wingColor }]} />
      </View>
      {/* Triple engine array */}
      <View style={[s.engineBlock, { backgroundColor: r.wingColor }]} />
      {showFlame && (
        <Animated.View style={[s.tripleFlameRow, flameStyle]}>
          <View style={s.triFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={s.triFlameUnit}>
            <View style={[s.flameMd, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameMdCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={s.triFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

/* ================ STYLES ================ */
const s = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center' },
  root: { alignItems: 'center', justifyContent: 'center', width: 50, height: 70 },

  /* ---- EXPLORER I ---- */
  antenna: { width: 2, height: 6, borderRadius: 1, marginBottom: -1, zIndex: 3 },
  bodyClassic: {
    width: 22, height: 38, borderTopLeftRadius: 11, borderTopRightRadius: 11,
    borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
    alignItems: 'center', overflow: 'hidden', zIndex: 2,
  },
  noseClassic: { width: 22, height: 12, borderTopLeftRadius: 11, borderTopRightRadius: 11 },
  wingClassicL: {
    position: 'absolute', left: 3, bottom: 15,
    width: 9, height: 18, borderTopLeftRadius: 7, borderBottomLeftRadius: 3,
    transform: [{ skewY: '-10deg' }], zIndex: 1,
  },
  wingClassicR: {
    position: 'absolute', right: 3, bottom: 15,
    width: 9, height: 18, borderTopRightRadius: 7, borderBottomRightRadius: 3,
    transform: [{ skewY: '10deg' }], zIndex: 1,
  },
  bodyStripe: {
    width: 22, height: 2, opacity: 0.3, marginTop: 3,
  },
  engineBase: {
    width: 14, height: 4, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    marginTop: -1, zIndex: 2,
  },

  /* ---- CRIMSON ARROW ---- */
  needleTip: {
    width: 0, height: 0,
    borderLeftWidth: 5, borderRightWidth: 5, borderBottomWidth: 10,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    marginBottom: -2, zIndex: 3,
  },
  bodyCrimson: {
    width: 20, height: 38, borderTopLeftRadius: 7, borderTopRightRadius: 7,
    borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
    alignItems: 'center', overflow: 'hidden', zIndex: 2,
  },
  noseCrimson: { width: 20, height: 10, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  deltaWingL: {
    position: 'absolute', left: 0, bottom: 14,
    width: 0, height: 0,
    borderLeftWidth: 0, borderRightWidth: 14, borderBottomWidth: 22,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    zIndex: 1,
  },
  deltaWingR: {
    position: 'absolute', right: 0, bottom: 14,
    width: 0, height: 0,
    borderLeftWidth: 14, borderRightWidth: 0, borderBottomWidth: 22,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    zIndex: 1,
  },
  cannonL: {
    position: 'absolute', left: 0, bottom: 8,
    width: 3, height: 10, borderRadius: 1.5,
  },
  cannonR: {
    position: 'absolute', right: 0, bottom: 8,
    width: 3, height: 10, borderRadius: 1.5,
  },
  stripeL: {
    position: 'absolute', left: 3, top: 12, width: 2, height: 20, opacity: 0.35, borderRadius: 1,
  },
  stripeR: {
    position: 'absolute', right: 3, top: 12, width: 2, height: 20, opacity: 0.35, borderRadius: 1,
  },

  /* ---- PHANTOM ---- */
  bodyPhantom: {
    width: 26, height: 34, borderTopLeftRadius: 6, borderTopRightRadius: 6,
    borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
    alignItems: 'center', overflow: 'hidden', zIndex: 3,
  },
  nosePhantom: { width: 26, height: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  stealthWingL: {
    position: 'absolute', left: -1, bottom: 19,
    width: 16, height: 10, borderTopLeftRadius: 3,
    transform: [{ skewY: '-22deg' }], zIndex: 2,
  },
  stealthWingR: {
    position: 'absolute', right: -1, bottom: 19,
    width: 16, height: 10, borderTopRightRadius: 3,
    transform: [{ skewY: '22deg' }], zIndex: 2,
  },
  edgeGlowL: {
    position: 'absolute', left: 1, bottom: 22,
    width: 12, height: 1.5, opacity: 0.45,
    transform: [{ rotate: '-22deg' }], zIndex: 4,
  },
  edgeGlowR: {
    position: 'absolute', right: 1, bottom: 22,
    width: 12, height: 1.5, opacity: 0.45,
    transform: [{ rotate: '22deg' }], zIndex: 4,
  },
  sensorSlit: {
    width: 14, height: 2.5, borderRadius: 1.5, marginTop: 6, opacity: 0.8,
  },
  panelLine1: {
    width: 20, height: 1, marginTop: 5, opacity: 0.15,
  },
  panelLine2: {
    width: 16, height: 1, marginTop: 3, opacity: 0.1,
  },

  /* ---- GOLD STAR ---- */
  crownBase: {
    width: 10, height: 4, borderTopLeftRadius: 3, borderTopRightRadius: 3,
    marginBottom: -1, zIndex: 3,
  },
  crownGem: {
    width: 3, height: 3, borderRadius: 1.5, marginTop: -5, zIndex: 4,
  },
  bodyGold: {
    width: 24, height: 38, borderTopLeftRadius: 12, borderTopRightRadius: 12,
    borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
    alignItems: 'center', overflow: 'hidden', zIndex: 2,
  },
  noseGold: { width: 24, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  podL: {
    position: 'absolute', left: 0, bottom: 15,
    width: 8, height: 22, borderRadius: 4, zIndex: 1, alignItems: 'center',
  },
  podR: {
    position: 'absolute', right: 0, bottom: 15,
    width: 8, height: 22, borderRadius: 4, zIndex: 1, alignItems: 'center',
  },
  podNoseL: { width: 8, height: 6, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  podNoseR: { width: 8, height: 6, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  podConnL: {
    position: 'absolute', left: 8, bottom: 24,
    width: 5, height: 3, zIndex: 2,
  },
  podConnR: {
    position: 'absolute', right: 8, bottom: 24,
    width: 5, height: 3, zIndex: 2,
  },
  goldBelt: {
    width: 24, height: 2.5, marginTop: 4, opacity: 0.5,
  },
  engineWide: {
    width: 18, height: 4, borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
    marginTop: -1, zIndex: 2,
  },
  flameWideOut: {
    width: 14, height: 14, borderBottomLeftRadius: 7, borderBottomRightRadius: 7, opacity: 0.65,
  },
  flameWideIn: {
    width: 8, height: 10, borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
    marginTop: -12, opacity: 0.85,
  },

  /* ---- AURORA ---- */
  haloRing: {
    position: 'absolute', top: 18,
    width: 36, height: 14, borderRadius: 7, borderWidth: 1.5, opacity: 0.4, zIndex: 0,
  },
  haloRing2: {
    position: 'absolute', top: 22,
    width: 30, height: 10, borderRadius: 5, borderWidth: 1, opacity: 0.2, zIndex: 0,
  },
  bodyAurora: {
    width: 18, height: 42, borderTopLeftRadius: 9, borderTopRightRadius: 9,
    borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
    alignItems: 'center', overflow: 'hidden', zIndex: 2,
  },
  noseAurora: { width: 18, height: 13, borderTopLeftRadius: 9, borderTopRightRadius: 9 },
  canardL: {
    position: 'absolute', left: 3, bottom: 36,
    width: 10, height: 6, borderTopLeftRadius: 5, borderBottomLeftRadius: 2,
    transform: [{ rotate: '-15deg' }], zIndex: 1,
  },
  canardR: {
    position: 'absolute', right: 3, bottom: 36,
    width: 10, height: 6, borderTopRightRadius: 5, borderBottomRightRadius: 2,
    transform: [{ rotate: '15deg' }], zIndex: 1,
  },
  stabL: {
    position: 'absolute', left: 5, bottom: 13,
    width: 8, height: 12, borderTopLeftRadius: 6,
    transform: [{ skewY: '-12deg' }], zIndex: 1,
  },
  stabR: {
    position: 'absolute', right: 5, bottom: 13,
    width: 8, height: 12, borderTopRightRadius: 6,
    transform: [{ skewY: '12deg' }], zIndex: 1,
  },
  lightStrip: {
    width: 2, height: 14, borderRadius: 1, marginTop: 2, opacity: 0.4,
  },
  flameSlim: {
    width: 8, height: 16, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, opacity: 0.6,
  },
  flameSlimCore: {
    width: 4, height: 11, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    marginTop: -13, opacity: 0.85,
  },

  /* ---- NEBULA DRIFT ---- */
  bodyNebula: {
    width: 24, height: 34, borderTopLeftRadius: 12, borderTopRightRadius: 12,
    borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    alignItems: 'center', overflow: 'hidden', zIndex: 2,
  },
  noseNebula: {
    width: 24, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12,
  },
  organicFinL: {
    position: 'absolute', left: 1, bottom: 14,
    width: 12, height: 20, borderTopLeftRadius: 10, borderBottomLeftRadius: 6,
    borderBottomRightRadius: 3,
    transform: [{ skewY: '-12deg' }], zIndex: 1,
  },
  organicFinR: {
    position: 'absolute', right: 3, bottom: 18,
    width: 9, height: 14, borderTopRightRadius: 8, borderBottomRightRadius: 4,
    transform: [{ skewY: '8deg' }], zIndex: 1,
  },
  tentacleL: {
    position: 'absolute', left: 12, top: 10,
    width: 2, height: 8, borderRadius: 1, opacity: 0.6,
    transform: [{ rotate: '-25deg' }], zIndex: 3,
  },
  tentacleR: {
    position: 'absolute', right: 12, top: 12,
    width: 2, height: 6, borderRadius: 1, opacity: 0.5,
    transform: [{ rotate: '20deg' }], zIndex: 3,
  },
  eyePort: {
    width: 9, height: 9, borderRadius: 5, backgroundColor: '#1a1a3a',
    marginTop: 4, justifyContent: 'center', alignItems: 'center',
  },
  eyePupil: { width: 5, height: 5, borderRadius: 3, opacity: 0.8 },
  ridge1: { width: 18, height: 1.5, marginTop: 3, borderRadius: 1, opacity: 0.2 },
  ridge2: { width: 14, height: 1, marginTop: 2, borderRadius: 1, opacity: 0.15 },
  particleTrail: { alignItems: 'center', marginTop: -2 },
  particle1: { width: 6, height: 6, borderRadius: 3, opacity: 0.8, marginBottom: 2 },
  particle2: { width: 5, height: 5, borderRadius: 2.5, opacity: 0.55, marginBottom: 2 },
  particle3: { width: 4, height: 4, borderRadius: 2, opacity: 0.35, marginBottom: 2 },
  particle4: { width: 3, height: 3, borderRadius: 1.5, opacity: 0.2 },

  /* ---- TITAN X ---- */
  bridgeTop: {
    width: 10, height: 5, borderTopLeftRadius: 5, borderTopRightRadius: 5,
    marginBottom: -1, zIndex: 4,
  },
  bodyTitan: {
    width: 28, height: 38, borderTopLeftRadius: 8, borderTopRightRadius: 8,
    borderBottomLeftRadius: 5, borderBottomRightRadius: 5,
    alignItems: 'center', overflow: 'hidden', zIndex: 3,
  },
  noseTitan: { width: 28, height: 11, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  shoulderL: {
    position: 'absolute', left: -1, bottom: 24,
    width: 12, height: 16, borderTopLeftRadius: 4, borderBottomLeftRadius: 4,
    zIndex: 2, justifyContent: 'center', alignItems: 'center',
  },
  shoulderR: {
    position: 'absolute', right: -1, bottom: 24,
    width: 12, height: 16, borderTopRightRadius: 4, borderBottomRightRadius: 4,
    zIndex: 2, justifyContent: 'center', alignItems: 'center',
  },
  shoulderVent: {
    width: 6, height: 2, borderRadius: 1, opacity: 0.5,
  },
  sideThrusterL: {
    position: 'absolute', left: 0, bottom: 14,
    width: 5, height: 8, borderBottomLeftRadius: 3, borderBottomRightRadius: 2,
  },
  sideThrusterR: {
    position: 'absolute', right: 0, bottom: 14,
    width: 5, height: 8, borderBottomLeftRadius: 2, borderBottomRightRadius: 3,
  },
  dblPortRow: { flexDirection: 'row', gap: 3, marginTop: 5 },
  portholeSm: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: '#1a1a3a',
    justifyContent: 'center', alignItems: 'center',
  },
  portholeSmInner: { width: 3, height: 3, borderRadius: 1.5, opacity: 0.5 },
  armorLine1: { width: 22, height: 1.5, marginTop: 4, opacity: 0.2, borderRadius: 1 },
  armorLine2: { width: 18, height: 1, marginTop: 3, opacity: 0.15, borderRadius: 1 },
  engineBlock: {
    width: 22, height: 4, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    marginTop: -1, zIndex: 2,
  },
  tripleFlameRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 1, marginTop: -1 },
  triFlameUnit: { alignItems: 'center' },
  flameMd: {
    width: 8, height: 14, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, opacity: 0.7,
  },
  flameMdCore: {
    width: 4, height: 10, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    marginTop: -11, opacity: 0.9,
  },

  /* ---- SHARED STYLES ---- */
  porthole: {
    width: 7, height: 7, borderRadius: 4, backgroundColor: '#1a1a3a',
    marginTop: 4, justifyContent: 'center', alignItems: 'center',
  },
  portholeInner: { width: 4, height: 4, borderRadius: 2, opacity: 0.5 },

  flameWrap: { alignItems: 'center', marginTop: -2 },
  flameOuter: {
    width: 10, height: 14, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, opacity: 0.65,
  },
  flameInner: {
    width: 6, height: 10, borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
    marginTop: -11, opacity: 0.85,
  },

  dualFlameRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 3, marginTop: -1 },
  dualFlameUnit: { alignItems: 'center' },
  flameSm: {
    width: 5, height: 10, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, opacity: 0.7,
  },
  flameSmCore: {
    width: 3, height: 7, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    marginTop: -8, opacity: 0.9,
  },
});

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center' },
  wrapperMini: { width: 50, height: 70 },
  wrapperMedium: { width: 110, height: 155 },
  wrapperLarge: { width: 85, height: 120 },
});

/**
 * Renders ONLY the flame for a given rocket, at the given scale.
 * Use alongside RocketPreview(showFlame=false) when you need
 * to animate the flame independently (e.g. MissionScreen).
 */
export function RocketFlame({ rocket, size = 'mini' }: { rocket: Rocket; size?: RocketSize }) {
  const sc = SCALES[size];
  return (
    <View style={{ alignItems: 'center', marginTop: -2 * sc }}>
      <View style={{ transform: [{ scale: sc }] }}>
        {renderFlame(rocket)}
      </View>
    </View>
  );
}

function renderFlame(r: Rocket) {
  switch (r.id) {
    case 'crimson':
      return (
        <View style={s.dualFlameRow}>
          <View style={s.dualFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={{ width: 4 }} />
          <View style={s.dualFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
        </View>
      );
    case 'phantom':
      return (
        <View style={s.flameWrap}>
          <View style={[s.flameOuter, { backgroundColor: r.flameColor, opacity: 0.5 }]} />
          <View style={[s.flameInner, { backgroundColor: r.flameInnerColor, opacity: 0.7 }]} />
        </View>
      );
    case 'goldstar':
      return (
        <View style={s.flameWrap}>
          <View style={[s.flameWideOut, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameWideIn, { backgroundColor: r.flameInnerColor }]} />
        </View>
      );
    case 'aurora':
      return (
        <View style={s.flameWrap}>
          <View style={[s.flameSlim, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameSlimCore, { backgroundColor: r.flameInnerColor }]} />
        </View>
      );
    case 'nebula':
      return (
        <View style={s.particleTrail}>
          <View style={[s.particle1, { backgroundColor: r.flameInnerColor }]} />
          <View style={[s.particle2, { backgroundColor: r.flameColor }]} />
          <View style={[s.particle3, { backgroundColor: r.flameInnerColor }]} />
          <View style={[s.particle4, { backgroundColor: r.flameColor }]} />
        </View>
      );
    case 'titan':
      return (
        <View style={s.tripleFlameRow}>
          <View style={s.triFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={s.triFlameUnit}>
            <View style={[s.flameMd, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameMdCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
          <View style={s.triFlameUnit}>
            <View style={[s.flameSm, { backgroundColor: r.flameColor }]} />
            <View style={[s.flameSmCore, { backgroundColor: r.flameInnerColor }]} />
          </View>
        </View>
      );
    default: // Explorer
      return (
        <View style={s.flameWrap}>
          <View style={[s.flameOuter, { backgroundColor: r.flameColor }]} />
          <View style={[s.flameInner, { backgroundColor: r.flameInnerColor }]} />
        </View>
      );
  }
}
