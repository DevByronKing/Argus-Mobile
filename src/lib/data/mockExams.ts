import {
  ALL_OFFICIAL_QUESTIONS,
  CEBRASPE_QUESTIONS,
  CESGRANRIO_QUESTIONS,
  FCC_QUESTIONS,
  FGV_QUESTIONS,
  VUNESP_QUESTIONS,
} from '../questions/index.ts';
import type { MistakeEntry, MockExam, Question } from '../types';

function filterByInstitution(
  pool: Question[],
  matcher: (instLower: string) => boolean,
  limit: number
): Question[] {
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of pool) {
    const inst = (q.institution || '').trim().toLowerCase();
    if (!matcher(inst)) continue;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    out.push(q);
    if (out.length >= limit) break;
  }
  return out;
}

const pfQuestions = filterByInstitution(
  CEBRASPE_QUESTIONS,
  (inst) => inst === 'pf' || inst.includes('polícia federal') || inst.includes('policia federal'),
  15
);
const rfbQuestions = filterByInstitution(
  FGV_QUESTIONS,
  (inst) => inst.includes('receita federal'),
  15
);
const oabQuestions = filterByInstitution(
  FGV_QUESTIONS,
  (inst) => inst.includes('oab'),
  15
);
const prfQuestions = filterByInstitution(
  CEBRASPE_QUESTIONS,
  (inst) => inst === 'prf' || inst.includes('rodoviária federal') || inst.includes('rodoviaria federal'),
  30
);
const bacenAuditorCommon = filterByInstitution(
  FGV_QUESTIONS,
  (inst) => inst === 'bacen auditor',
  12
);
const bacenP1Questions = [
  ...bacenAuditorCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'bacen auditor p1', 12),
];
const bacenP2Questions = [
  ...bacenAuditorCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'bacen auditor p2', 12),
];
const bacenP3Questions = [
  ...bacenAuditorCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'bacen auditor p3', 12),
];
const bacenP4Questions = [
  ...bacenAuditorCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'bacen auditor p4', 12),
];
const bacenTecnicoQuestions = filterByInstitution(
  FGV_QUESTIONS,
  (inst) => inst === 'bacen técnico' || inst === 'bacen tecnico',
  12
);
const bacenProcuradorQuestions = filterByInstitution(
  CEBRASPE_QUESTIONS,
  (inst) => inst === 'bacen procurador',
  12
);
const ebserhCommon = filterByInstitution(
  FGV_QUESTIONS,
  (inst) => inst === 'ebserh',
  10
);
const ebserhAdmQuestions = [
  ...ebserhCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'ebserh adm', 10),
];
const ebserhAssistQuestions = [
  ...ebserhCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'ebserh assist', 10),
];
const ebserhMedQuestions = [
  ...ebserhCommon,
  ...filterByInstitution(FGV_QUESTIONS, (inst) => inst === 'ebserh med', 10),
];
const inssQuestions = filterByInstitution(
  CEBRASPE_QUESTIONS,
  (inst) => inst === 'inss' || inst.includes('seguro social'),
  14
);
const tjspQuestions = filterByInstitution(
  VUNESP_QUESTIONS,
  (inst) => inst.includes('tj-sp') || inst.includes('tjsp') || inst.includes('tribunal de justiça de são paulo'),
  15
);
const trtQuestions = filterByInstitution(
  FCC_QUESTIONS,
  (inst) => inst.includes('trt'),
  15
);
const caixaQuestions = filterByInstitution(
  CESGRANRIO_QUESTIONS,
  (inst) => inst.includes('caixa'),
  15
);
const bbQuestions = filterByInstitution(
  CESGRANRIO_QUESTIONS,
  (inst) => inst.includes('banco do brasil'),
  15
);

