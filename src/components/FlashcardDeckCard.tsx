import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RotateCw } from 'lucide-react-native';
import { Badge } from '@/components/ui/Badge';
import {
  SWIPE_THRESHOLD,
  resolveSwipeRating,
  type SwipeRating,
} from '@/lib/flashcardGestures';
import type { Flashcard } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

interface FlashcardDeckCardProps {
  card: Flashcard;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onSwipeRate: (rating: SwipeRating) => void;
}

export function FlashcardDeckCard({
  card,
  isFlipped,
  onToggleFlip,
  onSwipeRate,
}: FlashcardDeckCardProps) {
  const { colors, isDark } = useAppTheme();
  const flipAnim = useRef(new Animated.Value(isFlipped ? 180 : 0)).current;
  const panX = useRef(new Animated.Value(0)).current;
  const thresholdCrossedRef = useRef<SwipeRating | null>(null);

  const isFlippedRef = useRef(isFlipped);
  const onToggleFlipRef = useRef(onToggleFlip);
  const onSwipeRateRef = useRef(onSwipeRate);

  isFlippedRef.current = isFlipped;
  onToggleFlipRef.current = onToggleFlip;
  onSwipeRateRef.current = onSwipeRate;

  useEffect(() => {
    Animated.timing(flipAnim, {
      toValue: isFlipped ? 180 : 0,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isFlipped, flipAnim]);

  useEffect(() => {
    panX.setValue(0);
    thresholdCrossedRef.current = null;
  }, [card.id, panX]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 4 || Math.abs(gesture.dy) > 4,
        onPanResponderMove: (_, gesture) => {
          if (!isFlippedRef.current) return;
          panX.setValue(gesture.dx);

          const rating = resolveSwipeRating(gesture.dx, true, SWIPE_THRESHOLD);
          if (rating && thresholdCrossedRef.current !== rating) {
            thresholdCrossedRef.current = rating;
            haptics.tapLight();
          } else if (!rating) {
            thresholdCrossedRef.current = null;
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const isTap = Math.abs(gesture.dx) < 8 && Math.abs(gesture.dy) < 8;
          if (isTap) {
            Animated.spring(panX, {
              toValue: 0,
              useNativeDriver: true,
            }).start();
            haptics.tapLight();
            onToggleFlipRef.current();
            return;
          }

          const swipeRating = resolveSwipeRating(
            gesture.dx,
            isFlippedRef.current,
            SWIPE_THRESHOLD
          );

          if (swipeRating) {
            const targetX = swipeRating === 'good' ? 420 : -420;
            Animated.timing(panX, {
              toValue: targetX,
              duration: 190,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }).start(() => {
              panX.setValue(0);
              thresholdCrossedRef.current = null;
              onSwipeRateRef.current(swipeRating);
            });
          } else {
            thresholdCrossedRef.current = null;
            Animated.spring(panX, {
              toValue: 0,
              friction: 6,
              tension: 70,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    [panX]
  );

  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });
  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 89, 90, 180],
    outputRange: [1, 1, 0, 0],
  });
  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 89, 90, 180],
    outputRange: [0, 0, 1, 1],
  });

  const swipeRotate = panX.interpolate({
    inputRange: [-220, 0, 220],
    outputRange: ['-9deg', '0deg', '9deg'],
    extrapolate: 'clamp',
  });

  const rightStampOpacity = panX.interpolate({
    inputRange: [18, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const leftStampOpacity = panX.interpolate({
    inputRange: [-SWIPE_THRESHOLD, -18],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.deckWrap,
        {
          transform: [{ translateX: panX }, { rotate: swipeRotate }],
        },
      ]}
    >
      {/* Frente do cartão */}
      <Animated.View
        pointerEvents={isFlipped ? 'none' : 'auto'}
        style={[
          styles.face,
          {
            backgroundColor: colors.bgCard,
            borderColor: colors.borderStrong,
            opacity: frontOpacity,
            transform: [{ perspective: 1000 }, { rotateY: frontRotateY }],
          },
          isDark ? styles.shadowDark : styles.shadowLight,
        ]}
      >
        <View style={styles.cardTop}>
          <Badge label={card.subjectName} tone="brand" />
          <Badge label="FRENTE • PERGUNTA" tone="neutral" />
        </View>
        <Text style={[styles.topicText, { color: colors.textMuted }]}>
          {card.topicName}
        </Text>
        <View style={styles.cardBody}>
          <Text style={[styles.cardMainText, { color: colors.textPrimary }]}>
            {card.front}
          </Text>
        </View>
        <View style={styles.flipHint}>
          <RotateCw size={14} color={colors.accentPrimary} />
          <Text style={[styles.flipHintText, { color: colors.textMuted }]}>
            Toque no cartão para revelar a resposta
          </Text>
        </View>
      </Animated.View>

      {/* Verso do cartão */}
      <Animated.View
        pointerEvents={isFlipped ? 'auto' : 'none'}
        style={[
          styles.face,
          {
            backgroundColor: isDark ? '#131E35' : '#F8FAFF',
            borderColor: colors.borderActive,
            opacity: backOpacity,
            transform: [{ perspective: 1000 }, { rotateY: backRotateY }],
          },
          isDark ? styles.shadowDark : styles.shadowLight,
        ]}
      >
        <Animated.View
          style={[
            styles.stamp,
            styles.stampRight,
            {
              borderColor: colors.accentGreen,
              backgroundColor: colors.accentGreenSoft,
              opacity: rightStampOpacity,
            },
          ]}
        >
          <Text style={[styles.stampText, { color: colors.accentGreen }]}>
            ACERTEI
          </Text>
        </Animated.View>
        <Animated.View
          style={[
            styles.stamp,
            styles.stampLeft,
            {
              borderColor: colors.accentRed,
              backgroundColor: colors.accentRedSoft,
              opacity: leftStampOpacity,
            },
          ]}
        >
          <Text style={[styles.stampText, { color: colors.accentRed }]}>
            ERREI • 1d
          </Text>
        </Animated.View>

        <View style={styles.cardTop}>
          <Badge label={card.subjectName} tone="brand" />
          <Badge label="VERSO • RESPOSTA" tone="green" hasDot />
        </View>
        <Text style={[styles.topicText, { color: colors.textMuted }]}>
          {card.topicName}
        </Text>
        <View style={styles.cardBody}>
          <Text style={[styles.cardMainText, { color: colors.textPrimary }]}>
            {card.back}
          </Text>
        </View>
        <View style={styles.flipHint}>
          <RotateCw size={14} color={colors.accentGreen} />
          <Text style={[styles.flipHintText, { color: colors.textMuted }]}>
            Arraste ← Errei | Direita → Acertei, ou avalie abaixo
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  deckWrap: {
    minHeight: 318,
    position: 'relative',
  },
  face: {
    position: 'absolute',
    inset: 0,
    minHeight: 318,
    borderRadius: radius.xxl,
    padding: 20,
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1.5,
    backfaceVisibility: 'hidden',
  },
  shadowLight: {
    shadowColor: '#1E3A8A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  shadowDark: {
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  topicText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  cardMainText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    fontWeight: '700',
    lineHeight: 27,
    textAlign: 'center',
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  flipHintText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  stamp: {
    position: 'absolute',
    top: 56,
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.sm,
    borderWidth: 2,
  },
  stampRight: {
    left: 20,
    transform: [{ rotate: '-10deg' }],
  },
  stampLeft: {
    right: 20,
    transform: [{ rotate: '10deg' }],
  },
  stampText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
