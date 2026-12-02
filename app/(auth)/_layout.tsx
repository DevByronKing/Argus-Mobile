import React from 'react';
import { Stack } from 'expo-router';
import { useAppTheme } from '@/theme/tokens';

export default function AuthLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <Stack.Screen
        name="login"
        options={{ contentStyle: { backgroundColor: '#080C14' } }}
      />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