export const MOCK_FULL_EXAMS: MockExam[] = [
  {
    id: 'sim-pf-cebraspe',
    title: 'Simulado Auditado • Polícia Federal (Estilo Cebraspe)',
    banca: 'Cebraspe',
    institution: 'Polícia Federal',
    role: 'Agente / Escrivão de Polícia Federal',
    durationMinutes: 30,
    totalQuestions: pfQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'policial',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Meta estimada para este recorte temático Cebraspe (1 errada anula 1 certa): 70% de pontuação líquida.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte temático auditado com ${pfQuestions.length} itens exclusivos de Polícia Federal no padrão Cebraspe (1 errada anula 1 certa). Não substitui a prova integral de 120 itens.`,
    questions: pfQuestions,
  },
  {
    id: 'sim-rfb-fgv',
    title: 'Simulado Auditado • Receita Federal (Estilo FGV)',
    banca: 'FGV',
    institution: 'Receita Federal do Brasil',
    role: 'Auditor-Fiscal da RFB',
    durationMinutes: 35,
    totalQuestions: rfbQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'fiscal',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Meta de referência para este recorte temático FGV Receita Federal: 70% de acertos.',
    isFreeDemo: true,
    requiredPlan: 'pro',
    description: `Recorte temático auditado com ${rfbQuestions.length} questões exclusivas da Receita Federal no padrão FGV (casos práticos e dupla negação).`,
    questions: rfbQuestions,
  },
  {
    id: 'sim-oab-fgv',
    title: 'Simulado Auditado • OAB 1ª Fase (Estilo FGV)',
    banca: 'FGV',
    institution: 'Ordem dos Advogados do Brasil (OAB)',
    role: 'Exame de Ordem Unificado',
    durationMinutes: 35,
    totalQuestions: oabQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 50,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'juridica',
    historicalCutoffScore: 50,
    historicalCutoffDescription:
      'Meta proporcional ao Exame de Ordem (50% de acertos), aplicada a este recorte temático de Ética e áreas cobradas pela FGV.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte temático auditado com ${oabQuestions.length} questões exclusivas de OAB no padrão FGV.`,
    questions: oabQuestions,
  },
  {
    id: 'sim-prf-cebraspe',
    title: 'Simulado Auditado • PRF (Estilo Cebraspe)',
    banca: 'Cebraspe',
    institution: 'Polícia Rodoviária Federal',
    role: 'Policial Rodoviário Federal',
    durationMinutes: 60,
    totalQuestions: prfQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 73,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'policial',
    historicalCutoffScore: 73,
    historicalCutoffDescription:
      'Meta de referência PRF Cebraspe (1 errada anula 1 certa): 73% líquidos. Mín. 15 Bloco I, 10 Bloco II, 10 Bloco III e 50 global.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Simulado completo PRF 2027 com ${prfQuestions.length} itens exclusivos (Blocos I, II CTB e III Direito) no padrão Cebraspe (penalidade 1 para 1 ativa).`,
    questions: prfQuestions,
  },
  {
    id: 'sim-inss-cebraspe',
    title: 'Simulado Auditado • INSS (Estilo Cebraspe)',
    banca: 'Cebraspe',
    institution: 'INSS',
    role: 'Técnico do Seguro Social',
    durationMinutes: 30,
    totalQuestions: inssQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 75,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'administrativa',
    historicalCutoffScore: 75,
    historicalCutoffDescription:
      'Meta de referência para este recorte Previdenciário INSS (Cebraspe 1x1): 75% líquidos.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte temático auditado com ${inssQuestions.length} itens exclusivos de INSS e Seguridade Social no padrão Cebraspe.`,
    questions: inssQuestions,
  },
  {
    id: 'sim-tjsp-vunesp',
    title: 'Simulado Auditado • TJ-SP Escrevente (Estilo Vunesp)',
    banca: 'Vunesp',
    institution: 'Tribunal de Justiça de São Paulo',
    role: 'Escrevente Técnico Judiciário',
    durationMinutes: 30,
    totalQuestions: tjspQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 80,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'tribunais',
    historicalCutoffScore: 80,
    historicalCutoffDescription:
      'Meta de referência Vunesp TJ-SP para este recorte temático: 80% de aproveitamento.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte temático auditado com ${tjspQuestions.length} questões exclusivas de TJ-SP no padrão Vunesp (CPC, Normas da Corregedoria e Lei Seca).`,
    questions: tjspQuestions,
  },
  {
    id: 'sim-trt-fcc',
    title: 'Simulado Auditado • Tribunais TRT (Estilo FCC)',
    banca: 'FCC',
    institution: 'Tribunais Regionais do Trabalho',
    role: 'Analista e Técnico Judiciário',
    durationMinutes: 30,
    totalQuestions: trtQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 80,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'tribunais',
    historicalCutoffScore: 80,
    historicalCutoffDescription:
      'Meta de referência para este recorte de TRTs no padrão FCC: 80% de acertos.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte temático auditado com ${trtQuestions.length} questões exclusivas de TRTs no padrão FCC (CLT, Processo do Trabalho e Súmulas TST).`,
    questions: trtQuestions,
  },
  {
    id: 'sim-caixa-cesgranrio',
    title: 'Simulado Auditado • Caixa Econômica (Estilo Cesgranrio)',
    banca: 'Cesgranrio',
    institution: 'Caixa Econômica Federal',
    role: 'Técnico Bancário Novo',
    durationMinutes: 30,
    totalQuestions: caixaQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 78,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'bancaria',
    historicalCutoffScore: 78,
    historicalCutoffDescription:
      'Meta de referência para este recorte Cesgranrio Caixa: 78% de acertos.',
    isFreeDemo: true,
    requiredPlan: 'lancamento',
    description: `Recorte temático auditado com ${caixaQuestions.length} questões exclusivas da Caixa Econômica Federal no padrão Cesgranrio.`,
    questions: caixaQuestions,
  },
  {
    id: 'sim-bb-cesgranrio',
    title: 'Simulado Auditado • Banco do Brasil (Estilo Cesgranrio)',
    banca: 'Cesgranrio',
    institution: 'Banco do Brasil',
    role: 'Escriturário — Agente Comercial',
    durationMinutes: 30,
    totalQuestions: bbQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 78,
    isOfficialPastExam: false,
    examYear: 2024,
    careerCategory: 'bancaria',
    historicalCutoffScore: 78,
    historicalCutoffDescription:
      'Meta de referência para este recorte Cesgranrio Banco do Brasil: 78% de acertos.',
    isFreeDemo: false,
    requiredPlan: 'lancamento',
    description: `Recorte temático auditado com ${bbQuestions.length} questões exclusivas do Banco do Brasil no padrão Cesgranrio.`,
    questions: bbQuestions,
  },
  {
    id: 'sim-bacen-auditor-p1-fgv',
    title: 'Simulado BACEN 2027 • Auditor P1 (Supervisão SFN • FGV)',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 1: Supervisão do SFN',
    durationMinutes: 45,
    totalQuestions: bacenP1Questions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 72,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'fiscal',
    historicalCutoffScore: 72,
    historicalCutoffDescription:
      'Edital nº 1/2026 FGV: mín. 15/30 Gerais e 30/60 Específicas. Meta recomendada: 72%+.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte inédito FGV (${bacenP1Questions.length} questões) cobrindo Núcleo Comum + COSIF, SFN/SPB, Pix, Basileia e Direito.`,
    questions: bacenP1Questions,
  },
  {
    id: 'sim-bacen-auditor-p2-fgv',
    title: 'Simulado BACEN 2027 • Auditor P2 (Política Econômica • FGV)',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 2: Política Econômica',
    durationMinutes: 45,
    totalQuestions: bacenP2Questions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 72,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'fiscal',
    historicalCutoffScore: 72,
    historicalCutoffDescription:
      'Edital nº 1/2026 FGV: Macro (20), Micro (10), Finanças (10) e Econometria (20). Meta: 72%+.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte inédito FGV (${bacenP2Questions.length} questões) cobrindo Núcleo Comum + Macroeconomia, Micro, CAPM e Cointegração.`,
    questions: bacenP2Questions,
  },
  {
    id: 'sim-bacen-auditor-p3-fgv',
    title: 'Simulado BACEN 2027 • Auditor P3 (Inteligência de Dados • FGV)',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 3: Inteligência de Dados',
    durationMinutes: 45,
    totalQuestions: bacenP3Questions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 72,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'fiscal',
    historicalCutoffScore: 72,
    historicalCutoffDescription:
      'Edital nº 1/2026 FGV: 38 vagas (BSB/SP/RJ). SQL, Parquet, Lasso/Ridge, ML e LGPD.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte inédito FGV (${bacenP3Questions.length} questões) cobrindo Núcleo Comum + Engenharia de Dados, Estatística, ML e LGPD.`,
    questions: bacenP3Questions,
  },
  {
    id: 'sim-bacen-auditor-p4-fgv',
    title: 'Simulado BACEN 2027 • Auditor P4 (Segurança Cibernética • FGV)',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 4: Segurança Cibernética',
    durationMinutes: 45,
    totalQuestions: bacenP4Questions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 72,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'fiscal',
    historicalCutoffScore: 72,
    historicalCutoffDescription:
      'Edital nº 1/2026 FGV: 15 vagas (BSB). Res. CMN 4.893, MITRE ATT&CK, LLM Sec, Zero Trust e TLS 1.3.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte inédito FGV (${bacenP4Questions.length} questões) cobrindo Núcleo Comum + Cyber, Nuvem, AppSec e Criptografia.`,
    questions: bacenP4Questions,
  },
  {
    id: 'sim-bacen-tecnico-fgv',
    title: 'Simulado BACEN 2027 • Técnico (Suporte Técnico-Adm. • FGV)',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Técnico — Nível Médio (Peso 1,0 Gerais / 1,2 Espec.)',
    durationMinutes: 25,
    totalQuestions: bacenTecnicoQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 75,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'administrativa',
    historicalCutoffScore: 75,
    historicalCutoffDescription:
      'Edital nº 2/2026 FGV: 50 vagas, 80q (90 pts). Mín. 15/30 Gerais e 25/50 Específicas.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte inédito FGV (${bacenTecnicoQuestions.length} questões) cobrindo IA Generativa, Cidadania, Direito, Governança, AFO e Logística.`,
    questions: bacenTecnicoQuestions,
  },
  {
    id: 'sim-bacen-procurador-cebraspe',
    title: 'Simulado BACEN 2027 • Procurador (Estilo Cebraspe/AGU)',
    banca: 'Cebraspe',
    institution: 'Banco Central do Brasil',
    role: 'Procurador do Banco Central (Projetado)',
    durationMinutes: 20,
    totalQuestions: bacenProcuradorQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'juridica',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      '20 vagas autorizadas (Portaria MGI 5.508/2026). Regra Cebraspe: 1 errada anula 1 certa.',
    isFreeDemo: false,
    requiredPlan: 'elite',
    description: `Recorte inédito Cebraspe (${bacenProcuradorQuestions.length} itens C/E) sobre LC 179/21, PAS-BC, Lei 6.024/74, Sigilo e CPC.`,
    questions: bacenProcuradorQuestions,
  },
  {
    id: 'sim-ebserh-adm-fgv',
    title: 'Simulado EBSERH • Área Administrativa (FGV)',
    banca: 'FGV',
    institution: 'EBSERH',
    role: 'Área Administrativa — Rede HU',
    durationMinutes: 30,
    totalQuestions: ebserhAdmQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'administrativa',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Base Nacional EBSERH/FGV (60q): Português, Legislação EBSERH, SUS e Lei 13.303/16.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte inédito FGV (${ebserhAdmQuestions.length} questões) cobrindo Português, Lei 12.550/11, SUS, Lei das Estatais e Gestão de Materiais.`,
    questions: ebserhAdmQuestions,
  },
  {
    id: 'sim-ebserh-assist-fgv',
    title: 'Simulado EBSERH • Área Assistencial (FGV)',
    banca: 'FGV',
    institution: 'EBSERH',
    role: 'Área Assistencial — Enfermagem / Multiprofissional',
    durationMinutes: 30,
    totalQuestions: ebserhAssistQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'administrativa',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Base Nacional EBSERH/FGV (60q): Português, Lei 12.550/11, SUS, NR-32 e RDC 36/2013.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description: `Recorte inédito FGV (${ebserhAssistQuestions.length} questões) cobrindo Português, SUS, NR-32, Notivisa e Higienização das Mãos.`,
    questions: ebserhAssistQuestions,
  },
  {
    id: 'sim-ebserh-med-fgv',
    title: 'Simulado EBSERH • Área Médica (FGV)',
    banca: 'FGV',
    institution: 'EBSERH',
    role: 'Área Médica — Rede HU',
    durationMinutes: 30,
    totalQuestions: ebserhMedQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 70,
    isOfficialPastExam: false,
    examYear: 2027,
    careerCategory: 'administrativa',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Base Nacional EBSERH/FGV (60q): Português, Lei 12.550/11, SUS, Sepse, SINAN e Ética Médica.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description: `Recorte inédito FGV (${ebserhMedQuestions.length} questões) cobrindo Português, SUS, Pacote de 1h da Sepse, Notificação Compulsória e CEM.`,
    questions: ebserhMedQuestions,
  },
];

/**
 * Agrupa questões homologadas retornadas em tempo real pela rota `/api/questions` (Supabase)
 * por (banca + órgão), expondo apenas cadernos oficiais reais do servidor sem misturar órgãos.
 */
export function buildLiveSupabaseExams(liveQuestions: Question[]): MockExam[] {
  if (!Array.isArray(liveQuestions) || liveQuestions.length === 0) return [];

  const groups = new Map<string, { banca: string; institution: string; questions: Question[] }>();

  for (const q of liveQuestions) {
    const banca = (q.banca || 'Banca').trim();
    const institution = (q.institution || 'Concurso Público').trim();
    const key = `${banca.toLowerCase()}::${institution.toLowerCase()}`;
    const current = groups.get(key);
    if (current) {
      if (!current.questions.some((item) => item.id === q.id)) {
        current.questions.push(q);
      }
    } else {
      groups.set(key, { banca, institution, questions: [q] });
    }
  }

  return Array.from(groups.entries())
    .map(([key, group]) => {
      const isCebraspe = group.banca.toLowerCase() === 'cebraspe';
      const latestYear = group.questions.reduce(
        (max, item) => Math.max(max, Number(item.year) || 2024),
        2021
      );
      const count = group.questions.length;
      const slug = key.replace(/[^a-z0-9]+/g, '-');

      return {
        id: `live-sb-${slug}`,
        title: `Banco Oficial Supabase • ${group.institution} (${group.banca})`,
        banca: group.banca,
        institution: group.institution,
        role: `${count} ${count === 1 ? 'questão homologada' : 'questões homologadas'} no servidor`,
        durationMinutes: Math.max(10, count * 3),
        totalQuestions: count,
        scoringRule: isCebraspe
          ? ('cebraspe_uma_anula_uma' as const)
          : ('multipla_escolha_ponderada' as const),
        estimatedCutoffScore: isCebraspe ? 70 : 75,
        isOfficialPastExam: true,
        examYear: latestYear,
        isFreeDemo: true,
        requiredPlan: 'aspirante' as const,
        description: `Questões reais armazenadas no PostgreSQL do Argus Web (${count} ${count === 1 ? 'item oficial disponível' : 'itens oficiais disponíveis'} no banco online neste momento).`,
        questions: group.questions,
      };
    })
    .sort((a, b) => b.totalQuestions - a.totalQuestions);
}

export function buildSprintMockExam(
  banca: string = 'Todas',
  institutionFilter?: string,
  titleLabel?: string
): MockExam {
  const normalized = banca.trim();
  const isCebraspe = normalized.toLowerCase() === 'cebraspe';
  let pool =
    normalized === 'Todas'
      ? ALL_OFFICIAL_QUESTIONS
      : ALL_OFFICIAL_QUESTIONS.filter(
          (q) => q.banca.toLowerCase() === normalized.toLowerCase()
        );
  if (institutionFilter && institutionFilter.trim()) {
    const needles = institutionFilter
      .toLowerCase()
      .split('|')
      .map((n) => n.trim())
      .filter(Boolean);
    const byInst = pool.filter((q) => {
      const inst = (q.institution || '').toLowerCase();
      return needles.some((needle) => inst === needle || inst.includes(needle));
    });
    if (byInst.length > 0) {
      pool = byInst;
    }
  }
  const selected = (pool.length > 0 ? pool : ALL_OFFICIAL_QUESTIONS).slice(0, 10);
  const label = (titleLabel || '').trim() || normalized;

  return {
    id: `sprint-${normalized.toLowerCase()}-${Date.now()}`,
    title: `Sprint Tático Cronometrado • ${label}`,
    banca: normalized === 'Todas' ? 'Misto' : normalized,
    institution: label || 'Bateria Personalizada Argus',
    role: 'Treino de Tempo & Corte',
    durationMinutes: 25,
    totalQuestions: selected.length,
    scoringRule: isCebraspe
      ? 'cebraspe_uma_anula_uma'
      : 'multipla_escolha_ponderada',
    estimatedCutoffScore: isCebraspe ? 65 : 75,
    isOfficialPastExam: false,
    isFreeDemo: true,
    description: isCebraspe
      ? 'Bateria rápida com regra Cebraspe ativa (1 erro anula 1 acerto).'
      : 'Bateria rápida de múltipla escolha ponderada com cronômetro regressivo.',
    questions: selected,
  };
}

const seedQ1 = pfQuestions[2] || CEBRASPE_QUESTIONS[2];
const seedQ2 = pfQuestions[1] || CEBRASPE_QUESTIONS[1];
const seedQ3 = pfQuestions[4] || CEBRASPE_QUESTIONS[4];

export const INITIAL_MISTAKES: MistakeEntry[] = [
  {
    id: 'mistake-1',
    question: seedQ1,
    attemptDate: '2026-11-20',
    userSelectedOptionId:
      seedQ1.options.find((o) => !o.isCorrect)?.id || seedQ1.options[0].id,
    errorType: 'pegadinha_banca',
    confidenceLevel: 'alta',
    feedback: seedQ1.explanation,
    actionableAdvice:
      seedQ1.cognitiveAnalysis?.commonTrap ||
      'Revisar o dispositivo legal destacado na explicação.',
    userPersonalNote:
      'Atenção redobrada às reformas legislativas recentes e termos absolutistas.',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
  {
    id: 'mistake-2',
    question: seedQ2,
    attemptDate: '2026-11-19',
    userSelectedOptionId:
      seedQ2.options.find((o) => !o.isCorrect)?.id || seedQ2.options[0].id,
    errorType: 'lacuna_teorica',
    confidenceLevel: 'media',
    feedback: seedQ2.explanation,
    actionableAdvice:
      seedQ2.cognitiveAnalysis?.commonTrap ||
      'Conferir exceções da regra na jurisprudência do STF/STJ.',
    userPersonalNote: 'Revisar os limites e exceções antes da próxima bateria.',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
  {
    id: 'mistake-3',
    question: seedQ3,
    attemptDate: '2026-11-18',
    userSelectedOptionId:
      seedQ3.options.find((o) => !o.isCorrect)?.id || seedQ3.options[0].id,
    errorType: 'leitura_apressada',
    confidenceLevel: 'alta',
    feedback: seedQ3.explanation,
    actionableAdvice:
      seedQ3.cognitiveAnalysis?.commonTrap ||
      'Sublinhar o núcleo do comando antes de marcar.',
    userPersonalNote: 'Ler o enunciado até o ponto final sem deduzir pelo começo.',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
];
