import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { SummariesView } from '@/components/SummariesView';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

export default function SummariesScreen() {
  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Resumos Direto ao Ponto"
          subtitle="Pareto 80/20, mnemônicos, alertas de banca e estudo em áudio"
          showBack
        />
        <ScrollView contentContainerStyle={styles.screenScroll}>
          <SummariesView />
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  screenScroll: { padding: 16, paddingBottom: 32 },
});
