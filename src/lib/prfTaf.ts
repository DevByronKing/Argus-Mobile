export type TafSex = 'M' | 'F';

export interface TafInput {
  sex: TafSex;
  barraFixa: number; // M: repetições | F: segundos em suspensão
  shuttleRunSeconds: number; // segundos (menor é melhor)
  impulsaoHorizontalMeters: number; // metros
  abdominalReps: number; // repetições em 1 minuto
  corrida12MinMeters: number; // metros em 12 minutos
}

export interface TafTestResult {
  id: 'barra' | 'shuttle' | 'impulsao' | 'abdominal' | 'corrida';
  label: string;
  unitLabel: string;
  value: number;
  score: number; // 0 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5
  passedMinimum: boolean;
  minimumRequiredLabel: string;
  maxScoreLabel: string;
  tip: string;
}

export interface TafEvaluationResult {
  sex: TafSex;
  tests: TafTestResult[];
  averageScore: number;
  totalPoints: number;
  allMinimumsMet: boolean;
  averageMet: boolean;
  approved: boolean;
  verdictTitle: string;
  verdictReason: string;
  weakestTest: TafTestResult;
}

export interface PostExamStage {
  id: string;
  order: number;
  title: string;
  nature: 'Eliminatória' | 'Classificatória' | 'Eliminatória e Classificatória' | 'Administrativa';
  summary: string;
  checklist: { id: string; label: string }[];
}

/**
 * Tabelas oficiais do Anexo III do Edital Concurso PRF nº 1/2021 (Cebraspe)
 * Regra oficial (subitem 2.3): mínimo de 2,00 pts em CADA teste E média >= 3,00.
 */
function scoreBarraFixa(sex: TafSex, value: number): number {
  if (sex === 'M') {
    if (value >= 9) return 5.0;
    if (value >= 8) return 4.5;
    if (value >= 7) return 4.0;
    if (value >= 6) return 3.5;
    if (value >= 5) return 3.0;
    if (value >= 4) return 2.5;
    if (value >= 3) return 2.0;
    return 0;
  }
  if (value >= 28) return 5.0;
  if (value >= 25) return 4.5;
  if (value >= 22) return 4.0;
  if (value >= 19) return 3.5;
  if (value >= 16) return 3.0;
  if (value >= 13) return 2.5;
  if (value >= 10) return 2.0;
  return 0;
}

function scoreShuttleRun(sex: TafSex, seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  if (sex === 'M') {
    if (seconds < 11.0) return 5.0;
    if (seconds < 11.5) return 4.5;
    if (seconds < 12.0) return 4.0;
    if (seconds < 12.5) return 3.5;
    if (seconds < 13.0) return 3.0;
    if (seconds < 13.5) return 2.5;
    if (seconds < 14.0) return 2.0;
    return 0;
  }
  if (seconds < 13.0) return 5.0;
  if (seconds < 13.5) return 4.5;
  if (seconds < 14.0) return 4.0;
  if (seconds < 14.5) return 3.5;
  if (seconds < 15.0) return 3.0;
  if (seconds < 15.5) return 2.5;
  if (seconds < 16.0) return 2.0;
  return 0;
}

function scoreImpulsao(sex: TafSex, meters: number): number {
  if (sex === 'M') {
    if (meters >= 2.31) return 5.0;
    if (meters >= 2.26) return 4.5;
    if (meters >= 2.21) return 4.0;
    if (meters >= 2.16) return 3.5;
    if (meters >= 2.11) return 3.0;
    if (meters >= 2.06) return 2.5;
    if (meters >= 2.01) return 2.0;
    return 0;
  }
  if (meters >= 1.91) return 5.0;
  if (meters >= 1.86) return 4.5;
  if (meters >= 1.81) return 4.0;
  if (meters >= 1.76) return 3.5;
  if (meters >= 1.71) return 3.0;
  if (meters >= 1.66) return 2.5;
  if (meters >= 1.61) return 2.0;
  return 0;
}

function scoreAbdominal(sex: TafSex, reps: number): number {
  if (sex === 'M') {
    if (reps >= 59) return 5.0;
    if (reps >= 55) return 4.5;
    if (reps >= 51) return 4.0;
    if (reps >= 47) return 3.5;
    if (reps >= 43) return 3.0;
    if (reps >= 39) return 2.5;
    if (reps >= 35) return 2.0;
    return 0;
  }
  if (reps >= 46) return 5.0;
  if (reps >= 43) return 4.5;
  if (reps >= 40) return 4.0;
  if (reps >= 37) return 3.5;
  if (reps >= 34) return 3.0;
  if (reps >= 31) return 2.5;
  if (reps >= 28) return 2.0;
  return 0;
}

