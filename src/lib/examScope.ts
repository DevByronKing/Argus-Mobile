import type {
  DiscursivePrompt,
  ExamNotice,
  Flashcard,
  MistakeEntry,
  MockExam,
  SmartSubjectSummary,
  VadeMecumArticle,
} from './types';

export type ExamFamily = 'prf' | 'bacen' | 'ebserh' | 'other';

export function getExamFamily(
  exam?: Pick<ExamNotice, 'id' | 'title' | 'institution'> | null
): ExamFamily {
  if (!exam) return 'other';
  const hay = `${exam.id || ''} ${exam.title || ''} ${exam.institution || ''}`.toLowerCase();
  if (hay.includes('ebserh')) return 'ebserh';
  if (hay.includes('bacen') || hay.includes('banco central') || hay.includes('bcb')) {
    return 'bacen';
  }
  if (hay.includes('prf') || hay.includes('rodoviária federal') || hay.includes('rodoviaria federal')) {
    return 'prf';
  }
  return 'other';
}

export function isFocusConcurso(
  item?: { id?: string; title?: string; institution?: string; matchedEditalId?: string } | null
): boolean {
  if (!item) return false;
  const hay = `${item.id || ''} ${item.title || ''} ${item.institution || ''} ${item.matchedEditalId || ''}`.toLowerCase();
  return (
    hay.includes('prf') ||
    hay.includes('rodoviária federal') ||
    hay.includes('rodoviaria federal') ||
    hay.includes('bacen') ||
    hay.includes('banco central') ||
    hay.includes('ebserh')
  );
}

export function getExamShortLabel(exam?: Pick<ExamNotice, 'id' | 'title' | 'institution'> | null): string {
  if (!exam) return 'Argus';
  const id = (exam.id || '').toLowerCase();
  if (id === 'exam-prf-2027' || (id.includes('prf') && !id.includes('bacen'))) return 'PRF 2027';
  if (id.includes('bacen-auditor-p1')) return 'BACEN Aud. P1';
  if (id.includes('bacen-auditor-p2')) return 'BACEN Aud. P2';
  if (id.includes('bacen-auditor-p3')) return 'BACEN Aud. P3';
  if (id.includes('bacen-auditor-p4')) return 'BACEN Aud. P4';
  if (id.includes('bacen-tecnico')) return 'BACEN Técnico';
  if (id.includes('bacen-procurador')) return 'BACEN Proc.';
  if (id.includes('ebserh-adm')) return 'EBSERH Adm.';
  if (id.includes('ebserh-assist')) return 'EBSERH Assist.';
  if (id.includes('ebserh-med')) return 'EBSERH Méd.';
  const title = exam.title || 'Edital';
  return title.length > 18 ? `${title.slice(0, 17).trim()}…` : title;
}

export function getExamQuestionInstitutionFilter(
  exam?: Pick<ExamNotice, 'id' | 'title' | 'institution'> | null
): string | undefined {
  if (!exam) return undefined;
  const id = (exam.id || '').toLowerCase();
  if (id.includes('prf')) return 'prf';
  if (id.includes('bacen-auditor-p1')) return 'bacen auditor|bacen auditor p1';
  if (id.includes('bacen-auditor-p2')) return 'bacen auditor|bacen auditor p2';
  if (id.includes('bacen-auditor-p3')) return 'bacen auditor|bacen auditor p3';
  if (id.includes('bacen-auditor-p4')) return 'bacen auditor|bacen auditor p4';
  if (id.includes('bacen-tecnico')) return 'bacen técnico|bacen tecnico';
  if (id.includes('bacen-procurador')) return 'bacen procurador';
  if (id.includes('ebserh-adm')) return 'ebserh|ebserh adm';
  if (id.includes('ebserh-assist')) return 'ebserh|ebserh assist';
  if (id.includes('ebserh-med')) return 'ebserh|ebserh med';
  return undefined;
}

function getCargoToken(exam: Pick<ExamNotice, 'id'>): string | null {
  const id = (exam.id || '').toLowerCase();
  if (id.includes('bacen-auditor-p1')) return 'perfil 1';
  if (id.includes('bacen-auditor-p2')) return 'perfil 2';
  if (id.includes('bacen-auditor-p3')) return 'perfil 3';
  if (id.includes('bacen-auditor-p4')) return 'perfil 4';
  if (id.includes('bacen-tecnico')) return 'técnico';
  if (id.includes('bacen-procurador')) return 'procurador';
  if (id.includes('ebserh-adm')) return 'administrativa';
  if (id.includes('ebserh-assist')) return 'assistencial';
  if (id.includes('ebserh-med')) return 'médica';
  return null;
}

