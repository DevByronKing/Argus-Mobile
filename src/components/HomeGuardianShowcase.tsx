import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Trophy,
} from 'lucide-react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { GuardianThumbDock } from '@/components/GuardianCinematicStage';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { GuardianAnimal, GuardianAnimalId } from '@/lib/types';
import { fonts, fontSize, radius } from '@/theme/tokens';

interface HomeGuardianShowcaseProps {
  guardian: GuardianAnimal;
  recommendedId: GuardianAnimalId;
  warName: string;
  level: number;
  totalXp: number;
  examTitle: string;
  examRole: string;
  examSalary: string;
  daysRemaining: number;
  editalMastery: number;
  onSelectGuardian: (id: GuardianAnimalId) => void;
  onPressAchievements: () => void;
  onPressExamBanner: () => void;
}

/**
 * Dark Island Obsidian na aba Início com palco cinematográfico do Guardião,
 * 4 atributos táticos, alternador inline em thumb-zone e resumo do edital ativo.
 */
export function HomeGuardianShowcase({
  guardian,
  recommendedId,
  warName,
  level,
  totalXp,
  examTitle,
  examRole,
  examSalary,
  daysRemaining,
  editalMastery,
  onSelectGuardian,
  onPressAchievements,
  onPressExamBanner,
}: HomeGuardianShowcaseProps) {
  const [dockOpen, setDockOpen] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fadeAnim.setValue(0.45);
    scaleAnim.setValue(0.93);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  }, [guardian.id, fadeAnim, scaleAnim]);

  const isRecommended = guardian.id === recommendedId;

  const statItems = [
    { label: 'Foco', value: guardian.stats.foco, color: guardian.accentColor },
    { label: 'Velocidade', value: guardian.stats.velocidade, color: '#38BDF8' },
    { label: 'Resiliência', value: guardian.stats.resiliencia, color: '#34D399' },
    { label: 'Estratégia', value: guardian.stats.estrategia, color: '#818CF8' },
  ];

  return (
    <View style={styles.island}>
      {/* Linha superior: Passaporte + XP */}
      <View style={styles.topRow}>
        <Badge label="Passaporte Cognitivo" tone="onDark" hasDot />
        <Pressable
          onPress={onPressAchievements}
          accessibilityRole="button"
          accessibilityLabel="Abrir conquistas e nível"
          style={({ pressed }) => [styles.xpPill, pressed && { opacity: 0.85 }]}
        >
          <Trophy size={11} color="#FCD34D" />
          <Text style={styles.xpPillText}>
            Nv. {level} • {totalXp} XP
          </Text>
        </Pressable>
      </View>

      {/* Arena Hero Cinematográfica */}
      <Animated.View
        style={[
          styles.heroArena,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.haloSvgWrap} pointerEvents="none">
          <Svg width={228} height={228} viewBox="0 0 228 228">
            <Defs>
              <RadialGradient id="homeGuardianHalo" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor={guardian.accentColor} stopOpacity="0.44" />
                <Stop offset="55%" stopColor={guardian.accentColor} stopOpacity="0.14" />
                <Stop offset="100%" stopColor="#080C14" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="228" height="228" fill="url(#homeGuardianHalo)" />
            <Circle
              cx="114"
              cy="114"
              r="84"
              fill="none"
              stroke={guardian.accentColor}
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeDasharray="5 5"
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

        <View
          style={[
            styles.anchorPill,
            {
              backgroundColor: isRecommended ? '#059669' : '#0F172A',
              borderColor: isRecommended ? '#34D399' : guardian.accentColor,
            },
          ]}
        >
          <Sparkles size={10} color="#FFFFFF" />
          <Text style={styles.anchorPillText} maxFontSizeMultiplier={1.15}>
            {guardian.archetype.toUpperCase()}
          </Text>
        </View>
      </Animated.View>

      {/* Ficha Compacta: Identidade + 4 Atributos + Alternador */}
      <View style={styles.glassPanel}>
        <View style={styles.identityHead}>
          <Text style={styles.warName} numberOfLines={1}>
            {guardian.emoji} {warName}
          </Text>
          <Text style={styles.guardianSub} numberOfLines={1}>
            {guardian.name} •{' '}
            <Text style={{ color: guardian.accentColor }}>
              {guardian.superpower}
            </Text>
          </Text>
        </View>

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

        <Pressable
          onPress={() => setDockOpen((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel={dockOpen ? 'Ocultar guardiões' : 'Trocar guardião'}
          style={({ pressed }) => [
            styles.switchToggle,
            dockOpen && { borderColor: guardian.accentColor },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.switchToggleText}>
            {dockOpen ? 'Ocultar Guardiões' : 'Trocar Guardião'}
          </Text>
          {dockOpen ? (
            <ChevronUp size={15} color="#CBD5E1" />
          ) : (
            <ChevronDown size={15} color="#CBD5E1" />
          )}
        </Pressable>

        {dockOpen ? (
          <View style={styles.dockWrap}>
            <GuardianThumbDock
              selectedId={guardian.id}
              recommendedId={recommendedId}
              onSelect={(id) => onSelectGuardian(id)}
            />
          </View>
        ) : null}
      </View>

      {/* Banner Interativo do Edital Ativo */}
      <Pressable
        onPress={onPressExamBanner}
        accessibilityRole="button"
        accessibilityLabel={`Abrir edital ${examTitle}`}
        style={({ pressed }) => [styles.examBanner, pressed && { opacity: 0.9 }]}
      >
        <View style={styles.examBannerTop}>
          <Text style={styles.examTitle} numberOfLines={1}>
            {examTitle}
          </Text>
          <View style={styles.daysChip}>
            <Calendar size={12} color="#FCD34D" />
            <Text style={styles.daysText}>{daysRemaining}d</Text>
          </View>
        </View>
        <Text style={styles.examRole} numberOfLines={1}>
          {examRole} • {examSalary}
        </Text>

        <View style={styles.progressBox}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Domínio do Edital</Text>
            <Text style={styles.progressValue}>{editalMastery}%</Text>
          </View>
          <ProgressBar
            value={editalMastery}
            color="#34D399"
            trackColor="rgba(255, 255, 255, 0.18)"
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  island: {
    backgroundColor: '#080C14',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 16,
    gap: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.4)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  xpPillText: {
    fontFamily: fonts.extrabold,
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '800',
  },
  heroArena: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 174,
    position: 'relative',
  },
  haloSvgWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portraitRing: {
    width: 144,
    height: 144,
    borderRadius: 72,
    borderWidth: 2.5,
    overflow: 'hidden',
    backgroundColor: '#080C14',
    shadowOpacity: 0.52,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  portraitImage: {
    width: '100%',
    height: '100%',
  },
  anchorPill: {
    position: 'absolute',
    bottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  anchorPillText: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 9.5,
    letterSpacing: 0.6,
  },
  glassPanel: {
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  identityHead: {
    alignItems: 'center',
    gap: 2,
  },
  warName: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  guardianSub: {
    fontFamily: fonts.semibold,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statCell: {
    width: '48.8%',
    backgroundColor: 'rgba(2, 6, 23, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: radius.md,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 4,
  },
  statCellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontFamily: fonts.semibold,
    color: '#CBD5E1',
    fontSize: 10.5,
  },
  statVal: {
    fontFamily: fonts.extrabold,
    fontSize: 10.5,
  },
  statTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    overflow: 'hidden',
  },
  statFill: {
    height: '100%',
    borderRadius: 999,
  },
  switchToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  switchToggleText: {
    fontFamily: fonts.bold,
    color: '#E2E8F0',
    fontSize: 12,
  },
  dockWrap: {
    marginTop: 2,
  },
  examBanner: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 12,
    gap: 6,
  },
  examBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  examTitle: {
    flex: 1,
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: '800',
  },
  daysChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  daysText: {
    fontFamily: fonts.extrabold,
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
  },
  examRole: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
  },
  progressBox: { gap: 5, marginTop: 4 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontFamily: fonts.semibold,
    color: '#E2E8F0',
    fontSize: 11,
  },
  progressValue: {
    fontFamily: fonts.extrabold,
    color: '#34D399',
    fontSize: 11,
    fontWeight: '800',
  },
});