function scoreCorrida12Min(sex: TafSex, meters: number): number {
  if (sex === 'M') {
    if (meters >= 2901) return 5.0;
    if (meters >= 2801) return 4.5;
    if (meters >= 2701) return 4.0;
    if (meters >= 2601) return 3.5;
    if (meters >= 2501) return 3.0;
    if (meters >= 2401) return 2.5;
    if (meters >= 2301) return 2.0;
    return 0;
  }
  if (meters >= 2601) return 5.0;
  if (meters >= 2501) return 4.5;
  if (meters >= 2401) return 4.0;
  if (meters >= 2301) return 3.5;
  if (meters >= 2201) return 3.0;
  if (meters >= 2101) return 2.5;
  if (meters >= 2001) return 2.0;
  return 0;
}

export function evaluatePrfTaf(input: TafInput): TafEvaluationResult {
  const { sex } = input;
  const barraScore = scoreBarraFixa(sex, input.barraFixa);
  const shuttleScore = scoreShuttleRun(sex, input.shuttleRunSeconds);
  const impulsaoScore = scoreImpulsao(sex, input.impulsaoHorizontalMeters);
  const abdominalScore = scoreAbdominal(sex, input.abdominalReps);
  const corridaScore = scoreCorrida12Min(sex, input.corrida12MinMeters);

  const tests: TafTestResult[] = [
    {
      id: 'barra',
      label: sex === 'M' ? 'Barra Fixa (Dinâmica)' : 'Barra Fixa (Isometria)',
      unitLabel: sex === 'M' ? 'reps' : 'seg',
      value: input.barraFixa,
      score: barraScore,
      passedMinimum: barraScore >= 2.0,
      minimumRequiredLabel: sex === 'M' ? '3 reps' : '10 seg',
      maxScoreLabel: sex === 'M' ? '≥ 9 reps' : '≥ 28 seg',
      tip:
        sex === 'M'
          ? 'Treine 3x/semana com excêntricas lentas, australiana e séries de 50% do máximo sem balanço.'
          : 'Priorize holds isométricos em bloco (3–5 séries de 70% do seu tempo máximo) com queixo acima da barra.',
    },
    {
      id: 'shuttle',
      label: 'Shuttle Run (Ir e Vir 9,14m)',
      unitLabel: 'seg',
      value: input.shuttleRunSeconds,
      score: shuttleScore,
      passedMinimum: shuttleScore >= 2.0,
      minimumRequiredLabel: sex === 'M' ? '< 14,00 s' : '< 16,00 s',
      maxScoreLabel: sex === 'M' ? '< 11,00 s' : '< 13,00 s',
      tip: 'Pratique freada baixa, troca rápida dos blocos sem escorregar e arranque explosivo nos 3 primeiros passos.',
    },
    {
      id: 'impulsao',
      label: 'Impulsão Horizontal',
      unitLabel: 'm',
      value: input.impulsaoHorizontalMeters,
      score: impulsaoScore,
      passedMinimum: impulsaoScore >= 2.0,
      minimumRequiredLabel: sex === 'M' ? '2,01 m' : '1,61 m',
      maxScoreLabel: sex === 'M' ? '≥ 2,31 m' : '≥ 1,91 m',
      tip: 'Combine força de membros inferiores (agachamento/levantamento) com pliometria e balanço coordenado dos braços.',
    },
    {
      id: 'abdominal',
      label: 'Abdominal (1 minuto)',
      unitLabel: 'reps',
      value: input.abdominalReps,
      score: abdominalScore,
      passedMinimum: abdominalScore >= 2.0,
      minimumRequiredLabel: sex === 'M' ? '35 reps' : '28 reps',
      maxScoreLabel: sex === 'M' ? '≥ 59 reps' : '≥ 46 reps',
      tip: 'Mantenha as mãos sempre nos ombros (perder o contato invalida a repetição) e ritmo constante de respiração.',
    },
    {
      id: 'corrida',
      label: 'Corrida de 12 minutos',
      unitLabel: 'm',
      value: input.corrida12MinMeters,
      score: corridaScore,
      passedMinimum: corridaScore >= 2.0,
      minimumRequiredLabel: sex === 'M' ? '2.301 m' : '2.001 m',
      maxScoreLabel: sex === 'M' ? '≥ 2.901 m' : '≥ 2.601 m',
      tip: 'Intercale rodagem leve (base aeróbica) com tiros de 400m/800m em ritmo alvo. Lembre: há apenas 1 tentativa!',
    },
  ];

  const totalPoints = Number(tests.reduce((acc, t) => acc + t.score, 0).toFixed(2));
  const averageScore = Number((totalPoints / 5).toFixed(2));
  const allMinimumsMet = tests.every((t) => t.passedMinimum);
  const averageMet = averageScore >= 3.0;
  const approved = allMinimumsMet && averageMet;

  const weakestTest = [...tests].sort((a, b) => a.score - b.score)[0];
  const failedTests = tests.filter((t) => !t.passedMinimum);

  let verdictTitle = 'APTO NO TAF (Índice Oficial 2021)';
  let verdictReason = `Você atingiu ≥ 2,00 em todos os testes e média ${averageScore.toFixed(2)} (mín. 3,00).`;

  if (!allMinimumsMet) {
    verdictTitle = 'INAPTO — Abaixo do Mínimo Individual';
    verdictReason = `Reprovado em: ${failedTests.map((f) => f.label).join(', ')}. O mínimo eliminatório é 2,00 em cada teste.`;
  } else if (!averageMet) {
    verdictTitle = 'INAPTO — Média Abaixo de 3,00';
    verdictReason = `Todos os mínimos individuais foram batidos, mas a média (${averageScore.toFixed(2)}) está abaixo de 3,00. Suba principalmente ${weakestTest.label}.`;
  }

  return {
    sex,
    tests,
    averageScore,
    totalPoints,
    allMinimumsMet,
    averageMet,
    approved,
    verdictTitle,
    verdictReason,
    weakestTest,
  };
}

