import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Check, Layers, X } from 'lucide-react-native';
import type { Flashcard, QuestionOption } from '@/lib/types';
import type { AgentToolExecutionResult } from '@/modules/agent-core';
import { haptics } from '@/services/haptics';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

interface InlineDrillQuestion {
  id: string;
  banca: string;
  subjectName: string;
  topicName: string;
  statement: string;
  options: QuestionOption[];
  codeCitation?: string;
}

export interface AgentInlineToolCardProps {
  toolResult?: AgentToolExecutionResult | null;
  onOpenSimulator?: (questionId: string) => void;
  onOpenFlashcards?: () => void;
}

function TrapDrillCard({
  question,
  onOpenSimulator,
}: {
  question: InlineDrillQuestion;
  onOpenSimulator?: (questionId: string) => void;
}) {
  const { colors } = useAppTheme();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOpt = question.options.find((o) => o.id === selectedId);
  const isRevealed = Boolean(selectedOpt);

  const handleSelect = (opt: QuestionOption) => {
    if (isRevealed) return;
    setSelectedId(opt.id);
    if (opt.isCorrect) {
      haptics.notifySuccess();
    } else {
      haptics.notifyError();
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgElevated,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Text
          style={[styles.bancaLabel, { color: colors.accentPrimary }]}
          numberOfLines={1}
        >
          {question.banca} • {question.subjectName}
        </Text>
        {question.codeCitation ? (
          <Text
            style={[styles.citation, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {question.codeCitation}
          </Text>
        ) : null}
      </View>

      <View style={styles.optionsCol}>
        {question.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const isCorrect = Boolean(opt.isCorrect);
          const badge =
            opt.id.length <= 2
              ? opt.id.toUpperCase()
              : String.fromCharCode(65 + idx);

          let bg = colors.bgCard;
          let border = colors.borderSubtle;
          let textColor = colors.textPrimary;

          if (isRevealed) {
            if (isCorrect) {
              bg = colors.accentGreenSoft;
              border = colors.accentGreen;
              textColor = colors.accentGreen;
            } else if (isSelected && !isCorrect) {
              bg = 'rgba(225, 29, 72, 0.14)';
              border = colors.accentRed;
              textColor = colors.accentRed;
            } else {
              textColor = colors.textMuted;
            }
          }

          return (
            <Pressable
              key={opt.id}
              disabled={isRevealed}
              accessibilityRole="button"
              onPress={() => handleSelect(opt)}
              style={({ pressed }) => [
                styles.optionBtn,
                {
                  backgroundColor: bg,
                  borderColor: border,
                  opacity: isRevealed && !isCorrect && !isSelected ? 0.65 : 1,
                },
                pressed && !isRevealed && { opacity: 0.85 },
              ]}
            >
              <Text style={[styles.optionBadge, { color: textColor }]}>
                {badge}
              </Text>
              <Text style={[styles.optionText, { color: textColor }]}>
                {opt.text}
              </Text>
              {isRevealed && isCorrect ? (
                <Check size={15} color={colors.accentGreen} />
              ) : null}
              {isRevealed && isSelected && !isCorrect ? (
                <X size={15} color={colors.accentRed} />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {isRevealed ? (
        <View style={styles.footerRow}>
          <Text
            style={[
              styles.resultLabel,
              {
                color: selectedOpt?.isCorrect
                  ? colors.accentGreen
                  : colors.accentRed,
              },
            ]}
          >
            {selectedOpt?.isCorrect
              ? 'Acerto blindado!'
              : 'Pegadinha identificada — revise o art.'}
          </Text>
          {onOpenSimulator ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptics.tapLight();
                onOpenSimulator(question.id);
              }}
              style={styles.ctaInline}
            >
              <Text style={[styles.ctaText, { color: colors.accentPrimary }]}>
                Abrir no Simulador
              </Text>
              <ArrowRight size={13} color={colors.accentPrimary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function FlashcardSm2Card({
  card,
  onOpenFlashcards,
}: {
  card: Flashcard;
  onOpenFlashcards?: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgElevated,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.flashcardTitleRow}>
          <Layers size={14} color={colors.accentGreen} />
          <Text style={[styles.bancaLabel, { color: colors.accentGreen }]}>
            Flashcard SM-2
          </Text>
        </View>
        <Text style={[styles.citation, { color: colors.textMuted }]}>
          Revisão: {card.nextReviewDate}
        </Text>
      </View>

      <Text style={[styles.flashcardFront, { color: colors.textPrimary }]}>
        {card.front}
      </Text>
      <Text
        style={[styles.flashcardBack, { color: colors.textSecondary }]}
        numberOfLines={4}
      >
        {card.back}
      </Text>

      {onOpenFlashcards ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            haptics.tapLight();
            onOpenFlashcards();
          }}
          style={styles.ctaInline}
        >
          <Text style={[styles.ctaText, { color: colors.accentGreen }]}>
            Ver no Deck SM-2
          </Text>
          <ArrowRight size={13} color={colors.accentGreen} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function AgentInlineToolCard({
  toolResult,
  onOpenSimulator,
  onOpenFlashcards,
}: AgentInlineToolCardProps) {
  if (!toolResult || !toolResult.ok || !toolResult.data) {
    return null;
  }

  if (toolResult.tool === 'start_trap_drill') {
    const question = (
      toolResult.data as { question?: InlineDrillQuestion }
    ).question;
    if (!question || !Array.isArray(question.options) || question.options.length === 0) {
      return null;
    }
    return (
      <TrapDrillCard question={question} onOpenSimulator={onOpenSimulator} />
    );
  }

  if (toolResult.tool === 'save_flashcard_sm2') {
    const card = (toolResult.data as { flashcard?: Flashcard }).flashcard;
    if (!card || !card.front) {
      return null;
    }
    return (
      <FlashcardSm2Card card={card} onOpenFlashcards={onOpenFlashcards} />
    );
  }

  return null;
}

const styles = StyleSheet.create({
  card: {
    marginTop: 8,
    padding: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  flashcardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bancaLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  citation: {
    fontFamily: fonts.medium,
    fontSize: 10,
  },
  optionsCol: {
    gap: 6,
  },
  optionBtn: {
    minHeight: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionBadge: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    fontWeight: '800',
    minWidth: 16,
  },
  optionText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    lineHeight: 16,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  resultLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  ctaInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  ctaText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  flashcardFront: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  flashcardBack: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
});