export function getExamFamilyTag(
  exam?: Pick<ExamNotice, 'id' | 'title' | 'institution'> | null
): string {
  const family = getExamFamily(exam);
  if (family === 'prf') return 'PRF';
  if (family === 'bacen') return 'BACEN';
  if (family === 'ebserh') return 'EBSERH';
  return exam?.institution || 'Geral';
}

function hasForeignTag(tags: string[], family: ExamFamily): boolean {
  const lower = tags.map((t) => t.toLowerCase());
  const isPrf = lower.some((t) => t === 'prf' || t === 'prf 2027' || t === 'ctb' || t.includes('prf'));
  const isBacen = lower.some(
    (t) => t === 'bacen' || t === 'bacen 2027' || t === 'sfn' || t.includes('bacen') || t.includes('banco central')
  );
  const isEbserh = lower.some((t) => t === 'ebserh' || t === 'sus' || t.includes('ebserh'));

  if (family === 'prf') return !isPrf && (isBacen || isEbserh);
  if (family === 'bacen') return !isBacen && (isPrf || isEbserh);
  if (family === 'ebserh') return !isEbserh && (isPrf || isBacen);
  return false;
}

function matchesCargoIfTagged(tags: string[], id: string, exam: ExamNotice): boolean {
  const family = getExamFamily(exam);
  const lowerTags = tags.map((t) => t.toLowerCase());
  const lowerId = id.toLowerCase();
  const cargoToken = getCargoToken(exam);

  if (family === 'bacen') {
    const specificCargos = ['perfil 1', 'perfil 2', 'perfil 3', 'perfil 4', 'técnico', 'procurador'];
    const taggedCargos = specificCargos.filter((c) => lowerTags.includes(c));
    if (taggedCargos.length === 0) {
      // Card/item comum do BACEN (ex.: LC 179/21)
      return true;
    }
    return cargoToken ? taggedCargos.includes(cargoToken) : true;
  }

  if (family === 'ebserh') {
    const areas = ['administrativa', 'assistencial', 'médica'];
    const taggedAreas = areas.filter((a) => lowerTags.includes(a));
    if (taggedAreas.length === 0) {
      return true;
    }
    if (cargoToken && taggedAreas.includes(cargoToken)) return true;
    if (lowerId.includes('ebs27-1') || lowerId.includes('ebs27-2')) return true;
    return false;
  }

  return true;
}

export function flashcardMatchesExam(card: Flashcard, exam: ExamNotice): boolean {
  const family = getExamFamily(exam);
  const tags = (card.tags || []).map((t) => t.toLowerCase());
  const idLower = (card.id || '').toLowerCase();

  if (family === 'prf') {
    if (hasForeignTag(tags, 'prf')) return false;
    return (
      idLower.startsWith('fc-prf') ||
      tags.some((t) => t.includes('prf') || t === 'ctb')
    );
  }
  if (family === 'bacen') {
    if (hasForeignTag(tags, 'bacen')) return false;
    if (
      !(
        idLower.startsWith('fc-bcb') ||
        tags.some((t) => t.includes('bacen') || t.includes('banco central'))
      )
    ) {
      return false;
    }
    return matchesCargoIfTagged(card.tags || [], card.id, exam);
  }
  if (family === 'ebserh') {
    if (hasForeignTag(tags, 'ebserh')) return false;
    if (!(idLower.startsWith('fc-ebs') || tags.some((t) => t.includes('ebserh')))) {
      return false;
    }
    return matchesCargoIfTagged(card.tags || [], card.id, exam);
  }

  // Fallback para editais customizados adicionados pelo usuário
  const subNames = exam.subjects.map((s) => s.name.toLowerCase());
  return subNames.some((n) => card.subjectName.toLowerCase().includes(n.split(' ')[0]));
}