export const TAF_OFFICIAL_REFERENCE_TABLE = [
  { label: 'Barra Fixa', male: 'Mín: 3 • Meta 3pt: 5 • Máx 5pt: 9 reps', female: 'Mín: 10s • Meta 3pt: 16s • Máx 5pt: 28s' },
  { label: 'Shuttle Run (9,14m)', male: 'Mín: <14s • Meta 3pt: <13s • Máx 5pt: <11s', female: 'Mín: <16s • Meta 3pt: <15s • Máx 5pt: <13s' },
  { label: 'Impulsão Horizontal', male: 'Mín: 2,01m • Meta 3pt: 2,11m • Máx 5pt: 2,31m', female: 'Mín: 1,61m • Meta 3pt: 1,71m • Máx 5pt: 1,91m' },
  { label: 'Abdominal (1 min)', male: 'Mín: 35 • Meta 3pt: 43 • Máx 5pt: 59 reps', female: 'Mín: 28 • Meta 3pt: 34 • Máx 5pt: 46 reps' },
  { label: 'Corrida 12 min', male: 'Mín: 2.301m • Meta 3pt: 2.501m • Máx 5pt: 2.901m', female: 'Mín: 2.001m • Meta 3pt: 2.201m • Máx 5pt: 2.601m' },
];

