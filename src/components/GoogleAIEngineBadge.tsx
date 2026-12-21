import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Cpu } from 'lucide-react-native';
import { fonts } from '@/theme/tokens';

interface GoogleAIEngineBadgeProps {
  variant?: 'hero' | 'compact';
  modelName?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Selo oficial do motor cognitivo — paridade exata com `GoogleAIEngineBadge.tsx` do Argus Web.
 */
export function GoogleAIEngineBadge({
  variant = 'compact',
  modelName = 'Gemini 4 Hydrogen',
  style,
}: GoogleAIEngineBadgeProps) {
  const isCompact = variant === 'compact';

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Selo Oficial: Powered by Google AI Engine com ${modelName}`}
      style={[
        styles.pill,
        isCompact ? styles.pillCompact : styles.pillHero,
        style,
      ]}
    >
      {/* Os 4 pontos icônicos do Google */}
      <View style={styles.dotsRow}>
        <View style={[styles.dot, { backgroundColor: '#4285F4', shadowColor: '#4285F4' }]} />
        <View style={[styles.dot, { backgroundColor: '#EA4335', shadowColor: '#EA4335' }]} />
        <View style={[styles.dot, { backgroundColor: '#FBBC05', shadowColor: '#FBBC05' }]} />
        <View style={[styles.dot, { backgroundColor: '#34A853', shadowColor: '#34A853' }]} />
      </View>

      <Text
        style={[styles.poweredText, isCompact && styles.poweredTextCompact]}
        maxFontSizeMultiplier={1.2}
      >
        Powered by{' '}
        <Text style={styles.googleAiText}>
          {isCompact ? 'Google AI' : 'Google AI Engine'}
        </Text>
      </Text>

      <View style={[styles.modelChip, isCompact && styles.modelChipCompact]}>
        <Cpu size={isCompact ? 10 : 12} color="#22D3EE" />
        <Text
          style={[styles.modelText, isCompact && styles.modelTextCompact]}
          maxFontSizeMultiplier={1.15}
        >
          {isCompact ? 'Gemini' : modelName}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#080C14',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.30)',
    borderRadius: 999,
    shadowColor: '#080C14',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pillHero: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 8,
  },
  pillCompact: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    shadowOpacity: 0.75,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  poweredText: {
    color: '#FFFFFF',
    fontFamily: fonts.bold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  poweredTextCompact: {
    fontSize: 10,
  },
  googleAiText: {
    color: '#38BDF8',
    fontFamily: fonts.extrabold,
    fontWeight: '800',
  },
  modelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.35)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  modelChipCompact: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  modelText: {
    color: '#FFFFFF',
    fontFamily: fonts.bold,
    fontSize: 10,
    fontWeight: '700',
  },
  modelTextCompact: {
    fontSize: 9,
  },
});