export function summaryMatchesExam(
  item: SmartSubjectSummary,
  exam: ExamNotice
): boolean {
  const family = getExamFamily(exam);
  const tags = (item.tags || []).map((t) => t.toLowerCase());
  const idLower = (item.id || '').toLowerCase();

  if (item.isCustomAiGenerated) {
    const subTerms = exam.subjects.map((s) => s.name.toLowerCase());
    if (subTerms.some((n) => item.subjectName.toLowerCase().includes(n.split(' ')[0]))) {
      return true;
    }
  }

  if (family === 'prf') {
    if (hasForeignTag(tags, 'prf')) return false;
    return idLower.startsWith('sum-prf') || tags.includes('prf') || tags.includes('prf 2027');
  }
  if (family === 'bacen') {
    if (hasForeignTag(tags, 'bacen')) return false;
    if (!(idLower.startsWith('sum-bcb') || tags.includes('bacen') || tags.includes('bacen 2027'))) {
      return false;
    }
    return matchesCargoIfTagged(item.tags || [], item.id, exam);
  }
  if (family === 'ebserh') {
    if (hasForeignTag(tags, 'ebserh')) return false;
    if (!(idLower.startsWith('sum-ebs') || tags.includes('ebserh'))) return false;
    return matchesCargoIfTagged(item.tags || [], item.id, exam);
  }

  return true;
}

export function vadeMecumMatchesExam(art: VadeMecumArticle, exam: ExamNotice): boolean {
  const family = getExamFamily(exam);
  const tags = (art.tags || []).map((t) => t.toLowerCase());
  const idLower = (art.id || '').toLowerCase();

  if (family === 'prf') {
    if (hasForeignTag(tags, 'prf')) return false;
    return (
      idLower.startsWith('vm-ctb') ||
      idLower === 'vm-cf-144-prf' ||
      idLower === 'vm-cf-5-xi' ||
      idLower === 'vm-cf-37-caput' ||
      tags.includes('prf')
    );
  }
  if (family === 'bacen') {
    if (hasForeignTag(tags, 'bacen')) return false;
    return (
      idLower.startsWith('vm-lc179') ||
      idLower.startsWith('vm-lei4595') ||
      idLower.startsWith('vm-lei13506') ||
      idLower.startsWith('vm-lei12865') ||
      idLower.startsWith('vm-lc105') ||
      idLower === 'vm-cf-37-caput' ||
      idLower === 'vm-lia-1' ||
      idLower === 'vm-8112-136' ||
      tags.includes('bacen')
    );
  }
  if (family === 'ebserh') {
    if (hasForeignTag(tags, 'ebserh')) return false;
    return idLower.startsWith('vm-ebs') || idLower === 'vm-cf-37-caput' || tags.includes('ebserh');
  }
  return true;
}

export function trapMatchesExam(
  trap: { id: string; diploma: string; topic: string },
  exam: ExamNotice
): boolean {
  const family = getExamFamily(exam);
  const idLower = (trap.id || '').toLowerCase();
  if (family === 'prf') return idLower.startsWith('trap-prf');
  if (family === 'bacen') return idLower.startsWith('trap-bacen');
  if (family === 'ebserh') return idLower.startsWith('trap-ebserh');
  return true;
}

export function mockExamMatchesExam(mock: MockExam, exam: ExamNotice): boolean {
  const family = getExamFamily(exam);
  const id = (exam.id || '').toLowerCase();
  const mockId = (mock.id || '').toLowerCase();

  if (family === 'prf') return mockId === 'sim-prf-cebraspe';
  if (family === 'bacen') {
    if (id.includes('p1')) return mockId === 'sim-bacen-auditor-p1-fgv';
    if (id.includes('p2')) return mockId === 'sim-bacen-auditor-p2-fgv';
    if (id.includes('p3')) return mockId === 'sim-bacen-auditor-p3-fgv';
    if (id.includes('p4')) return mockId === 'sim-bacen-auditor-p4-fgv';
    if (id.includes('tecnico')) return mockId === 'sim-bacen-tecnico-fgv';
    if (id.includes('procurador')) return mockId === 'sim-bacen-procurador-cebraspe';
    return mockId.includes('bacen');
  }
  if (family === 'ebserh') {
    if (id.includes('adm')) return mockId === 'sim-ebserh-adm-fgv';
    if (id.includes('assist')) return mockId === 'sim-ebserh-assist-fgv';
    if (id.includes('med')) return mockId === 'sim-ebserh-med-fgv';
    return mockId.includes('ebserh');
  }
  return true;
}

export function discursiveMatchesExam(
  prompt: DiscursivePrompt,
  exam: ExamNotice
): boolean {
  const family = getExamFamily(exam);
  const id = (exam.id || '').toLowerCase();
  const pId = (prompt.id || '').toLowerCase();

  if (family === 'prf') return pId.includes('prf');
  if (family === 'bacen') {
    if (id.includes('p1')) return pId.includes('bacen-p1');
    if (id.includes('p2')) return pId.includes('bacen-p2');
    if (id.includes('p3')) return pId.includes('bacen-p3');
    if (id.includes('p4')) return pId.includes('bacen-p4');
    if (id.includes('tecnico')) return pId.includes('bacen-tecnico');
    if (id.includes('procurador')) return pId.includes('bacen-procurador');
    return pId.includes('bacen');
  }
  if (family === 'ebserh') return pId.includes('ebserh');
  return true;
}