export const PRF_POST_EXAM_STAGES: PostExamStage[] = [
  {
    id: 'prf-stage-1',
    order: 1,
    title: 'Atestado Médico & Preparo do TAF',
    nature: 'Eliminatória',
    summary: 'Obrigatório entregar atestado médico original (modelo Anexo III-A) emitido no máximo 15 dias antes da prova física.',
    checklist: [
      { id: 'prf-s1-atestado', label: 'Atestado médico com CRM, carimbo e menção expressa aos 5 testes (≤ 15 dias)' },
      { id: 'prf-s1-roupa', label: 'Vestimenta adequada para visualização de membros superiores e tênis testado' },
      { id: 'prf-s1-segunda', label: 'Ciente: 2ª tentativa permitida após 5 min (exceto Corrida de 12 min)' },
    ],
  },
  {
    id: 'prf-stage-2',
    order: 2,
    title: 'Avaliação Psicológica (Psicotécnico)',
    nature: 'Eliminatória',
    summary: 'Testes validados pelo CFP (Resolução nº 009/2018) aferindo atenção, raciocínio, controle emocional e perfil policial.',
    checklist: [
      { id: 'prf-s2-sono', label: 'Planejar sono regular e abstinência de substâncias nas 48h anteriores' },
      { id: 'prf-s2-caneta', label: 'Separar documento original + caneta esferográfica preta transparente' },
    ],
  },
  {
    id: 'prf-stage-3',
    order: 3,
    title: 'Avaliação de Saúde & Exame Toxicológico',
    nature: 'Eliminatória',
    summary: 'Avaliação clínica, exames laboratoriais, acuidade visual/auditiva e toxicológico de larga janela de detecção.',
    checklist: [
      { id: 'prf-s3-toxico', label: 'Agendar exame toxicológico em laboratório credenciado dentro da janela do edital' },
      { id: 'prf-s3-laudos', label: 'Reunir laudos oftalmológico, cardiológico, ortopédico e odontológico' },
    ],
  },
  {
    id: 'prf-stage-4',
    order: 4,
    title: 'Apresentação de Documentos & Avaliação de Títulos',
    nature: 'Eliminatória e Classificatória',
    summary: 'Diploma de nível superior reconhecido pelo MEC, CNH categoria B (mínimo) e documentos de pontuação de títulos.',
    checklist: [
      { id: 'prf-s4-diploma', label: 'Diploma de graduação em qualquer área (reconhecido pelo MEC)' },
      { id: 'prf-s4-cnh', label: 'CNH válida no mínimo categoria B sem impedimentos' },
      { id: 'prf-s4-titulos', label: 'Organizar pós-graduação, mestrado/doutorado ou comprovantes previstos' },
    ],
  },
  {
    id: 'prf-stage-5',
    order: 5,
    title: 'Investigação Social (FIP)',
    nature: 'Eliminatória',
    summary: 'Preenchimento rigoroso da Ficha de Informações Pessoais (FIP), certidões criminais/cíveis e conduta idônea.',
    checklist: [
      { id: 'prf-s5-fip', label: 'Mapear endereços, empregos e redes sociais dos últimos anos para a FIP' },
      { id: 'prf-s5-certidoes', label: 'Emitir certidões negativas estaduais, federais e eleitorais' },
    ],
  },
  {
    id: 'prf-stage-6',
    order: 6,
    title: 'Curso de Formação Policial (UniPRF)',
    nature: 'Eliminatória e Classificatória',
    summary: '2ª etapa realizada na Universidade Corporativa da PRF (Florianópolis/SC), com provas teóricas, práticas e TAF complementar.',
    checklist: [
      { id: 'prf-s6-taf-cfp', label: 'Manter condicionamento físico após o TAF para os testes do CFP' },
      { id: 'prf-s6-reserva', label: 'Organizar logística e reserva financeira para o período do curso' },
    ],
  },
];

export const BACEN_POST_EXAM_STAGES: PostExamStage[] = [
  {
    id: 'bcb-stage-1',
    order: 1,
    title: 'Inscrições e Cronograma Oficial (FGV)',
    nature: 'Administrativa',
    summary: 'Editais nº 1/2026 (Auditor, R$ 100) e nº 2/2026 (Técnico, R$ 70) publicados no DOU em 28/12/2026.',
    checklist: [
      { id: 'bcb-s1-inscr', label: 'Realizar inscrição entre 04/01 e 04/02/2027 em conhecimento.fgv.br/concursos/bcb26' },
      { id: 'bcb-s1-perfil', label: 'Confirmar perfil/praça (Auditor P1–P4: BSB/SP/RJ) ou Técnico (50 vagas)' },
      { id: 'bcb-s1-caneta', label: 'Caneta azul ou preta transparente para o dia 11/04/2027' },
    ],
  },
  {
    id: 'bcb-stage-2',
    order: 2,
    title: 'Prova Objetiva + Discursiva (11/04/2027)',
    nature: 'Eliminatória e Classificatória',
    summary: 'Auditor: Objetiva 8h–13h (90q) e Discursiva 16h–20h (2q × 30 linhas, 40 pts; máx. 140 pts com Títulos). Técnico: 80q (90 pts) + Redação (60 pts).',
    checklist: [
      { id: 'bcb-s2-min-aud', label: 'Bater mínimos na Objetiva: Auditor (15/30 Gerais, 30/60 Espec.) • Técnico (15/30 Gerais, 25/50 Espec.)' },
      { id: 'bcb-s2-disc-min', label: 'Auditor (item 11.9): mínimo eliminatório de 10/20 pontos EM CADA uma das 2 questões discursivas' },
      { id: 'bcb-s2-disc', label: 'Reserva oficial: 30% (Lei nº 15.142/2025 — PPP/Indígenas/Quilombolas) e 5% PcD + regra de correção discursiva' },
    ],
  },
  {
    id: 'bcb-stage-3',
    order: 3,
    title: 'Avaliação de Títulos & Experiência (Auditor)',
    nature: 'Classificatória',
    summary: 'Até 10 pontos (item 13.7): Formação Acadêmica não cumulativa até 5,0 pts + Experiência na área do perfil até 5,0 pts (envio facultativo).',
    checklist: [
      { id: 'bcb-s3-hist', label: 'Acadêmico (não cumulativo, máx. 5,0): Doutorado 5,0 • Mestrado 3,0 • Especialização ≥ 360h 1,0' },
      { id: 'bcb-s3-exp', label: 'Experiência na área do perfil: 1,0 pt por ano completo (máx. 5,0 pts)' },
      { id: 'bcb-s3-upload', label: 'Upload frente e verso em PDF, JPEG ou JPG (máx. 5 MB por arquivo)' },
    ],
  },
  {
    id: 'bcb-stage-4',
    order: 4,
    title: 'Reserva de Vagas & Procedimentos',
    nature: 'Eliminatória',
    summary: 'Confirmação complementar à autodeclaração (PPP), verificação documental (indígenas/quilombolas) e avaliação biopsicossocial (PcD).',
    checklist: [
      { id: 'bcb-s4-laudo', label: 'Se aplicável, conferir laudos/formulários exigidos nos anexos do edital (30% Lei 15.142/25 + 5% PcD)' },
    ],
  },
  {
    id: 'bcb-stage-5',
    order: 5,
    title: 'Sindicância, PROCAP (92h), Posse & Lotação',
    nature: 'Eliminatória',
    summary: 'Sindicância da vida pregressa + Programa de Capacitação (PROCAP: 92h em 12 dias consecutivos, aulas online assíncronas + prova presencial de 4h em BSB, RJ ou SP).',
    checklist: [
      { id: 'bcb-s5-sindic', label: 'Sindicância da vida pregressa (eliminatória): separar certidões e histórico cadastral' },
      { id: 'bcb-s5-procap', label: 'PROCAP (100 convocados iniciais): 92h / 12 dias consecutivos com prova presencial (4h) em BSB, RJ ou SP' },
      { id: 'bcb-s5-esc', label: 'Posse (validade 6 meses + 6 meses): Auditor nível superior • Técnico nível médio' },
      { id: 'bcb-s5-proc', label: 'Procurador (certame separado AGU/Cebraspe): acompanhar publicação após Portaria MGI 5.508/26' },
    ],
  },
];

