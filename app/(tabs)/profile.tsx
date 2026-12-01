import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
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
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  Bell,
  ChevronRight,
  Cloud,
  Crown,
  ExternalLink,
  FileText,
  Fingerprint,
  HelpCircle,
  LogOut,
  Moon,
  Radar,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  Trophy,
  Vibrate,
  WifiOff,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import {
  GuardianCinematicStage,
  GuardianThumbDock,
} from '@/components/GuardianCinematicStage';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getGuardianById } from '@/lib/guardians';
import { LEGAL_URLS } from '@/services/api';
import { biometricsService } from '@/services/biometrics';
import { haptics } from '@/services/haptics';
import { notificationsService } from '@/services/notifications';
import { supabaseSyncService } from '@/services/supabaseSync';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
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
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const isRefreshingSession = useAuthStore((s) => s.isRefreshingSession);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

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
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState<string>('');
  const [deleteReason, setDeleteReason] = useState<string>('');
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  const handleOpenDeleteModal = () => {
    haptics.tapMedium();
    setDeleteConfirmText('');
    setDeleteReason('');
    setDeleteError(null);
    setDeleteModalOpen(true);
  };

  const handleConfirmDeleteAccount = async () => {
    if (deletingAccount) return;
    if (deleteConfirmText.trim().toUpperCase() !== 'EXCLUIR') {
      setDeleteError('Digite EXCLUIR em letras maiúsculas para confirmar.');
      return;
    }

    setDeletingAccount(true);
    setDeleteError(null);
    try {
      const result = await deleteAccount(deleteReason.trim() || undefined);
      haptics.notifySuccess();
      setDeleteModalOpen(false);
      if (Platform.OS !== 'web') {
        Alert.alert(
          result.deletedImmediately
            ? 'Conta excluída'
            : 'Exclusão LGPD solicitada',
          result.message
        );
      }
      router.replace('/(auth)/login');
    } catch (err: any) {
      haptics.notifyError();
      setDeleteError(
        err?.message || 'Não foi possível concluir a exclusão agora.'
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title="Perfil & Passaporte"
          subtitle={user?.email || profile.email || 'Modo Visitante'}
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Passaporte Cognitivo — Palco Cinematográfico Obsidian */}
          <View style={styles.guardianCinematicCard}>
            <View style={styles.guardianCinematicTop}>
              <Badge label="PASSAPORTE COGNITIVO ATIVO" tone="onDark" hasDot />
              <Text style={styles.targetMeta} numberOfLines={1}>
                {profile.targetExamTitle} ({profile.targetBanca || 'FGV'}) • {profile.dailyHoursGoal}h/dia
              </Text>
            </View>

            <GuardianCinematicStage
              guardian={guardian}
              isRecommended={true}
              targetBanca={profile.targetBanca || 'FGV'}
            />

            <GuardianThumbDock
              selectedId={guardian.id}
              recommendedId={guardian.id}
              onSelect={(id) => {
                haptics.tapLight();
                updateProfile({ guardianAnimalId: id });
              }}
            />

            <Button
              title="Reconfigurar Edital Completo"
              variant="secondary"
              compact
              onPress={() => router.push('/onboarding')}
              icon={<SlidersHorizontal size={15} color={colors.textPrimary} />}
            />
          </View>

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

          {/* Privacidade, Legal & Conformidade LGPD */}
          <Card elevated style={styles.legalCard}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Privacidade & Legal (LGPD)
              </Text>
              <Badge label="LGPD" tone="green" />
            </View>

            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Abrir Política de Privacidade"
              onPress={() => {
                haptics.tapLight();
                WebBrowser.openBrowserAsync(LEGAL_URLS.privacy);
              }}
              style={[
                styles.legalRow,
                { borderBottomColor: colors.borderSubtle },
              ]}
            >
              <View style={styles.rowGap}>
                <ShieldCheck size={18} color={colors.accentGreen} />
                <Text style={[styles.menuText, { color: colors.textPrimary }]}>
                  Política de Privacidade
                </Text>
              </View>
              <ExternalLink size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Abrir Termos de Uso"
              onPress={() => {
                haptics.tapLight();
                WebBrowser.openBrowserAsync(LEGAL_URLS.terms);
              }}
              style={styles.legalRowLast}
            >
              <View style={styles.rowGap}>
                <FileText size={18} color={colors.accentPrimary} />
                <Text style={[styles.menuText, { color: colors.textPrimary }]}>
                  Termos de Uso
                </Text>
              </View>
              <ExternalLink size={16} color={colors.textMuted} />
            </Pressable>
          </Card>

          <View style={styles.accountDangerGap}>
            <Button
              title="Encerrar Sessão"
              variant="secondary"
              onPress={handleLogout}
              icon={<LogOut size={17} color={colors.textPrimary} />}
            />

            <Button
              title={
                isAuthenticated
                  ? 'Excluir Minha Conta (LGPD)'
                  : 'Apagar Dados Locais (Visitante)'
              }
              variant="danger"
              onPress={handleOpenDeleteModal}
              icon={<Trash2 size={17} color={colors.accentRed} />}
            />
          </View>
        </ScrollView>

        <Modal
          visible={logoutModalOpen}
          animationType="fade"
          transparent
          onRequestClose={() => setLogoutModalOpen(false)}
        >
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

        <Modal
          visible={deleteModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => {
            if (!deletingAccount) setDeleteModalOpen(false);
          }}
        >
          <KeyboardAvoidingView
            style={styles.modalBackdrop}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView
              contentContainerStyle={styles.modalScroll}
              keyboardShouldPersistTaps="handled"
            >
              <Card elevated hero style={styles.modalCard}>
                <View style={styles.rowGap}>
                  <Trash2 size={20} color={colors.accentRed} />
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.accentRed, fontSize: fontSize.lg },
                    ]}
                  >
                    {isAuthenticated
                      ? 'Excluir Conta Permanentemente'
                      : 'Apagar Dados Locais'}
                  </Text>
                </View>

                <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
                  {isAuthenticated
                    ? 'Esta ação é irreversível. Sua conta Argus, seu perfil, histórico de simulados, flashcards SM-2, caderno de erros e preferências locais serão excluídos conforme a LGPD.'
                    : 'Todos os seus flashcards SM-2, caderno de erros, simulados e preferências armazenados localmente neste aparelho serão apagados.'}
                </Text>

                {deleteError ? (
                  <View
                    style={[
                      styles.deleteErrorBox,
                      { backgroundColor: colors.accentRedSoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.deleteErrorText,
                        { color: colors.accentRed },
                      ]}
                    >
                      {deleteError}
                    </Text>
                  </View>
                ) : null}

                {isAuthenticated ? (
                  <InputField
                    label="Motivo (opcional)"
                    placeholder="Conte-nos como podemos melhorar..."
                    value={deleteReason}
                    onChangeText={setDeleteReason}
                  />
                ) : null}

                <InputField
                  label='Digite "EXCLUIR" para confirmar'
                  placeholder="EXCLUIR"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={deleteConfirmText}
                  onChangeText={(txt) => {
                    setDeleteConfirmText(txt);
                    if (deleteError) setDeleteError(null);
                  }}
                />

                <View style={styles.modalActions}>
                  <Button
                    title="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    compact
                    disabled={deletingAccount}
                    onPress={() => setDeleteModalOpen(false)}
                  />
                  <Button
                    title="Confirmar Exclusão"
                    variant="danger"
                    fullWidth={false}
                    compact
                    loading={deletingAccount}
                    disabled={
                      deleteConfirmText.trim().toUpperCase() !== 'EXCLUIR'
                    }
                    onPress={handleConfirmDeleteAccount}
                  />
                </View>
              </Card>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 24 },
  guardianCinematicCard: {
    backgroundColor: '#080C14',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 16,
    gap: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  guardianCinematicTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  flex1: { flex: 1, gap: 3 },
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
  legalCard: {
    gap: 6,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  legalRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 11,
    paddingBottom: 2,
  },
  accountDangerGap: {
    gap: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  modalCard: { gap: 12 },
  deleteErrorBox: {
    padding: 10,
    borderRadius: radius.md,
  },
  deleteErrorText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});