export function mistakeMatchesExam(mistake: MistakeEntry, exam: ExamNotice): boolean {
  const family = getExamFamily(exam);
  const inst = (mistake.question?.institution || '').toLowerCase();
  const sub = (mistake.question?.subjectName || '').toLowerCase();

  if (family === 'prf') {
    return inst === 'prf' || inst.includes('rodoviária') || sub.includes('trânsito');
  }
  if (family === 'bacen') {
    return inst.includes('bacen') || inst.includes('banco central');
  }
  if (family === 'ebserh') {
    return inst.includes('ebserh') || sub.includes('sus');
  }
  return true;
}

export function getContextualCopilotSuggestions(exam: ExamNotice): string[] {
  const family = getExamFamily(exam);
  const id = (exam.id || '').toLowerCase();

  if (family === 'prf') {
    return [
      'Qual a diferença entre Art. 165-A (recusa) e o crime do Art. 306 do CTB?',
      'Como o Cebraspe cobra competência da PRF no Art. 144, § 2º, da CF/88?',
      'Resumo rápido de frenagem e colisões inelásticas em Física para a PRF',
    ];
  }
  if (family === 'bacen') {
    if (id.includes('p2')) {
      return [
        'Explique dominância fiscal e Princípio de Taylor no regime de metas',
        'Qual a diferença entre regressão espúria e cointegração (VECM)?',
        'Resumo rápido da LC 179/2021 (autonomia e mandatos no BCB)',
      ];
    }
    if (id.includes('p3')) {
      return [
        'Por que PR-AUC é melhor que acurácia em detecção de lavagem de dinheiro?',
        'Diferença entre anonimização e pseudonimização na LGPD',
        'Compare regularização Lasso (L1) vs Ridge (L2) para alta dimensão',
      ];
    }
    if (id.includes('p4')) {
      return [
        'Quais as obrigações da Resolução CMN 4.893/2021 ao contratar nuvem?',
        'O que é Indirect Prompt Injection em sistemas RAG com LLMs?',
        'Como funciona Perfect Forward Secrecy no TLS 1.3?',
      ];
    }
    if (id.includes('tecnico')) {
      return [
        'Qual a ordem dos estágios da despesa pública (empenho, liquidação, pagamento)?',
        'O que mais cai em Letramento em Tecnologia e IA Generativa na FGV?',
        'Diferença entre transparência ativa e passiva na LAI (Lei 12.527/11)',
      ];
    }
    if (id.includes('procurador')) {
      return [
        'Quais os efeitos da intervenção e liquidação extrajudicial na Lei 6.024/74?',
        'O termo de compromisso na Lei 13.506/17 implica confissão de culpa?',
        'Resumo sobre sigilo bancário (LC 105/01) e jurisprudência do STF',
      ];
    }
    return [
      'O que mudou com a perda esperada em 3 estágios (Res. CMN 4.966/21)?',
      'Diferença entre CMN e BCB e limites sancionatórios da Lei 13.506/17',
      'Como calcular o Índice de Basileia (PR / RWA) na prova da FGV?',
    ];
  }
  if (family === 'ebserh') {
    if (id.includes('assist')) {
      return [
        'Quais são as principais proibições da NR-32 cobradas pela FGV?',
        'Qual o prazo para notificação de óbito por evento adverso no Notivisa (RDC 36)?',
        'Diferença entre Universalidade, Integralidade e Equidade no SUS (Lei 8.080)',
      ];
    }
    if (id.includes('med')) {
      return [
        'Resumo do pacote de 1 hora no manejo inicial de sepse',
        'Quando a notificação compulsória é obrigatória (suspeita vs confirmação)?',
        'Quais as 3 exceções do sigilo médico no Art. 73 do CEM?',
      ];
    }
    return [
      'Qual a natureza jurídica, vinculação e regime de pessoal da EBSERH (Lei 12.550)?',
      'Qual o prazo máximo dos contratos na Lei das Estatais (Lei 13.303/16)?',
      'Como funciona o controle social e a paridade de 50% na Lei 8.142/90?',
    ];
  }

  return [
    `Quais os tópicos de maior peso no edital ${exam.title}?`,
    `Como a banca ${exam.banca} costuma montar pegadinhas?`,
    'Monte um resumo rápido 80/20 da matéria mais importante do meu edital',
  ];
}