export const EBSERH_POST_EXAM_STAGES: PostExamStage[] = [
  {
    id: 'ebs-stage-1',
    order: 1,
    title: 'Prova Objetiva (FGV • 60 questões)',
    nature: 'Eliminatória e Classificatória',
    summary: 'Base Nacional EBSERH (Editais 02, 03 e 04): 30 questões básicas (Português 10, Legislação EBSERH 5, SUS 15) + 30 específicas.',
    checklist: [
      { id: 'ebs-s1-area', label: 'Confirmar área escolhida (Administrativa, Assistencial ou Médica) e hospital/microrregião' },
      { id: 'ebs-s1-min', label: 'Revisar nota mínima exigida em Conhecimentos Básicos e Específicos no edital' },
    ],
  },
  {
    id: 'ebs-stage-2',
    order: 2,
    title: 'Avaliação de Títulos & Experiência Profissional',
    nature: 'Classificatória',
    summary: 'Pontuação acadêmica (especialização, residência, mestrado, doutorado) e experiência comprovada na área de saúde ou gestão.',
    checklist: [
      { id: 'ebs-s2-acad', label: 'Separar diplomas/certificados de pós-graduação e residência em PDF legível' },
      { id: 'ebs-s2-exp', label: 'Reunir declarações de experiência com CNPJ, cargo, período e atividades' },
    ],
  },
  {
    id: 'ebs-stage-3',
    order: 3,
    title: 'Reserva de Vagas & Procedimentos',
    nature: 'Eliminatória',
    summary: 'Confirmação complementar de cotas para pessoas pretas e pardas (PPP) e avaliação biopsicossocial (PcD).',
    checklist: [
      { id: 'ebs-s3-cotas', label: 'Conferir prazos de envio de laudos e convocação presencial/remota' },
    ],
  },
  {
    id: 'ebs-stage-4',
    order: 4,
    title: 'Contratação CLT, Exame Admissional & Lotação HU',
    nature: 'Eliminatória',
    summary: 'Emprego público sob regime CLT (Lei 12.550/2011) com exame médico ocupacional (ASO) e registro no conselho de classe (quando exigido).',
    checklist: [
      { id: 'ebs-s4-conselho', label: 'Assistencial/Médica: registro ativo no conselho (COREN, CRM, CRF etc.)' },
      { id: 'ebs-s4-vacina', label: 'Atualizar carteira vacinal (Hepatite B, Tétano e exigências NR-32)' },
    ],
  },
];
