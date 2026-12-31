import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExternalLink, MapPin, RefreshCw, Search, Target } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CONCURSOS_RADAR_DATA } from '@/lib/data/concursos';
import { isFocusConcurso } from '@/lib/examScope';
import type { ConcursoRadarItem, ConcursoStatus } from '@/lib/types';
import { radarApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

const STATUS_TONE: Record<
  ConcursoStatus,
  'green' | 'blue' | 'amber' | 'neutral'
> = {
  publicado: 'green',
  confirmado: 'blue',
  previsto: 'amber',
  rumor: 'neutral',
};

export default function RadarScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const selectExamByTitleOrId = useStudyStore((s) => s.selectExamByTitleOrId);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [radarItems, setRadarItems] = useState<ConcursoRadarItem[]>(
    CONCURSOS_RADAR_DATA
  );
  const [catalogSource, setCatalogSource] = useState<'supabase' | 'fallback'>(
    'fallback'
  );
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [selectedJob, setSelectedJob] = useState<ConcursoRadarItem | null>(
    null
  );

  const loadLiveRadar = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const res = await radarApi.fetchConcursos();
      const focused = res.items.filter((item) => isFocusConcurso(item));
      if (focused.length > 0) {
        setRadarItems(focused);
        setCatalogSource(res.source);
      } else {
        setRadarItems(CONCURSOS_RADAR_DATA);
        setCatalogSource('fallback');
      }
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    radarApi
      .fetchConcursos()
      .then((res) => {
        if (!mounted) return;
        const focused = res.items.filter((item) => isFocusConcurso(item));
        if (focused.length === 0) return;
        setRadarItems(focused);
        setCatalogSource(res.source);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return radarItems.filter((item) => {
      if (statusFilter !== 'todos' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.banca.toLowerCase().includes(q) ||
        item.institution.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, radarItems]);

  const handleSetAsTarget = (job: ConcursoRadarItem) => {
    haptics.notifySuccess();
    updateProfile({
      targetExamTitle: job.title,
      targetBanca: job.banca,
    });
    selectExamByTitleOrId(job.matchedEditalId || job.title, job.banca);
    setSelectedJob(null);
    router.replace('/(tabs)');
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Radar • PRF, BACEN & EBSERH"
          subtitle="Editais em foco nesta fase beta"
          showBack
        />

        <View style={styles.controls}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <Badge
              label={
                catalogSource === 'supabase'
                  ? 'AO VIVO • SUPABASE'
                  : 'CACHE OFFLINE'
              }
              tone={catalogSource === 'supabase' ? 'green' : 'amber'}
              hasDot
            />
            <Button
              title={loadingFeed ? 'Sincronizando...' : 'Atualizar Feed'}
              variant="secondary"
              compact
              fullWidth={false}
              loading={loadingFeed}
              onPress={() => {
                haptics.tapLight();
                loadLiveRadar();
              }}
              icon={<RefreshCw size={13} color={colors.textPrimary} />}
            />
          </View>

          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: colors.bgInput,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            <Search size={17} color={colors.textMuted} />
            <TextInput
              placeholder="Buscar concurso, órgão ou banca..."
              placeholderTextColor={colors.textMuted}
              value={query}
              onChangeText={setQuery}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {(['todos', 'publicado', 'confirmado', 'previsto'] as const).map(
              (st) => {
                const active = statusFilter === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => {
                      haptics.tapLight();
                      setStatusFilter(st);
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? colors.accentPrimary
                          : colors.bgSurface,
                        borderColor: active
                          ? colors.accentPrimary
                          : colors.borderStrong,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {st.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {filtered.length === 0 ? (
            <Card elevated style={{ alignItems: 'center', paddingVertical: 28, gap: 10 }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textPrimary }}>
                Nenhum concurso encontrado
              </Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textSecondary, textAlign: 'center' }}>
                Ajuste a busca ou limpe os filtros para visualizar todos os editais do Radar.
              </Text>
              <Button
                title="Limpar Filtros"
                variant="secondary"
                compact
                fullWidth={false}
                onPress={() => {
                  setQuery('');
                  setStatusFilter('todos');
                }}
              />
            </Card>
          ) : (
            filtered.map((job) => (
            <Card
              key={job.id}
              elevated
              onPress={() => setSelectedJob(job)}
              style={styles.jobCard}
            >
              <View style={styles.jobTop}>
                <Badge
                  label={job.status.toUpperCase()}
                  tone={STATUS_TONE[job.status]}
                  hasDot={job.status === 'publicado'}
                />
                <Badge label={job.banca} tone="brand" />
              </View>
              <Text style={[styles.jobTitle, { color: colors.textPrimary }]}>
                {job.title}
              </Text>
              <Text style={[styles.jobSalary, { color: colors.accentGreen }]}>
                {job.salary} • {job.vacancies}
              </Text>
              <View style={styles.locRow}>
                <MapPin size={13} color={colors.textMuted} />
                <Text style={[styles.locText, { color: colors.textMuted }]}>
                  {job.location} {job.examDate ? `• Prova: ${job.examDate}` : ''}
                </Text>
              </View>
            </Card>
            ))
          )}
        </ScrollView>

        <Modal
          visible={Boolean(selectedJob)}
          animationType="slide"
          transparent
          onRequestClose={() => setSelectedJob(null)}
        >
          <View style={styles.modalBackdrop}>
            <Card elevated hero style={styles.modalCard}>
              <View style={styles.jobTop}>
                <Badge
                  label={selectedJob?.status.toUpperCase() || ''}
                  tone={
                    selectedJob ? STATUS_TONE[selectedJob.status] : 'neutral'
                  }
                />
                <Badge label={selectedJob?.banca || ''} tone="brand" />
              </View>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {selectedJob?.title}
              </Text>
              <Text style={[styles.jobSalary, { color: colors.accentGreen }]}>
                {selectedJob?.salary} • {selectedJob?.vacancies}
              </Text>

              <View
                style={[
                  styles.highlightsBox,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                {selectedJob?.keyHighlights.map((h, i) => (
                  <Text
                    key={i}
                    style={[
                      styles.highlightText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    • {h}
                  </Text>
                ))}
              </View>

              <View style={styles.modalActions}>
                {selectedJob?.officialNoticeUrl ? (
                  <Button
                    title="Portal da Banca"
                    variant="secondary"
                    onPress={() =>
                      WebBrowser.openBrowserAsync(
                        selectedJob.officialNoticeUrl!
                      )
                    }
                    icon={<ExternalLink size={16} color={colors.textPrimary} />}
                  />
                ) : null}
                {selectedJob ? (
                  <Button
                    title="Definir como Meu Concurso Alvo"
                    onPress={() => handleSetAsTarget(selectedJob)}
                    icon={<Target size={16} color="#FFFFFF" />}
                  />
                ) : null}
                <Button
                  title="Fechar"
                  variant="ghost"
                  onPress={() => setSelectedJob(null)}
                />
              </View>
            </Card>
          </View>
        </Modal>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  controls: { padding: 16, paddingBottom: 8, gap: 10 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    paddingVertical: 11,
  },
  chipsRow: { gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
  },
  scroll: { padding: 16, paddingTop: 8, gap: 12, paddingBottom: 32 },
  jobCard: { gap: 8 },
  jobTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  jobTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  jobSalary: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  locText: { fontFamily: fonts.medium, fontSize: fontSize.xs },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: { gap: 12 },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  highlightsBox: {
    padding: 12,
    borderRadius: radius.md,
    gap: 6,
  },
  highlightText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  modalActions: { gap: 8, marginTop: 4 },
});
