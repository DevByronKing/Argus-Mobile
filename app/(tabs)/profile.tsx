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
  Download,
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
  UserCheck,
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
import {
  flashcardMatchesExam,
  getExamFamily,
  getExamShortLabel,
  mistakeMatchesExam,
} from '@/lib/examScope';
import { getGuardianById } from '@/lib/guardians';
import {
  DEFAULT_NOTIFICATION_PREFS,
  type NotificationPrefs,
} from '@/lib/notificationCatalog';
import { sanitizeWarName } from '@/lib/onboardingCatalog';
import { toLocalDateKey } from '@/lib/studyStreak';
import type { StudentGender } from '@/lib/types';
import { LEGAL_URLS } from '@/services/api';
import { appUpdatesService } from '@/services/appUpdates';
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

const GENDER_OPTIONS: { id: StudentGender; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'outro', label: 'Outro' },
  { id: 'prefiro_nao_informar', label: 'Prefiro não informar' },
];

const HOUR_OPTIONS = [7, 12, 19, 21] as const;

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

  const activeExam = useStudyStore((s) => s.activeExam);
  const metrics = useStudyStore((s) => s.metrics);
  const mistakes = useStudyStore((s) => s.mistakes);
  const flashcards = useStudyStore((s) => s.flashcards);
  const studyCycleMethod = useStudyStore(
    (s) => s.studyCycleMethod || 'ciclo_meirelles'
  );
  const notificationPrefs = useStudyStore(
    (s) => s.notificationPrefs || DEFAULT_NOTIFICATION_PREFS
  );
  const updateNotificationPrefs = useStudyStore(
    (s) => s.updateNotificationPrefs
  );
  const hapticsEnabled = useStudyStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useStudyStore((s) => s.setHapticsEnabled);
  const biometricLockEnabled = useStudyStore((s) => s.biometricLockEnabled);
  const setBiometricLock = useStudyStore((s) => s.setBiometricLock);
  const lastCloudSyncAt = useStudyStore((s) => s.lastCloudSyncAt);
  const setLastCloudSyncAt = useStudyStore((s) => s.setLastCloudSyncAt);

  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);

  const [onlineStatus, setOnlineStatus] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [testingNotif, setTestingNotif] = useState<boolean>(false);
  const [syncNote, setSyncNote] = useState<string>('');
  const [checkingUpdate, setCheckingUpdate] = useState<boolean>(false);
  const [updateReadyToApply, setUpdateReadyToApply] = useState<boolean>(false);
  const [updateNotice, setUpdateNotice] = useState<string>('');
  const [prefNotice, setPrefNotice] = useState<string | null>(null);
  const updateInfo = useMemo(
    () => appUpdatesService.getUpdateRuntimeInfo(),
    []
  );
  const [logoutModalOpen, setLogoutModalOpen] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState<string>('');
  const [deleteReason, setDeleteReason] = useState<string>('');
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [editProfileOpen, setEditProfileOpen] = useState<boolean>(false);
  const [editName, setEditName] = useState<string>('');
  const [editWarName, setEditWarName] = useState<string>('');
  const [editAge, setEditAge] = useState<string>('');
  const [editGender, setEditGender] = useState<StudentGender | undefined>(
    undefined
  );
  const [editError, setEditError] = useState<string | null>(null);

  const guardian = useMemo(
    () => getGuardianById(profile.guardianAnimalId),
    [profile.guardianAnimalId]
  );

  const openEditProfileModal = () => {
    haptics.tapLight();
    setEditName(profile.name === 'Concurseiro(a)' ? '' : profile.name || '');
    setEditWarName(profile.warName || '');
    setEditAge(typeof profile.age === 'number' && profile.age > 0 ? String(profile.age) : '');
    setEditGender(profile.gender);
    setEditError(null);
    setEditProfileOpen(true);
  };

  const handleSaveProfileData = () => {
    const cleanName = editName.trim();
    const parsedAge = Number(editAge);
    if (cleanName.length < 2) {
      setEditError('Informe seu nome (mínimo de 2 caracteres).');
      return;
    }
    if (
      editAge.trim().length > 0 &&
      (!Number.isInteger(parsedAge) || parsedAge < 14 || parsedAge > 99)
    ) {
      setEditError('Informe uma idade válida entre 14 e 99 anos.');
      return;
    }
    updateProfile({
      name: cleanName,
      warName: sanitizeWarName(editWarName).trim() || cleanName.split(' ')[0],
      age:
        editAge.trim().length > 0 && Number.isInteger(parsedAge)
          ? parsedAge
          : undefined,
      gender: editGender,
    });
    haptics.notifySuccess();
    setEditProfileOpen(false);
  };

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

  const handleCheckForUpdates = async () => {
    setCheckingUpdate(true);
    haptics.tapLight();
    try {
      const res = await appUpdatesService.checkAndDownloadUpdate({ force: true });
      setUpdateNotice(res.message);
      if (res.status === 'downloaded') {
        setUpdateReadyToApply(true);
        haptics.notifySuccess();
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleApplyAppUpdate = async () => {
    haptics.tapMedium();
    await appUpdatesService.applyDownloadedUpdate();
  };

  const applyNotificationPrefs = async (partial: Partial<NotificationPrefs>) => {
    haptics.tapLight();
    setPrefNotice(null);
    const nextPrefs: NotificationPrefs = {
      ...notificationPrefs,
      ...partial,
    };
    updateNotificationPrefs(partial);

    if (!nextPrefs.enabled) {
      await notificationsService.cancelReminders();
      setPrefNotice('Notificações desativadas neste aparelho.');
      return;
    }

    if (Platform.OS === 'web') {
      setPrefNotice(
        `Preferências salvas (${nextPrefs.preferredHour}h)! No app Android/iOS os alertas são agendados automaticamente.`
      );
      return;
    }

    const dueFlashcardsCount = flashcards.filter(
      (c) =>
        flashcardMatchesExam(c, activeExam) &&
        new Date(c.nextReviewDate).getTime() <= Date.now()
    ).length;
    const pendingMistakesCount = mistakes.filter(
      (m) => !m.isOvercome && mistakeMatchesExam(m, activeExam)
    ).length;
    const res = await notificationsService.syncAllNotifications({
      prefs: nextPrefs,
      studentName: profile.name,
      activeExam,
      dueFlashcardsCount,
      pendingMistakesCount,
      streakDays: metrics.streakDays || 0,
      studiedToday: metrics.lastActiveDate === toLocalDateKey(),
    });
    if (!res.ok) {
      setPrefNotice(
        'Permissão de notificações negada nas configurações do aparelho.'
      );
      if (partial.enabled === true) {
        Alert.alert(
          'Lembretes indisponíveis',
          'Permita notificações nas configurações do sistema para ativar os alertas do Argus.'
        );
        updateNotificationPrefs({ enabled: false });
      }
      return;
    }
    setPrefNotice(
      `${res.scheduledCount} alerta(s) inteligente(s) agendado(s) para ${examLabel}.`
    );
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
                {activeExam.title} ({activeExam.banca}) • {profile.dailyHoursGoal}h/dia
              </Text>
            </View>

            <GuardianCinematicStage
              guardian={guardian}
              isRecommended={true}
              targetBanca={activeExam.banca}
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

          {/* Meus Dados Pessoais */}
          <Card elevated style={styles.planCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <UserCheck size={19} color={colors.accentPrimary} />
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Meus Dados
                </Text>
              </View>
              <Button
                title="Editar Meus Dados"
                variant="secondary"
                compact
                fullWidth={false}
                onPress={openEditProfileModal}
              />
            </View>
            <View style={styles.profileDataGrid}>
              <View style={styles.profileDataItem}>
                <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                  Nome
                </Text>
                <Text
                  style={[styles.settingTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {profile.name || 'Não informado'}
                </Text>
              </View>
              <View style={styles.profileDataItem}>
                <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                  Nome de Guerra
                </Text>
                <Text
                  style={[styles.settingTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {profile.warName || 'Não informado'}
                </Text>
              </View>
              <View style={styles.profileDataItem}>
                <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                  Idade
                </Text>
                <Text
                  style={[styles.settingTitle, { color: colors.textPrimary }]}
                >
                  {profile.age ? `${profile.age} anos` : 'Não informada'}
                </Text>
              </View>
              <View style={styles.profileDataItem}>
                <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                  Gênero
                </Text>
                <Text
                  style={[styles.settingTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {GENDER_OPTIONS.find((g) => g.id === profile.gender)?.label ||
                    'Não informado'}
                </Text>
              </View>
            </View>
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

          {/* Atualizações do App (OTA) */}
          <Card elevated style={styles.planCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Download size={19} color={colors.accentPrimary} />
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Atualizações do App (OTA)
                </Text>
              </View>
              <Badge
                label={
                  updateInfo.isEnabled
                    ? updateInfo.channel?.toUpperCase() || 'OTA ATIVO'
                    : 'LOCAL'
                }
                tone={updateInfo.isEnabled ? 'green' : 'amber'}
                hasDot
              />
            </View>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>
              {`Versão ${updateInfo.appVersion}${updateInfo.channel ? ` • Canal ${updateInfo.channel}` : ''}${updateInfo.updateId ? ` • Build ${updateInfo.updateId.slice(0, 8)}` : ''}`}
            </Text>
            <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
              {updateNotice ||
                (updateInfo.isEnabled
                  ? 'Atualizações automáticas ativadas: correções e melhorias chegam direto ao abrir o app, sem reinstalar o APK.'
                  : 'As atualizações automáticas funcionam nos builds instalados (APK Preview ou Loja).')}
            </Text>
            <View style={styles.planActions}>
              <Button
                title="Verificar Atualizações"
                variant="secondary"
                compact
                fullWidth={false}
                loading={checkingUpdate}
                onPress={handleCheckForUpdates}
                icon={<RefreshCw size={14} color={colors.textPrimary} />}
              />
              {updateReadyToApply ? (
                <Button
                  title="Reiniciar e Aplicar"
                  compact
                  fullWidth={false}
                  onPress={handleApplyAppUpdate}
                  icon={<Download size={14} color="#FFFFFF" />}
                />
              ) : null}
            </View>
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

          {/* Preferências Nativas: Central de Notificações + Biometria */}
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
                    Central de Notificações ({examLabel})
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textMuted }]}
                  >
                    Alertas inteligentes personalizados para o seu edital ativo
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationPrefs.enabled}
                onValueChange={(val) => applyNotificationPrefs({ enabled: val })}
                trackColor={{
                  false: colors.borderStrong,
                  true: colors.accentPrimary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {notificationPrefs.enabled ? (
              <View style={{ gap: 10, marginTop: 4 }}>
                <View style={{ gap: 6 }}>
                  <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                    Horário principal do ciclo diário
                  </Text>
                  <View style={styles.hourChipsRow}>
                    {HOUR_OPTIONS.map((hour) => {
                      const active = notificationPrefs.preferredHour === hour;
                      return (
                        <Pressable
                          key={hour}
                          onPress={() =>
                            applyNotificationPrefs({ preferredHour: hour })
                          }
                          style={[
                            styles.hourChip,
                            {
                              backgroundColor: active
                                ? colors.accentPrimary
                                : colors.bgElevated,
                              borderColor: active
                                ? colors.accentPrimary
                                : colors.borderStrong,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.hourChipText,
                              {
                                color: active ? '#FFFFFF' : colors.textSecondary,
                              },
                            ]}
                          >
                            {String(hour).padStart(2, '0')}:00
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {(
                  [
                    {
                      key: 'studyCycle',
                      label: `Ciclo diário (${String(notificationPrefs.preferredHour).padStart(2, '0')}:00)`,
                      sub: `Bloco do dia focado em ${examLabel}`,
                    },
                    {
                      key: 'flashcardsSm2',
                      label: 'Flashcards SM-2',
                      sub: 'Lembrete diário para revisão espaçada',
                    },
                    {
                      key: 'streakProtection',
                      label: 'Proteção de Constância (21:00)',
                      sub: 'Aviso noturno para não quebrar sua sequência',
                    },
                    {
                      key: 'revancheMistakes',
                      label: 'Modo Revanche semanal',
                      sub: 'Quarta-feira às 18:30 para zerar erros pendentes',
                    },
                    {
                      key: 'weekendMock',
                      label: 'Simulado & Discursiva',
                      sub: 'Sábado às 09:30 para treino cronometrado',
                    },
                    ...(examFamily === 'prf'
                      ? [
                          {
                            key: 'tafPrf' as const,
                            label: 'Treino TAF PRF',
                            sub: 'Terça e quinta às 07:30 (exclusivo PRF)',
                          },
                        ]
                      : []),
                    {
                      key: 'reengagement',
                      label: 'Reengajamento (48h e 96h)',
                      sub: 'Lembrete se ficar dois ou quatro dias sem abrir',
                    },
                    {
                      key: 'examCountdown',
                      label: 'Contagem Regressiva da Prova',
                      sub: 'Marcos de 60, 30, 14, 7 e 1 dia antes do exame',
                    },
                  ] as const
                ).map((item) => (
                  <View key={item.key} style={styles.notifCatRow}>
                    <View style={styles.flex1}>
                      <Text
                        style={[
                          styles.notifCatLabel,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        style={[styles.notifCatSub, { color: colors.textMuted }]}
                      >
                        {item.sub}
                      </Text>
                    </View>
                    <Switch
                      value={Boolean(notificationPrefs[item.key])}
                      onValueChange={(val) =>
                        applyNotificationPrefs({ [item.key]: val })
                      }
                      trackColor={{
                        false: colors.borderStrong,
                        true: colors.accentPrimary,
                      }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                ))}
              </View>
            ) : null}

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

        <Modal
          visible={editProfileOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setEditProfileOpen(false)}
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
                  <UserCheck size={20} color={colors.accentPrimary} />
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: colors.textPrimary, fontSize: fontSize.lg },
                    ]}
                  >
                    Editar Meus Dados
                  </Text>
                </View>

                <InputField
                  label="Nome completo *"
                  placeholder="Ex: Ana Paula"
                  value={editName}
                  onChangeText={(txt) => {
                    setEditName(txt);
                    if (editError) setEditError(null);
                  }}
                />
                <InputField
                  label="Nome de guerra (opcional)"
                  placeholder="Ex: Ana"
                  value={editWarName}
                  onChangeText={(txt) => setEditWarName(sanitizeWarName(txt))}
                />
                <InputField
                  label="Idade"
                  placeholder="Ex: 26"
                  keyboardType="number-pad"
                  maxLength={2}
                  value={editAge}
                  onChangeText={(txt) => {
                    setEditAge(txt.replace(/[^0-9]/g, '').slice(0, 2));
                    if (editError) setEditError(null);
                  }}
                />
                <View style={{ gap: 6 }}>
                  <Text style={[styles.settingSub, { color: colors.textMuted }]}>
                    Gênero
                  </Text>
                  <View style={styles.genderChipsRow}>
                    {GENDER_OPTIONS.map((opt) => {
                      const active = editGender === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => {
                            haptics.tapLight();
                            setEditGender(opt.id);
                          }}
                          style={[
                            styles.hourChip,
                            {
                              backgroundColor: active
                                ? colors.accentPrimary
                                : colors.bgElevated,
                              borderColor: active
                                ? colors.accentPrimary
                                : colors.borderStrong,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.hourChipText,
                              {
                                color: active ? '#FFFFFF' : colors.textSecondary,
                              },
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {editError ? (
                  <Text
                    style={[
                      styles.deleteErrorText,
                      { color: colors.accentRed },
                    ]}
                  >
                    {editError}
                  </Text>
                ) : null}

                <View style={styles.modalActions}>
                  <Button
                    title="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    compact
                    onPress={() => setEditProfileOpen(false)}
                  />
                  <Button
                    title="Salvar Dados"
                    fullWidth={false}
                    compact
                    onPress={handleSaveProfileData}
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
  profileDataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  profileDataItem: {
    width: '47%',
    gap: 2,
  },
  hourChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genderChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hourChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  hourChipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  notifCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 2,
  },
  notifCatLabel: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  notifCatSub: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
  },
});
