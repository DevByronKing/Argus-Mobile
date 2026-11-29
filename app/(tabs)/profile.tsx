import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  Bell,
  ChevronRight,
  Cloud,
  Crown,
  Fingerprint,
  HelpCircle,
  LogOut,
  Moon,
  Radar,
  RefreshCw,
  SlidersHorizontal,
  Sun,
  Trophy,
  Vibrate,
  WifiOff,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getGuardianById } from '@/lib/guardians';
import { biometricsService } from '@/services/biometrics';
import { haptics } from '@/services/haptics';
import { notificationsService } from '@/services/notifications';
import { supabaseSyncService } from '@/services/supabaseSync';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  GUARDIAN_GRADIENTS,
  fonts,
  fontSize,
  radius,
  useAppTheme,
} from '@/theme/tokens';

export default function ProfileTab() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useAppTheme();

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.studentProfile);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const isRefreshingSession = useAuthStore((s) => s.isRefreshingSession);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const logout = useAuthStore((s) => s.logout);

  const metrics = useStudyStore((s) => s.metrics);
  const mistakes = useStudyStore((s) => s.mistakes);
  const flashcards = useStudyStore((s) => s.flashcards);
  const studyCycleMethod = useStudyStore(
    (s) => s.studyCycleMethod || 'ciclo_meirelles'
  );
  const dailyReminderEnabled = useStudyStore((s) => s.dailyReminderEnabled);
  const setDailyReminder = useStudyStore((s) => s.setDailyReminder);
  const hapticsEnabled = useStudyStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useStudyStore((s) => s.setHapticsEnabled);
  const biometricLockEnabled = useStudyStore((s) => s.biometricLockEnabled);
  const setBiometricLock = useStudyStore((s) => s.setBiometricLock);
  const lastCloudSyncAt = useStudyStore((s) => s.lastCloudSyncAt);
  const setLastCloudSyncAt = useStudyStore((s) => s.setLastCloudSyncAt);

  const [onlineStatus, setOnlineStatus] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [testingNotif, setTestingNotif] = useState<boolean>(false);
  const [syncNote, setSyncNote] = useState<string>('');
  const [prefNotice, setPrefNotice] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState<boolean>(false);

  const guardian = useMemo(
    () => getGuardianById(profile.guardianAnimalId),
    [profile.guardianAnimalId]
  );

  useEffect(() => {
    supabaseSyncService
      .checkConnectivity()
      .then(setOnlineStatus)
      .catch(() => setOnlineStatus(false));
  }, []);

  const handleCloudSync = async () => {
    setSyncing(true);
    haptics.tapLight();
    try {
      const summary = await supabaseSyncService.syncAll({
        userId: user?.id,
        profile,
        metrics,
        mistakes,
        flashcards,
        studyCycleMethod,
      });
      setOnlineStatus(summary.online);
      setLastCloudSyncAt(summary.syncedAt);
      setSyncNote(summary.note);
      haptics.notifySuccess();
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleReminder = async (value: boolean) => {
    haptics.tapLight();
    setPrefNotice(null);
    if (value) {
      if (Platform.OS === 'web') {
        setDailyReminder(true, 19);
        setPrefNotice(
          'Preferência de lembrete (19:00) salva! No app nativo iOS/Android a notificação diária dispara automaticamente.'
        );
        return;
      }
      const scheduled = await notificationsService.scheduleDailyStudyReminder(
        19,
        0
      );
      if (!scheduled) {
        setPrefNotice(
          'Permissão de notificações negada nas configurações do aparelho.'
        );
        Alert.alert(
          'Lembrete indisponível',
          'Permita notificações nas configurações do sistema para ativar o lembrete diário.'
        );
        setDailyReminder(false, 19);
        return;
      }
      setDailyReminder(true, 19);
      return;
    }
    await notificationsService.cancelReminders();
    setDailyReminder(false, 19);
  };

  const handleTestNotification = async () => {
    haptics.tapLight();
    setPrefNotice(null);
    setTestingNotif(true);
    try {
      const res = await notificationsService.sendTestNotification(5);
      if (res.ok) {
        setPrefNotice(
          'Notificação de teste agendada para daqui a 5 segundos! Deixe o celular ligado ou minimize o app para ver o banner.'
        );
      } else {
        setPrefNotice(
          res.reason || 'Não foi possível disparar a notificação de teste.'
        );
      }
    } finally {
      setTestingNotif(false);
    }
  };

  const handleToggleBiometric = async (value: boolean) => {
    haptics.tapLight();
    setPrefNotice(null);
    if (value) {
      const supported = await biometricsService.isSupported();
      if (!supported) {
        const msg =
          Platform.OS === 'web'
            ? 'Bloqueio por Face ID / Biometria é exclusivo dos dispositivos nativos iOS e Android.'
            : 'Este aparelho não possui Face ID ou impressão digital cadastrada.';
        setPrefNotice(msg);
        if (Platform.OS !== 'web') {
          Alert.alert('Biometria indisponível', msg);
        }
        setBiometricLock(false);
        return;
      }
      const verified = await biometricsService.authenticate(
        'Confirme sua biometria para ativar a proteção'
      );
      if (verified) {
        setBiometricLock(true);
        haptics.notifySuccess();
      }
      return;
    }
    setBiometricLock(false);
  };

  const handleLogout = () => {
    haptics.tapMedium();
    setLogoutModalOpen(true);
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title="Perfil & Passaporte"
          subtitle={user?.email || profile.email || 'Modo Visitante'}
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Passaporte Cognitivo Dark Island */}
          <Card
            hero
            variant="passport"
            gradientColors={GUARDIAN_GRADIENTS[guardian.id]}
            style={styles.guardianCard}
          >
            <View style={styles.guardianRow}>
              <Image source={guardian.image} style={styles.avatar} />
              <View style={styles.flex1}>
                <Badge label={guardian.archetype} tone="onDark" hasDot />
                <Text style={styles.warName}>
                  {guardian.emoji} {profile.warName || profile.name}
                </Text>
                <Text style={styles.guardianName}>{guardian.name}</Text>
              </View>
            </View>
            <Text style={styles.motto}>{guardian.motto}</Text>
            <Text style={styles.targetMeta}>
              Meta: {profile.targetExamTitle} ({profile.targetBanca || 'FGV'}) •{' '}
              {profile.dailyHoursGoal}h/dia
            </Text>
            <Button
              title="Reconfigurar Guardião e Edital"
              variant="secondary"
              compact
              onPress={() => router.push('/onboarding')}
              icon={<SlidersHorizontal size={15} color={colors.textPrimary} />}
            />
          </Card>

          {/* Seletor Explícito de Aparência (Modo Claro Editorial vs Modo Escuro Obsidian) */}
          <Card elevated style={styles.themeCard}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Aparência do Sistema (Paridade Argus Web)
            </Text>
            <View style={styles.themeSwitchRow}>
              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setTheme('light');
                }}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: !isDark
                      ? colors.accentPrimarySoft
                      : colors.bgElevated,
                    borderColor: !isDark
                      ? colors.accentPrimary
                      : colors.borderSubtle,
                  },
                ]}
              >
                <Sun
                  size={16}
                  color={!isDark ? colors.accentPrimary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.themeOptionLabel,
                    {
                      color: !isDark
                        ? colors.accentPrimary
                        : colors.textSecondary,
                    },
                  ]}
                >
                  Claro Editorial
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setTheme('dark');
                }}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: isDark
                      ? colors.accentPrimarySoft
                      : colors.bgElevated,
                    borderColor: isDark
                      ? colors.accentPrimary
                      : colors.borderSubtle,
                  },
                ]}
              >
                <Moon
                  size={16}
                  color={isDark ? colors.accentPrimary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.themeOptionLabel,
                    {
                      color: isDark
                        ? colors.accentPrimary
                        : colors.textSecondary,
                    },
                  ]}
                >
                  Escuro Obsidian
                </Text>
              </Pressable>
            </View>
          </Card>

          {/* Sincronização Nuvem & Offline-First */}
          <Card elevated style={styles.planCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                {onlineStatus ? (
                  <Cloud size={19} color={colors.accentGreen} />
                ) : (
                  <WifiOff size={19} color={colors.accentAmber} />
                )}
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Sincronização & Cache Offline
                </Text>
              </View>
              <Badge
                label={onlineStatus ? 'ONLINE' : 'MODO OFFLINE'}
                tone={onlineStatus ? 'green' : 'amber'}
                hasDot
              />
            </View>
            <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
              {syncNote ||
                (lastCloudSyncAt
                  ? `Último sync: ${new Date(lastCloudSyncAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • ${flashcards.length} flashcards e ${mistakes.length} erros protegidos.`
                  : `${flashcards.length} flashcards SM-2 e ${mistakes.length} itens do Caderno de Erros salvos localmente.`)}
            </Text>
            <Button
              title="Sincronizar Agora"
              variant="secondary"
              compact
              fullWidth={false}
              loading={syncing}
              onPress={handleCloudSync}
              icon={<RefreshCw size={14} color={colors.textPrimary} />}
            />
          </Card>

          {/* Assinatura */}
          <Card elevated style={styles.planCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Crown
                  size={20}
                  color={
                    hasActivePlan ? colors.accentAmber : colors.accentPrimary
                  }
                />
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Assinatura Argus
                </Text>
              </View>
              <Badge
                label={
                  hasActivePlan
                    ? `${subscriptionTier.toUpperCase()} ATIVO`
                    : 'VISITANTE'
                }
                tone={hasActivePlan ? 'green' : 'amber'}
                hasDot
              />
            </View>

            <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
              {hasActivePlan
                ? 'Seu acesso completo a Diagnóstico IA e Correção de Discursivas está liberado.'
                : 'Assine o Passe R$ 97 ou planos PRO/Elite para desbloquear IA ilimitada e Discursivas.'}
            </Text>

            <View style={styles.planActions}>
              <Button
                title={hasActivePlan ? 'Gerenciar Plano' : 'Ver Planos'}
                compact
                fullWidth={false}
                onPress={() => router.push('/upgrade')}
              />
              <Button
                title="Validar Sessão"
                variant="secondary"
                compact
                fullWidth={false}
                loading={isRefreshingSession}
                onPress={() => refreshSession()}
                icon={<RefreshCw size={14} color={colors.textPrimary} />}
              />
            </View>
          </Card>

          {/* Preferências Nativas: Lembretes + Biometria */}
          <Card elevated style={styles.settingCard}>
            <View style={styles.rowBetween}>
              <View style={[styles.rowGap, styles.flex1]}>
                <Bell size={18} color={colors.accentPrimary} />
                <View style={styles.flex1}>
                  <Text
                    style={[
                      styles.settingTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Lembrete Diário (19:00)
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textMuted }]}
                  >
                    Notificação local para manter sua ofensiva e flashcards
                  </Text>
                </View>
              </View>
              <Switch
                value={dailyReminderEnabled}
                onValueChange={handleToggleReminder}
                trackColor={{
                  false: colors.borderStrong,
                  true: colors.accentPrimary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={{ marginTop: 8 }}>
              <Button
                title="Testar Notificação (5s)"
                variant="secondary"
                compact
                fullWidth={false}
                loading={testingNotif}
                onPress={handleTestNotification}
                icon={<Bell size={14} color={colors.accentPrimary} />}
              />
            </View>

            <View
              style={[
                styles.divider,
                { backgroundColor: colors.borderSubtle },
              ]}
            />

            <View style={styles.rowBetween}>
              <View style={[styles.rowGap, styles.flex1]}>
                <Vibrate size={18} color={colors.accentAmber} />
                <View style={styles.flex1}>
                  <Text
                    style={[
                      styles.settingTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Feedback Tátil (Vibração)
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textMuted }]}
                  >
                    Desativado por padrão para evitar vibração constante ao tocar
                  </Text>
                </View>
              </View>
              <Switch
                value={hapticsEnabled}
                onValueChange={(val) => {
                  setHapticsEnabled(val);
                  if (val) haptics.tapMedium();
                }}
                trackColor={{
                  false: colors.borderStrong,
                  true: colors.accentPrimary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.divider,
                { backgroundColor: colors.borderSubtle },
              ]}
            />

            <View style={styles.rowBetween}>
              <View style={[styles.rowGap, styles.flex1]}>
                <Fingerprint size={18} color={colors.accentGreen} />
                <View style={styles.flex1}>
                  <Text
                    style={[
                      styles.settingTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Bloqueio por Biometria
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textMuted }]}
                  >
                    Exigir Face ID ou digital ao retornar ao app
                  </Text>
                </View>
              </View>
              <Switch
                value={biometricLockEnabled}
                onValueChange={handleToggleBiometric}
                trackColor={{
                  false: colors.borderStrong,
                  true: colors.accentGreen,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {prefNotice ? (
              <View
                style={[
                  styles.prefNoticeBox,
                  { backgroundColor: colors.accentPrimarySoft },
                ]}
              >
                <Text
                  style={[
                    styles.prefNoticeText,
                    { color: colors.accentPrimary },
                  ]}
                >
                  {prefNotice}
                </Text>
              </View>
            ) : null}
          </Card>

          <View style={styles.menuGap}>
            <Card
              onPress={() => router.push('/achievements')}
              style={styles.menuRow}
            >
              <View style={styles.rowBetween}>
                <View style={styles.rowGap}>
                  <Trophy size={19} color={colors.accentAmber} />
                  <Text
                    style={[styles.menuText, { color: colors.textPrimary }]}
                  >
                    Conquistas & Patente XP
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </Card>

            <Card
              onPress={() => router.push('/analytics')}
              style={styles.menuRow}
            >
              <View style={styles.rowBetween}>
                <View style={styles.rowGap}>
                  <Activity size={19} color={colors.accentPrimary} />
                  <Text
                    style={[styles.menuText, { color: colors.textPrimary }]}
                  >
                    Meu Desempenho & Psicometria
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </Card>

            <Card onPress={() => router.push('/radar')} style={styles.menuRow}>
              <View style={styles.rowBetween}>
                <View style={styles.rowGap}>
                  <Radar size={19} color={colors.accentIndigo} />
                  <Text
                    style={[styles.menuText, { color: colors.textPrimary }]}
                  >
                    Radar de Concursos Abertos
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </Card>

            <Card
              onPress={() => router.push('/support')}
              style={styles.menuRow}
            >
              <View style={styles.rowBetween}>
                <View style={styles.rowGap}>
                  <HelpCircle size={19} color={colors.accentCyan} />
                  <Text
                    style={[styles.menuText, { color: colors.textPrimary }]}
                  >
                    Central de Ajuda & Suporte
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </Card>
          </View>

          <Button
            title="Encerrar Sessão"
            variant="danger"
            onPress={handleLogout}
            icon={<LogOut size={17} color={colors.accentRed} />}
          />
        </ScrollView>

        <Modal visible={logoutModalOpen} animationType="fade" transparent>
          <View style={styles.modalBackdrop}>
            <Card elevated hero style={styles.modalCard}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary, fontSize: fontSize.lg }]}>
                Encerrar Sessão
              </Text>
              <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
                Deseja desconectar sua conta deste dispositivo? Seus flashcards e erros locais permanecerão salvos.
              </Text>
              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  variant="secondary"
                  fullWidth={false}
                  compact
                  onPress={() => setLogoutModalOpen(false)}
                />
                <Button
                  title="Sair da Conta"
                  variant="danger"
                  fullWidth={false}
                  compact
                  onPress={async () => {
                    setLogoutModalOpen(false);
                    await logout();
                    router.replace('/(auth)/login');
                  }}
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
  scroll: { padding: 16, gap: 14, paddingBottom: 24 },
  guardianCard: { gap: 12 },
  guardianRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 66,
    height: 66,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  flex1: { flex: 1, gap: 3 },
  warName: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: '800',
    marginTop: 4,
  },
  guardianName: {
    fontFamily: fonts.medium,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
  },
  motto: {
    fontFamily: fonts.medium,
    color: '#F1F5F9',
    fontSize: fontSize.sm,
    fontStyle: 'italic',
  },
  targetMeta: {
    fontFamily: fonts.bold,
    color: '#BAE6FD',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  themeCard: { gap: 10 },
  themeSwitchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  themeOptionLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  planCard: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  planDesc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 19,
  },
  planActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  settingCard: { paddingVertical: 14, gap: 12 },
  divider: {
    height: 1,
    width: '100%',
  },
  settingTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  settingSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
  menuGap: { gap: 8 },
  menuRow: { paddingVertical: 14 },
  menuText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  prefNoticeBox: {
    padding: 10,
    borderRadius: radius.md,
  },
  prefNoticeText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: { gap: 12 },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});
