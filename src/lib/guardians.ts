import type { GuardianAnimal, GuardianAnimalId, StudentProfile } from './types';

const AVATAR_IMAGES: Record<GuardianAnimalId, number> = {
  gaviao: require('../../assets/avatars/gaviao.webp'),
  coruja: require('../../assets/avatars/coruja.webp'),
  lobo: require('../../assets/avatars/lobo.webp'),
  leao: require('../../assets/avatars/leao.webp'),
  raposa: require('../../assets/avatars/raposa.webp'),
  onca: require('../../assets/avatars/onca.webp'),
  fenix: require('../../assets/avatars/fenix.webp'),
};

export const GUARDIAN_ANIMALS: GuardianAnimal[] = [
  {
    id: 'gaviao',
    name: 'Gavião Real',
    title: 'O Olho Cirúrgico Fiscal',
    emoji: '🦅',
    archetype: 'Auditor Implacável',
    superpower: 'Radar de Inconsistências & Números',
    cognitiveStyle:
      'Visão panorâmica de 360º sobre demonstrações contábeis, legislação tributária e minúcias de enunciados longos da FGV.',
    motto: '"Nenhum centavo nem detalhe de edital escapa ao olhar clínico."',
    bonus: '+18% Imunidade a Pegadinhas — Dir. Administrativo e Português FGV/Cebraspe',
    idealBancas: ['FGV', 'Cebraspe'],
    bestForCareers: ['Receita Federal (AFRFB)', 'SEFAZ (Auditor Fiscal)', 'TCU / TCE', 'ISS'],
    accentColor: '#14B8A6',
    stats: {
      foco: 96,
      velocidade: 84,
      resiliencia: 90,
      estrategia: 97,
    },
    image: AVATAR_IMAGES.gaviao,
  },
  {
    id: 'coruja',
    name: 'Coruja Atena',
    title: 'A Guardiã da Sabedoria Jurídica',
    emoji: '🦉',
    archetype: 'Mestre Analítico',
    superpower: 'Memória Fotográfica de Leis e Artigos',
    cognitiveStyle:
      'Análise minuciosa de lei seca, busca ativa de exceções e memória enciclopédica de jurisprudência.',
    motto: '"Nas entrelinhas da lei reside a chave da posse."',
    bonus: '+22% Retenção em Legislação Tributária, Penal e Lei Seca',
    idealBancas: ['FCC', 'Vunesp'],
    bestForCareers: ['Magistratura', 'Defensoria Pública', 'Analista Judiciário', 'Ministério Público'],
    accentColor: '#3B82F6',
    stats: {
      foco: 98,
      velocidade: 80,
      resiliencia: 92,
      estrategia: 95,
    },
    image: AVATAR_IMAGES.coruja,
  },
  {
    id: 'lobo',
    name: 'Lobo-Guará',
    title: 'O Estrategista Tático',
    emoji: '🐺',
    archetype: 'Resistência de Elite',
    superpower: 'Stamina de Maratona & Sangue Frio Cebraspe',
    cognitiveStyle:
      'Cálculo frio de risco na pontuação líquida Cebraspe, velocidade de tiro curto e constância em maratonas de prova.',
    motto: '"Um passo em falso custa um ponto; o foco absoluto garante a farda."',
    bonus: '+15% Desempenho em Provas com Mais de 100 Questões',
    idealBancas: ['Cebraspe'],
    bestForCareers: ['Polícia Federal (PF)', 'PRF', 'Polícia Civil', 'Perícia Criminal'],
    accentColor: '#F59E0B',
    stats: {
      foco: 90,
      velocidade: 96,
      resiliencia: 98,
      estrategia: 92,
    },
    image: AVATAR_IMAGES.lobo,
  },
  {
    id: 'leao',
    name: 'Leão Soberano',
    title: 'O Líder de Carreiras de Estado',
    emoji: '🦁',
    archetype: 'Dominância Mental',
    superpower: 'Autoridade em Questões de Alta Dificuldade',
    cognitiveStyle:
      'Oratória, estruturação de peças jurídicas de alta pontuação, fundamentação constitucional e postura vencedora.',
    motto: '"Questão difícil é só a que ainda não aprendi."',
    bonus: '+20% em Questões Nível Difícil (Nível II/III Cebraspe e FGV)',
    idealBancas: ['Cebraspe', 'FGV'],
    bestForCareers: ['Procuradorias (AGU, PGE, PGM)', 'Diplomacia (CACD)', 'Cartórios', 'Tribunais'],
    accentColor: '#EAB308',
    stats: {
      foco: 95,
      velocidade: 88,
      resiliencia: 92,
      estrategia: 90,
    },
    image: AVATAR_IMAGES.leao,
  },
  {
    id: 'raposa',
    name: 'Raposa Ágil',
    title: 'A Mestre dos Atalhos Lógicos',
    emoji: '🦊',
    archetype: 'Lógica e Argúcia',
    superpower: 'Desmontagem de Distratores em 30 Segundos',
    cognitiveStyle:
      'Identificação imediata da lógica sentencial, eliminação de alternativas por contradição e gestão impecável do tempo de prova.',
    motto: '"Cada alternativa errada é uma pista para a certa."',
    bonus: '+25% Precisão em Raciocínio Lógico e Interpretação',
    idealBancas: ['FGV', 'Cesgranrio'],
    bestForCareers: ['Técnico Judiciário', 'Carreiras Bancárias (BB, Caixa)', 'Analista de Gestão'],
    accentColor: '#EC4899',
    stats: {
      foco: 90,
      velocidade: 94,
      resiliencia: 82,
      estrategia: 97,
    },
    image: AVATAR_IMAGES.raposa,
  },
  {
    id: 'onca',
    name: 'Onça Pintada',
    title: 'A Guardiã da Velocidade de Prova',
    emoji: '🐆',
    archetype: 'Velocidade de Prova',
    superpower: 'Resposta Acelerada com Alta Precisão sob Pressão',
    cognitiveStyle:
      'Resistência metabólica e psicológica para ciclos longos de estudo (Ciclo Meirelles), consistência diária e ritmo acelerado.',
    motto: '"Fui treinado para vencer no tempo que os outros travam."',
    bonus: '+30% Velocidade Média por Questão (< 90s/questão)',
    idealBancas: ['Cebraspe', 'Vunesp'],
    bestForCareers: ['Editais Pós-Edital', 'Ciclos Intensivos 6h+', 'TJ-SP / Tribunais'],
    accentColor: '#D97706',
    stats: {
      foco: 85,
      velocidade: 99,
      resiliencia: 88,
      estrategia: 85,
    },
    image: AVATAR_IMAGES.onca,
  },
  {
    id: 'fenix',
    name: 'Fênix Dourada',
    title: 'A Guardiã da Regeneração Cognitiva',
    emoji: '🔥',
    archetype: 'Imortal da Posse',
    superpower: 'Regeneração Cognitiva Pós-Derrota',
    cognitiveStyle:
      'Domínio holístico de todas as bancas, transformação imediata de erros do Caderno em acertos consistentes até a nomeação.',
    motto: '"Cada reprova foi só o aquecimento."',
    bonus: '+35% Performance Após Revisar Erros no Modo Revanche',
    idealBancas: ['Todas'],
    bestForCareers: ['Todas as Carreiras', 'Magistratura & MP', 'Auditores Fiscais'],
    accentColor: '#F97316',
    stats: {
      foco: 93,
      velocidade: 85,
      resiliencia: 100,
      estrategia: 92,
    },
    image: AVATAR_IMAGES.fenix,
  },
];

/**
 * Normaliza IDs legados ou variantes (ex: 'lobo_guara' do backend/doc -> 'lobo').
 */
export function normalizeGuardianId(id?: string | null): GuardianAnimalId {
  const clean = (id || '').trim().toLowerCase();
  if (clean === 'lobo_guara' || clean === 'lobo-guara') return 'lobo';
  const found = GUARDIAN_ANIMALS.find((g) => g.id === clean);
  return found ? found.id : 'gaviao';
}

export function getGuardianById(id?: string | null): GuardianAnimal {
  const normalized = normalizeGuardianId(id);
  return GUARDIAN_ANIMALS.find((g) => g.id === normalized) || GUARDIAN_ANIMALS[0];
}

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: 'Concurseiro(a)',
  warName: 'Águia Tática',
  targetCareer: 'fiscal',
  targetExamTitle: 'SEFAZ-SP & Fiscos Estaduais - Auditor Fiscal',
  targetBanca: 'FGV',
  weakSubject: 'Direito Administrativo',
  dailyHoursGoal: 4,
  experienceLevel: 'intermediario',
  guardianAnimalId: 'gaviao',
  mainPainPoint: 'pegadinhas',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
