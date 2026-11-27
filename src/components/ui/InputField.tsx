import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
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
  secureTextEntry,
  onFocus,
  onBlur,
  ...rest
}: InputFieldProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      ) : null}
      <View style={styles.inputRow}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry ? hidden : false}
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
            secureTextEntry && styles.inputWithToggle,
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
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            style={styles.eyeBtn}
          >
            {hidden ? (
              <Eye size={18} color={colors.textMuted} />
            ) : (
              <EyeOff size={18} color={colors.accentPrimary} />
            )}
          </Pressable>
        ) : null}
      </View>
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
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    fontFamily: fonts.regular,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSize.base,
  },
  inputWithToggle: {
    paddingRight: 44,
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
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
