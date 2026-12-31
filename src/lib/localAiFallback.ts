import type { DiscursiveEvaluation, DiscursiveLineError } from './types';

function normalize(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const STOPWORDS = new Set([
  'para', 'como', 'sobre', 'entre', 'pelo', 'pela', 'pelos', 'pelas', 'mais',
  'menos', 'isso', 'essa', 'esse', 'esta', 'este', 'cada', 'seus', 'suas',
  'como', 'quando', 'onde', 'qual', 'quais', 'que', 'dos', 'das', 'nos', 'nas',
  'com', 'sem', 'por', 'uma', 'uns', 'umas', 'nao', 'sim', 'ser', 'ter', 'foi',
  'seu', 'sua', 'ate', 'todo', 'toda', 'apresente', 'explique', 'analise',
  'diferencie', 'indique', 'descreva', 'abordar', 'discorra', 'discuta', 'cite',
]);

function extractKeywords(source: string): string[] {
  const tokens = normalize(source)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return Array.from(new Set(tokens)).slice(0, 12);
}

/**
 * Motor local determinístico de correção discursiva (garante funcionamento 100%
 * mesmo sem conexão ou em falha/timeout da API em nuvem).
 */
export function evaluateDiscursiveLocally(payload: {
  essayText: string;
  promptTitle: string;
  banca: string;
  motivatingText: string;
  mandatoryTopics: { id: string; description: string; maxPoints: number }[];
  minLines: number;
  maxLines: number;
  totalLinesUsed: number;
  officialAnswerModel?: string;
}): DiscursiveEvaluation {
  const text = payload.essayText.trim();
  const normText = normalize(text);
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const totalMaxPoints = Math.max(
    10,
    Number(
      payload.mandatoryTopics
        .reduce((acc, t) => acc + (t.maxPoints || 0), 0)
        .toFixed(2)
    )
  );
  const cutOffScore = Number((totalMaxPoints * 0.5).toFixed(2));

  // Avaliação por tópico obrigatório
  let topicsScoreSum = 0;
  const strengths: string[] = [];
  const improvements: string[] = [];

  const criteriaGrades: DiscursiveEvaluation['criteriaGrades'] =
    payload.mandatoryTopics.map((topic, idx) => {
      const keywords = extractKeywords(
        `${topic.description} ${payload.officialAnswerModel || ''}`
      );
      const hits = keywords.filter((kw) => {
        const stem = kw.length >= 6 ? kw.slice(0, 5) : kw;
        return normText.includes(stem);
      });
      const ratio = keywords.length > 0 ? hits.length / keywords.length : 0.6;
      const coverage = Math.min(1, Math.max(0.25, ratio * 1.35 + (wordCount >= 140 ? 0.12 : 0)));
      const score = Number((topic.maxPoints * coverage).toFixed(2));
      topicsScoreSum += score;

      const status: 'excelente' | 'adequado' | 'insuficiente' =
        coverage >= 0.8 ? 'excelente' : coverage >= 0.55 ? 'adequado' : 'insuficiente';

      if (status === 'excelente') {
        strengths.push(`Boa cobertura conceitual no quesito ${idx + 1}.`);
      } else {
        improvements.push(
          `Aprofunde o quesito ${idx + 1}: "${topic.description.slice(0, 80)}${topic.description.length > 80 ? '…' : ''}".`
        );
      }

      return {
        name: `Quesito ${idx + 1}`,
        description: topic.description,
        score,
        maxScore: topic.maxPoints,
        status,
        feedback:
          status === 'excelente'
            ? 'Vocabulário técnico alinhado ao espelho oficial e boa articulação argumentativa.'
            : status === 'adequado'
              ? 'Abordagem correta, porém pode citar mais fundamentos legais ou termos técnicos específicos.'
              : 'Menção superficial ou ausente. Traga definição direta, base legal e aplicação prática.',
      };
    });

  // Estrutura, coesão e densidade
  const cohesiveMarkers = [
    'portanto', 'alem disso', 'contudo', 'entretanto', 'ademais', 'conforme',
    'desse modo', 'assim', 'sob o prisma', 'por conseguinte', 'logo', 'entanto',
  ];
  const cohesiveHits = cohesiveMarkers.filter((m) => normText.includes(m)).length;
  const hasLegalRef = /\b(art\.|lei\s*n|cf\/88|constituicao|lc\s*\d|rdc|nr-32|stf|stj)\b/.test(normText);

  if (cohesiveHits >= 2) {
    strengths.push('Bom encadeamento coesivo entre os parágrafos.');
  } else {
    improvements.push('Inclua conectivos formais (Ademais, Sob esse prisma, Portanto) para elevar a fluência.');
  }
  if (hasLegalRef) {
    strengths.push('Fundamentação normativa/jurisprudencial presente no texto.');
  } else {
    improvements.push('Cite expressamente artigos de lei, normas ou precedentes aplicáveis ao tema.');
  }
  if (lines.length >= 2 || text.length >= 300) {
    strengths.push('Organização dissertativa em blocos de desenvolvimento.');
  }

  // Checagem de erros de linha e descontos gramaticais
  const lineErrors: DiscursiveLineError[] = [];
  const rawLines = text.split('\n');
  rawLines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    if (/\b(pra|pro|a gente|tipo assim|coisa)\b/i.test(trimmed)) {
      lineErrors.push({
        lineNumber: index + 1,
        originalText: trimmed.slice(0, 70),
        suggestedCorrection: 'Substitua por registro formal ("para", "a Administração", "aspecto").',
        errorType: 'vocabulário_jurídico',
        explanation: 'Marcas de oralidade reduzem a nota de adequação linguística.',
      });
    } else if (/^[a-zà-ÿ]/.test(trimmed)) {
      lineErrors.push({
        lineNumber: index + 1,
        originalText: trimmed.slice(0, 70),
        suggestedCorrection: trimmed[0].toUpperCase() + trimmed.slice(1, 70),
        errorType: 'gramatical',
        explanation: 'Início de parágrafo deve utilizar letra maiúscula.',
      });
    } else if (trimmed.length > 420 && !trimmed.includes('. ')) {
      lineErrors.push({
        lineNumber: index + 1,
        originalText: `${trimmed.slice(0, 70)}…`,
        suggestedCorrection: 'Divida em dois períodos curtos com ponto final.',
        errorType: 'clareza',
        explanation: 'Períodos excessivamente longos prejudicam a clareza sob correção da banca.',
      });
    }
  });

  const linePenalty =
    payload.totalLinesUsed < payload.minLines
      ? Math.min(totalMaxPoints * 0.2, (payload.minLines - payload.totalLinesUsed) * 0.2)
      : 0;
  const gramDiscount = Number(Math.min(totalMaxPoints * 0.15, lineErrors.length * 0.4 + linePenalty).toFixed(2));
  const finalScore = Number(Math.max(0, Math.min(totalMaxPoints, topicsScoreSum - gramDiscount)).toFixed(2));
  const passed = finalScore >= cutOffScore;

  if (payload.totalLinesUsed < payload.minLines) {
    improvements.push(
      `Seu texto ficou abaixo do mínimo recomendado (${payload.totalLinesUsed}/${payload.minLines} linhas). Expanda a argumentação.`
    );
  }

  return {
    finalScore,
    passed,
    cutOffScore,
    criteriaGrades,
    grammaticalDiscounts: gramDiscount,
    totalLinesUsed: payload.totalLinesUsed,
    lineErrors: lineErrors.slice(0, 5),
    overallFeedback: passed
      ? `Correção Argus (Análise Local • Régua ${payload.banca}): desempenho consistente (${finalScore}/${totalMaxPoints} pts), acima da linha de corte de ${cutOffScore} pts. Continue refinando citações literais e precisão vocabular.`
      : `Correção Argus (Análise Local • Régua ${payload.banca}): nota ${finalScore}/${totalMaxPoints} pts, abaixo do corte de ${cutOffScore} pts. Foque em cobrir diretamente cada quesito obrigatório e atingir a faixa de ${payload.minLines}–${payload.maxLines} linhas.`,
    strengths: strengths.length > 0 ? strengths : ['Texto enviado dentro do tema proposto.'],
    improvements:
      improvements.length > 0
        ? improvements
        : ['Revise o espelho oficial para lapidar termos técnicos finais.'],
    improvedVersion:
      payload.officialAnswerModel ||
      `Estruture sua resposta em 3 blocos: introdução retomando o problema central de "${payload.promptTitle}", desenvolvimento respondendo diretamente a cada quesito obrigatório com citação legal e conclusão propositiva.`,
    evaluatedAt: new Date().toISOString(),
  };
}

