import { getExamFamily, getExamShortLabel } from './examScope.ts';
import type { ExamNotice } from './types';

export interface NotificationPrefs {
  enabled: boolean;
  preferredHour: number;
  studyCycle: boolean;
  flashcardsSm2: boolean;
  streakProtection: boolean;
  revancheMistakes: boolean;
  weekendMock: boolean;
  tafPrf: boolean;
  reengagement: boolean;
  examCountdown: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  preferredHour: 19,
  studyCycle: true,
  flashcardsSm2: true,
  streakProtection: true,
  revancheMistakes: true,
  weekendMock: true,
  tafPrf: true,
  reengagement: true,
  examCountdown: true,
};

export type PlannedNotification =
  | {
      id: string;
      kind: 'daily';
      hour: number;
      minute: number;
      title: string;
      body: string;
    }
  | {
      id: string;
      kind: 'weekly';
      weekday: number; // 1 = domingo ... 7 = sábado (padrão Expo)
      hour: number;
      minute: number;
      title: string;
      body: string;
    }
  | {
      id: string;
      kind: 'interval';
      seconds: number;
      title: string;
      body: string;
    }
  | {
      id: string;
      kind: 'date';
      dateIso: string;
      title: string;
      body: string;
    };

export function buildNotificationPlan(ctx: {
  prefs: NotificationPrefs;
  studentName?: string;
  activeExam: ExamNotice;
  dueFlashcardsCount: number;
  pendingMistakesCount: number;
  streakDays: number;
  studiedToday: boolean;
  now?: Date;
}): PlannedNotification[] {
  const { prefs, activeExam } = ctx;
  if (!prefs.enabled) return [];

  const firstName = (ctx.studentName || '').trim().split(/\s+/)[0] || '';
  const greet = firstName ? `${firstName}, ` : '';
  const examLabel = getExamShortLabel(activeExam);
  const family = getExamFamily(activeExam);
  const now = ctx.now || new Date();
  const plan: PlannedNotification[] = [];

  // 1. Ciclo diário no horário escolhido
  if (prefs.studyCycle) {
    plan.push({
      id: 'daily-cycle',
      kind: 'daily',
      hour: Math.min(22, Math.max(6, Math.round(prefs.preferredHour || 19))),
      minute: 0,
      title: `Argus • Hora do seu bloco ${examLabel}`,
      body: `${greet}seu plano diário de ${examLabel} (${activeExam.banca}) está pronto. Foco 80/20 hoje!`,
    });
  }

  // 2. Revisão SM-2 (manhã ou tarde se horário principal for cedo)
  if (prefs.flashcardsSm2) {
    const fcHour = prefs.preferredHour < 11 ? 14 : 9;
    plan.push({
      id: 'daily-flashcards',
      kind: 'daily',
      hour: fcHour,
      minute: 0,
      title: `Flashcards SM-2 • ${examLabel}`,
      body:
        ctx.dueFlashcardsCount > 0
          ? `${greet}há ${ctx.dueFlashcardsCount} cartões de ${examLabel} prontos para revisão rápida.`
          : `${greet}faça 5 min de revisão espaçada para blindar sua memória em ${examLabel}.`,
    });
  }

  // 3. Proteção de constância noturna
  if (prefs.streakProtection) {
    plan.push({
      id: 'daily-streak',
      kind: 'daily',
      hour: 21,
      minute: 0,
      title:
        ctx.streakDays > 1
          ? `Proteja sua constância de ${ctx.streakDays} dias!`
          : 'Mantenha sua sequência ativa no Argus',
      body: ctx.studiedToday
        ? `${greet}dia garantido! Que tal fechar mais 3 questões rápidas de ${examLabel}?`
        : `${greet}1 questão ou revisão curta já conta o dia de hoje na sua constância.`,
    });
  }

  // 4. Modo Revanche semanal (Quarta-feira às 18:30)
  if (prefs.revancheMistakes) {
    plan.push({
      id: 'weekly-revanche',
      kind: 'weekly',
      weekday: 4, // Quarta-feira
      hour: 18,
      minute: 30,
      title: `Modo Revanche • ${examLabel}`,
      body:
        ctx.pendingMistakesCount > 0
          ? `${greet}você tem ${ctx.pendingMistakesCount} erro(s) pendente(s) de ${examLabel}. Hora de zerar!`
          : `${greet}revise seus pontos fracos da semana e blinde as pegadinhas da ${activeExam.banca}.`,
    });
  }

  // 5. Simulado & Discursiva de Fim de Semana (Sábado às 09:30)
  if (prefs.weekendMock) {
    plan.push({
      id: 'weekly-mock',
      kind: 'weekly',
      weekday: 7, // Sábado
      hour: 9,
      minute: 30,
      title: `Simulado & Discursiva • ${examLabel}`,
      body: `${greet}manhã de prova! Faça um simulado ${activeExam.banca} cronometrado e envie uma redação.`,
    });
  }

  // 6. Treino TAF (SOMENTE para PRF) — Terça e Quinta 07:30
  if (prefs.tafPrf && family === 'prf') {
    plan.push({
      id: 'weekly-taf-tue',
      kind: 'weekly',
      weekday: 3, // Terça-feira
      hour: 7,
      minute: 30,
      title: 'TAF PRF • Dia de Força & Explosão',
      body: `${greet}treino sugerido: Barra fixa, Impulsão Horizontal e Abdominal. Registre no app!`,
    });
    plan.push({
      id: 'weekly-taf-thu',
      kind: 'weekly',
      weekday: 5, // Quinta-feira
      hour: 7,
      minute: 30,
      title: 'TAF PRF • Corrida 12 min & Shuttle Run',
      body: `${greet}hora de evoluir ritmo e agilidade para garantir média ≥ 3,00 no Anexo III.`,
    });
  }

  // 7. Reengajamento (48h e 96h sem abrir/reagendar)
  if (prefs.reengagement) {
    plan.push({
      id: 'reengage-48h',
      kind: 'interval',
      seconds: 48 * 3600,
      title: `Sentimos sua falta no ${examLabel}!`,
      body: `${greet}bastam 10 minutos hoje para retomar o ritmo rumo à aprovação.`,
    });
    plan.push({
      id: 'reengage-96h',
      kind: 'interval',
      seconds: 96 * 3600,
      title: `Sua vaga no ${examLabel} não espera`,
      body: `${greet}reative seu ciclo com uma bateria curta de questões ${activeExam.banca}.`,
    });
  }

  // 8. Marcos regressivos para a data da prova
  if (prefs.examCountdown && activeExam.examDate) {
    const examMs = new Date(`${activeExam.examDate}T09:00:00Z`).getTime();
    if (Number.isFinite(examMs)) {
      const milestones = [
        { days: 60, msg: 'Faltam 60 dias! Inicie o Aprofundamento e os simulados semanais.' },
        { days: 30, msg: 'Reta de 30 dias! Foque em Revisão Dirigida, Lei Seca e Modo Revanche.' },
        { days: 14, msg: 'Faltam 14 dias! Consolide os flashcards SM-2 e treine discursivas.' },
        { days: 7, msg: 'Última semana! Revisão leve dos mnemônicos e atenção ao horário da prova.' },
        { days: 1, msg: 'É amanhã! Separe documento, caneta transparente e descanse bem hoje.' },
      ];
      for (const m of milestones) {
        const triggerMs = examMs - m.days * 86_400_000;
        if (triggerMs > now.getTime() + 60_000) {
          plan.push({
            id: `countdown-${m.days}d`,
            kind: 'date',
            dateIso: new Date(triggerMs).toISOString(),
            title: `Contagem Regressiva • ${examLabel} (${m.days}d)`,
            body: `${greet}${m.msg}`,
          });
        }
      }
    }
  }

  return plan;
}
