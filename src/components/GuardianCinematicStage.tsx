import React, { useEffect, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ShieldCheck, Sparkles } from 'lucide-react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { GUARDIAN_ANIMALS } from '@/lib/guardians';
import type { GuardianAnimal, GuardianAnimalId } from '@/lib/types';
import { fonts, fontSize, radius } from '@/theme/tokens';

interface GuardianCinematicStageProps {
  guardian: GuardianAnimal;
  isRecommended: boolean;
  targetBanca: string;
}

/**
 * Opção 2 — Palco Cinematográfico Obsidian para o Guardião Cognitivo:
 * Halo radial dinâmico + anel orbital tracejado + retrato circular 206px + ficha tática glass.
 */
export function GuardianCinematicStage({
  guardian,
  isRecommended,
  targetBanca,
}: GuardianCinematicStageProps) {
  const [fadeAnim] = useState(() => new Animated.Value(1));
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [slideAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    fadeAnim.setValue(0.35);
    scaleAnim.setValue(0.92);
    slideAnim.setValue(8);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [guardian.id, fadeAnim, scaleAnim, slideAnim]);

  const statItems = [
    { label: 'Foco', value: guardian.stats.foco, color: guardian.accentColor },
    { label: 'Velocidade', value: guardian.stats.velocidade, color: '#38BDF8' },
    { label: 'Resiliência', value: guardian.stats.resiliencia, color: '#34D399' },
    { label: 'Estratégia', value: guardian.stats.estrategia, color: '#818CF8' },
  ];

  return (
    <Animated.View
      style={[
        styles.stageContainer,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
        },
      ]}
    >
      {/* Palco Hero: Halo SVG + Anel Orbital + Retrato Circular 206px */}
      <View style={styles.heroArena}>
        <View style={styles.haloSvgWrap} pointerEvents="none">
          <Svg width={310} height={310} viewBox="0 0 310 310">
            <Defs>
              <RadialGradient id="guardianHalo" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor={guardian.accentColor} stopOpacity="0.42" />
                <Stop offset="52%" stopColor={guardian.accentColor} stopOpacity="0.14" />
                <Stop offset="100%" stopColor="#080C14" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="310" height="310" fill="url(#guardianHalo)" />
            <Circle
              cx="155"
              cy="155"
              r="114"
              fill="none"
              stroke={guardian.accentColor}
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </Svg>
        </View>

        <View
          style={[
            styles.portraitRing,
            {
              borderColor: guardian.accentColor,
              shadowColor: guardian.accentColor,
            },
          ]}
        >
          <Image
            source={guardian.image}
            style={styles.portraitImage}
            resizeMode="cover"
          />
        </View>

        {/* Pill flutuante ancorada na base do retrato */}
        <View
          style={[
            styles.anchorPill,
            {
              backgroundColor: isRecommended ? '#059669' : '#0F172A',
              borderColor: isRecommended ? '#34D399' : guardian.accentColor,
            },
          ]}
        >
          <Sparkles size={11} color="#FFFFFF" />
          <Text style={styles.anchorPillText} maxFontSizeMultiplier={1.15}>
            {isRecommended
              ? `RECOMENDADO • ${targetBanca.toUpperCase()}`
              : guardian.archetype.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Ficha Tática Translúcida (Glass Panel Obsidian) */}
      <View style={styles.glassPanel}>
        <View style={styles.panelHead}>
          <Text style={styles.guardianName}>
            {guardian.emoji} {guardian.name}
          </Text>
          {isRecommended ? (
            <Text
              style={[
                styles.archetypeSub,
                { color: guardian.accentColor },
              ]}
            >
              {guardian.archetype}
            </Text>
          ) : null}
          <Text style={styles.superpower}>{guardian.superpower}</Text>
        </View>

        <Text style={styles.motto}>{guardian.motto}</Text>

        {/* Grade 2x2 compacta de atributos */}
        <View style={styles.statsGrid}>
          {statItems.map((st) => (
            <View key={st.label} style={styles.statCell}>
              <View style={styles.statCellTop}>
                <Text style={styles.statLabel}>{st.label}</Text>
                <Text style={[styles.statVal, { color: st.color }]}>
                  {st.value}%
                </Text>
              </View>
              <View style={styles.statTrack}>
                <View
                  style={[
                    styles.statFill,
                    { width: `${st.value}%`, backgroundColor: st.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bonusBox}>
          <ShieldCheck size={16} color="#34D399" />
          <Text style={styles.bonusText}>{guardian.bonus}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

interface GuardianThumbDockProps {
  selectedId: GuardianAnimalId;
  recommendedId: GuardianAnimalId;
  onSelect: (id: GuardianAnimalId) => void;
}

/**
 * Barra inferior fixa na zona do polegar (logo acima do botão Continuar).
 */
export function GuardianThumbDock({
  selectedId,
  recommendedId,
  onSelect,
}: GuardianThumbDockProps) {
  return (
    <View style={styles.dockCapsule}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dockScroll}
      >
        {GUARDIAN_ANIMALS.map((g) => {
          const selected = selectedId === g.id;
          const isRec = recommendedId === g.id;

          return (
            <Pressable
              key={g.id}
              accessibilityRole="button"
              accessibilityLabel={`Selecionar ${g.name}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(g.id)}
              style={({ pressed }) => [
                styles.dockItem,
                selected && styles.dockItemActive,
                !selected && styles.dockItemInactive,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={styles.dockAvatarWrap}>
                <Image
                  source={g.image}
                  style={[
                    styles.dockAvatar,
                    {
                      borderColor: selected
                        ? g.accentColor
                        : 'rgba(255, 255, 255, 0.22)',
                      borderWidth: selected ? 2.5 : 1,
                    },
                  ]}
                />
                {isRec ? <View style={styles.recCornerDot} /> : null}
              </View>
              <Text
                style={[
                  styles.dockLabel,
                  { color: selected ? '#FFFFFF' : '#94A3B8' },
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.1}
              >
                {g.name.split(' ')[0]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  stageContainer: {
    gap: 12,
  },
  heroArena: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 244,
    position: 'relative',
  },
  haloSvgWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portraitRing: {
    width: 206,
    height: 206,
    borderRadius: 103,
    borderWidth: 2.5,
    overflow: 'hidden',
    backgroundColor: '#080C14',
    shadowOpacity: 0.55,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  portraitImage: {
    width: '100%',
    height: '100%',
  },
  anchorPill: {
    position: 'absolute',
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  anchorPillText: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  glassPanel: {
    backgroundColor: 'rgba(15, 23, 42, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  panelHead: {
    alignItems: 'center',
    gap: 3,
  },
  guardianName: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 22,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  archetypeSub: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  superpower: {
    fontFamily: fonts.semibold,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  motto: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 17,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCell: {
    width: '48.5%',
    backgroundColor: 'rgba(2, 6, 23, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 5,
  },
  statCellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontFamily: fonts.semibold,
    color: '#CBD5E1',
    fontSize: 11,
  },
  statVal: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
  },
  statTrack: {
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    overflow: 'hidden',
  },
  statFill: {
    height: '100%',
    borderRadius: 999,
  },
  bonusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.30)',
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bonusText: {
    flex: 1,
    fontFamily: fonts.bold,
    color: '#ECFDF5',
    fontSize: 11,
    lineHeight: 16,
  },
  dockCapsule: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  dockScroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 2,
  },
  dockItem: {
    minWidth: 48,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 5,
    borderRadius: 14,
    gap: 3,
  },
  dockItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    transform: [{ scale: 1.06 }],
  },
  dockItemInactive: {
    opacity: 0.62,
  },
  dockAvatarWrap: {
    position: 'relative',
  },
  dockAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  recCornerDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: '#080C14',
  },
  dockLabel: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: -0.1,
  },
});
