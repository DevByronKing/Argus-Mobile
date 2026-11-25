import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

interface InputFieldProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
}

export function InputField({
  label,
  helperText,
  error,
  style,
  onFocus,
  onBlur,
  ...rest
}: InputFieldProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            backgroundColor: colors.bgInput,
            borderColor: error
              ? colors.accentRed
              : focused
                ? colors.borderActive
                : colors.borderStrong,
            color: colors.textPrimary,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={[styles.errorText, { color: colors.accentRed }]}>
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.textMuted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  input: {
    fontFamily: fonts.regular,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSize.base,
  },
  helperText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
  errorText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
  },
});
