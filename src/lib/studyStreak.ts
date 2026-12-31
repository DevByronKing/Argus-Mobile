/**
 * Motor puro de Constância (Streak diário) e Probabilidade Honesta de Aprovação.
 */

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffCalendarDays(fromKey: string, toKey: string): number {
  const parse = (k: string): number | null => {
    const parts = k.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
      return null;
    }
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  };
  const a = parse(fromKey);
  const b = parse(toKey);
  if (a === null || b === null) return 999;
  return Math.round((b - a) / 86_400_000);
}

export function updateStreakOnActivity(
  current: {
    streakDays: number;
    lastActiveDate?: string | null;
    activeDates?: string[];
  },
  now: Date = new Date()
): {
  streakDays: number;
  lastActiveDate: string;
  activeDates: string[];
} {
  const today = toLocalDateKey(now);
  const prevDates = Array.isArray(current.activeDates)
    ? current.activeDates.filter((d) => typeof d === 'string' && d.length === 10)
    : [];
  const nextDatesSet = new Set(prevDates);
  nextDatesSet.add(today);
  const nextDates = Array.from(nextDatesSet).sort().slice(-60);

  const last = current.lastActiveDate || null;
  if (last === today) {
    return {
      streakDays: Math.max(1, current.streakDays || 1),
      lastActiveDate: today,
      activeDates: nextDates,
    };
  }

  if (last) {
    const delta = diffCalendarDays(last, today);
    if (delta === 1) {
      return {
        streakDays: Math.max(1, current.streakDays || 0) + 1,
        lastActiveDate: today,
        activeDates: nextDates,
      };
    }
    if (delta < 0) {
      // Relógio voltou — mantém valor atual sem perder ofensiva
      return {
        streakDays: Math.max(1, current.streakDays || 1),
        lastActiveDate: last,
        activeDates: nextDates,
      };
    }
    // Mais de 1 dia sem registrar atividade -> reinicia em 1
    return {
      streakDays: 1,
      lastActiveDate: today,
      activeDates: nextDates,
    };
  }

  // Migração suave: se usuário já tinha streakDays >= 1 salvo antes do campo lastActiveDate existir
  if (current.streakDays >= 1) {
    return {
      streakDays: current.streakDays,
      lastActiveDate: today,
      activeDates: nextDates,
    };
  }

  return {
    streakDays: 1,
    lastActiveDate: today,
    activeDates: nextDates,
  };
}

export function calculatePassProbability(input: {
  totalAnswered: number;
  globalAccuracy: number;
  mockExamsCount: number;
  averageMockPercentage: number;
  editalMasteryPct: number;
  streakDays: number;
}): number {
  const answered = Math.max(0, input.totalAnswered || 0);
  const mocks = Math.max(0, input.mockExamsCount || 0);
  if (answered === 0 && mocks === 0) return 0;

  const accuracy = Math.min(100, Math.max(0, input.globalAccuracy || 0));
  const mockScore =
    mocks > 0
      ? Math.min(100, Math.max(0, input.averageMockPercentage || 0))
      : accuracy;
  const mastery = Math.min(100, Math.max(0, input.editalMasteryPct || 0));
  const consistency = Math.min(100, Math.max(0, (input.streakDays || 0) * 7));

  const sampleFactor = Math.min(1, (answered + mocks * 15) / 30);
  const composite =
    accuracy * 0.55 + mockScore * 0.2 + mastery * 0.15 + consistency * 0.1;

  return Math.min(98, Math.max(0, Math.round(composite * (0.35 + 0.65 * sampleFactor))));
}
