import React from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

interface FormattedTextProps {
  content: string;
  color?: string;
  style?: TextStyle;
}

/**
 * Remove marcações simples de Markdown para textos puros (ex: flashcards e resumos).
 */
export function stripMarkdown(raw: string): string {
  return raw
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/^>\s?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .trim();
}

function renderInlineSpans(
  line: string,
  baseColor: string,
  baseStyle?: TextStyle
): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <Text
          key={idx}
          style={[
            baseStyle,
            styles.bold,
            { color: baseColor },
          ]}
        >
          {part.slice(2, -2)}
        </Text>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <Text
          key={idx}
          style={[
            baseStyle,
            styles.italic,
            { color: baseColor },
          ]}
        >
          {part.slice(1, -1)}
        </Text>
      );
    }
    return part;
  });
}

/**
 * Renderizador leve de Markdown para respostas do Tutor IA (negrito, itálico,
 * citações jurídicas `>` e listas com marcadores) sem dependências pesadas.
 */
export function FormattedText({ content, color, style }: FormattedTextProps) {
  const { colors } = useAppTheme();
  const textColor = color || colors.textPrimary;
  const lines = content.split('\n');

  return (
    <View style={styles.container}>
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <View key={idx} style={styles.spacer} />;
        }

        if (trimmed.startsWith('>')) {
          const quoteBody = trimmed.replace(/^>\s*/, '');
          return (
            <View
              key={idx}
              style={[
                styles.quoteBox,
                {
                  backgroundColor: colors.bgElevated,
                  borderLeftColor: colors.accentPrimary,
                },
              ]}
            >
              <Text style={[styles.text, style, { color: textColor }]}>
                {renderInlineSpans(quoteBody, textColor, style)}
              </Text>
            </View>
          );
        }

        if (/^[-•*]\s+/.test(trimmed)) {
          const bulletBody = trimmed.replace(/^[-•*]\s+/, '');
          return (
            <View key={idx} style={styles.bulletRow}>
              <Text style={[styles.bulletDot, { color: colors.accentPrimary }]}>
                •
              </Text>
              <Text
                style={[styles.text, styles.flex1, style, { color: textColor }]}
              >
                {renderInlineSpans(bulletBody, textColor, style)}
              </Text>
            </View>
          );
        }

        const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          return (
            <Text
              key={idx}
              style={[styles.heading, { color: textColor }]}
            >
              {stripMarkdown(headingMatch[1])}
            </Text>
          );
        }

        return (
          <Text key={idx} style={[styles.text, style, { color: textColor }]}>
            {renderInlineSpans(trimmed, textColor, style)}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 5,
  },
  spacer: {
    height: 4,
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 21,
  },
  bold: {
    fontFamily: fonts.bold,
    fontWeight: '700',
  },
  italic: {
    fontStyle: 'italic',
  },
  heading: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.base,
    fontWeight: '800',
    lineHeight: 22,
    marginTop: 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingLeft: 2,
  },
  bulletDot: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.base,
    lineHeight: 21,
  },
  flex1: {
    flex: 1,
  },
  quoteBox: {
    borderLeftWidth: 3,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginVertical: 2,
  },
});