export function generateDiagnosisLocally(payload: {
  questionStatement: string;
  banca: string;
  subject: string;
  topic: string;
  selectedOptionText: string;
  isCorrect: boolean;
  confidenceLevel: 'alta' | 'media' | 'chute';
  knownLawArticle?: string;
  knownExplanation?: string;
  knownTrap?: string;
}): {
  source: string;
  errorType: 'pegadinha_banca' | 'lacuna_teorica' | 'leitura_apressada' | 'curva_esquecimento';
  officialArticle: string;
  exactLawQuote: string;
  bancaTrapIdentified: string;
  actionableAdvice: string;
  flashcardFront: string;
  flashcardBack: string;
  reviewIntervalDays: number;
} {
  const errorType: 'pegadinha_banca' | 'lacuna_teorica' | 'leitura_apressada' | 'curva_esquecimento' =
    payload.isCorrect
      ? payload.confidenceLevel === 'chute'
        ? 'curva_esquecimento'
        : 'pegadinha_banca'
      : payload.confidenceLevel === 'alta'
        ? 'pegadinha_banca'
        : payload.confidenceLevel === 'chute'
          ? 'lacuna_teorica'
          : 'leitura_apressada';

  const article = payload.knownLawArticle || `${payload.subject} — ${payload.topic}`;
  const explanation =
    payload.knownExplanation ||
    `Revise os fundamentos de ${payload.topic} em ${payload.subject}, observando as exceções mais cobradas pela banca ${payload.banca}.`;
  const trap =
    payload.knownTrap ||
    `A banca ${payload.banca} costuma trocar palavras-chave, prazos ou exceções legais em ${payload.topic}.`;

  const actionableAdvice = payload.isCorrect
    ? payload.confidenceLevel === 'chute'
      ? `Você acertou no chute em ${payload.topic}. Salve este card no SM-2 para consolidar a regra em memória de longo prazo.`
      : `Excelente domínio em ${payload.topic}! Revise apenas a pegadinha principal para manter a precisão sob pressão.`
    : errorType === 'pegadinha_banca'
      ? `Você marcou com confiança alta e caiu em armadilha da ${payload.banca}. Destaque a palavra restritiva no enunciado antes de responder.`
      : errorType === 'leitura_apressada'
        ? `Atenção aos detalhes de leitura em ${payload.topic}. Sublinhe sujeito, prazo e exceções antes de confirmar a alternativa.`
        : `Lacuna conceitual identificada em ${payload.topic}. Leia o resumo 80/20 do tema e refaça no Modo Revanche em 24h.`;

  return {
    source: 'argus_local_engine',
    errorType,
    officialArticle: article,
    exactLawQuote: explanation,
    bancaTrapIdentified: trap,
    actionableAdvice,
    flashcardFront: `[${payload.banca}] ${payload.topic}: qual regra ou exceção decide a questão?`,
    flashcardBack: `${explanation} • Pegadinha: ${trap}`,
    reviewIntervalDays: payload.isCorrect ? (payload.confidenceLevel === 'alta' ? 6 : 2) : 1,
  };
}
