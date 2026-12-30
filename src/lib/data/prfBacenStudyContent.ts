import { toDateOnlyString } from '../sm2.ts';
import type { DiscursivePrompt, Flashcard, SmartSubjectSummary } from '../types';

const todayStr = toDateOnlyString(new Date());

// ============================================================================
// PILAR 5A: FLASHCARDS SM-2 (24 CARDS — PRF 2027 & BACEN 2027 TODOS OS CARGOS)
// ============================================================================
export const PRF_BACEN_FLASHCARDS: Flashcard[] = [
  // PRF 2027 (8 cards)
  {
    id: 'fc-prf27-1',
    subjectName: 'Legislação de Trânsito (CTB • Bloco II)',
    topicName: 'Alcoolemia: Art. 165-A vs Art. 306',
    front: 'A recusa ao teste do etilômetro (Art. 165-A CTB) configura crime de trânsito?',
    back: 'NÃO! É infração administrativa gravíssima (multa 10x + suspensão da CNH por 12 meses). O CRIME (Art. 306) exige capacidade psicomotora alterada (≥ 0,3 mg/L de ar alveolar ou sinais constatados).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'CTB', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-2',
    subjectName: 'Direito Constitucional (Bloco III)',
    topicName: 'Competência da PRF',
    front: 'Qual é a destinação constitucional expressa da PRF no Art. 144, § 2º, da CF/88?',
    back: 'Patrulhamento OSTENSIVO das rodovias FEDERAIS. A PRF é órgão permanente, organizado e mantido pela União, estruturado em carreira — NÃO exerce polícia judiciária da União (função da PF).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'Constitucional', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-3',
    subjectName: 'Física Aplicada (Bloco I)',
    topicName: 'Colisões e Energia Cinética',
    front: 'Dobrar a velocidade de um veículo multiplica a energia cinética e a distância mínima de frenagem (atrito constante) por qual fator?',
    back: 'Por 4 (quadrado da velocidade)! Ec = m·v²/2. Pelo teorema trabalho-energia, F_atrito · d = m·v²/2 → d é proporcional a v².',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'Física', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-4',
    subjectName: 'Legislação de Trânsito (CTB • Bloco II)',
    topicName: 'Excesso de Velocidade (Art. 218 CTB)',
    front: 'Qual a classificação e penalidade para transitar em velocidade superior à máxima em mais de 50%?',
    back: 'Infração GRAVÍSSIMA (3x), penalidade de multa e SUSPENSÃO do direito de dirigir (processo administrativo autônomo). Até 20% = média; >20% a 50% = grave.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'CTB', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-5',
    subjectName: 'Direito Processual Penal (Bloco III)',
    topicName: 'Busca Veicular e Pessoal (Art. 244 CPP)',
    front: 'A busca pessoal/veicular independe de mandado judicial em quais situações?',
    back: 'No caso de prisão, ou quando houver FUNDADA SUSPEITA de que a pessoa oculte arma proibida ou objetos necessários à prova da infração (ex.: drogas/contrabando). Mero tirocínio subjetivo não basta (STJ/STF).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'CPP', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-6',
    subjectName: 'Legislação Especial (Bloco III)',
    topicName: 'Uso Diferenciado da Força (Lei 13.060/14)',
    front: 'Qual regra rege o uso de arma de fogo contra pessoa em fuga na Lei 13.060/2014?',
    back: 'É VEDADO disparar contra pessoa em fuga que esteja desarmada ou que não represente risco imediato de morte ou lesão aos agentes ou terceiros. Também é vedado contra veículo que desrespeite bloqueio sem risco imediato.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'Direitos Humanos', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-7',
    subjectName: 'Direitos Humanos (Bloco III)',
    topicName: 'Status dos Tratados de Direitos Humanos',
    front: 'Qual é o status hierárquico de um tratado internacional de direitos humanos aprovado pelo quórum comum (maioria simples)?',
    back: 'Status SUPRALEGAL (acima das leis ordinárias e abaixo da Constituição Federal — STF, RE 466.343). Só equivale a Emenda Constitucional se aprovado em 2 turnos nas 2 Casas por 3/5 (Art. 5º, § 3º, CF).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'Direitos Humanos', 'Cebraspe'],
  },
  {
    id: 'fc-prf27-8',
    subjectName: 'Legislação de Trânsito (CTB • Bloco II)',
    topicName: 'Crimes de Trânsito: Ação Penal',
    front: 'No homicídio culposo na direção de veículo automotor (Art. 302), quando a pena é aumentada de 1/3 até metade?',
    back: 'Se o agente: não possuir PPD/CNH; praticá-lo em faixa de pedestres ou calçada; deixar de prestar socorro (quando possível sem risco); ou conduzir transporte de passageiros no exercício da profissão.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['PRF', 'CTB', 'Cebraspe'],
  },

  // BACEN 2027 — Núcleo Comum & Auditor Perfil 1 (6 cards)
  {
    id: 'fc-bcb27-1',
    subjectName: 'Legislação e Ética',
    topicName: 'Autonomia do BCB (LC 179/2021)',
    front: 'Qual é o objetivo FUNDAMENTAL e quais são os objetivos acessórios do Banco Central segundo a LC 179/2021?',
    back: 'FUNDAMENTAL: assegurar a estabilidade de preços. ACESSÓRIOS (sem prejuízo do fundamental): zelar pela estabilidade do SFN, suavizar flutuações da atividade econômica e fomentar o pleno emprego.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Procurador', 'Cebraspe'],
  },
  {
    id: 'fc-bcb27-2',
    subjectName: 'Supervisão do SFN e do SPB',
    topicName: 'CMN vs BCB (Lei 4.595/64)',
    front: 'Qual a diferença essencial entre Conselho Monetário Nacional (CMN) e Banco Central do Brasil (BCB)?',
    back: 'CMN = órgão NORMATIVO superior (formula políticas e metas, não executa). BCB = órgão EXECUTOR/SUPERVISOR (emite moeda, executa política monetária, fiscaliza bancos e aplica sanções).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 1'],
  },
  {
    id: 'fc-bcb27-3',
    subjectName: 'Direito Adm., Comercial, Empresarial e Penal',
    topicName: 'PAS-BC (Lei 13.506/2017)',
    front: 'Quais os limites máximos de multa e de inabilitação no Processo Administrativo Sancionador do BCB?',
    back: 'Multa: até R$ 2 BILHÕES ou 0,5% da receita de serviços e produtos financeiros (o que for maior). Inabilitação para cargo de direção/administração: até 20 ANOS. Cabe recurso ao CRSFN.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 1', 'Procurador'],
  },
  {
    id: 'fc-bcb27-4',
    subjectName: 'Contabilidade de Instituições Financeiras',
    topicName: 'COSIF & Res. CMN 4.966/2021',
    front: 'O que mudou na mensuração de provisão para risco de crédito com a Resolução CMN 4.966/2021?',
    back: 'Migrou do modelo de PERDA INCORRIDA (antiga Res. 2.682/99) para o modelo de PERDA ESPERADA (em 3 estágios, alinhado à IFRS 9), considerando dados prospectivos e aumento significativo do risco de crédito.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 1'],
  },
  {
    id: 'fc-bcb27-5',
    subjectName: 'Finanças',
    topicName: 'Índice de Basileia e RWA',
    front: 'Como é calculado o Índice de Basileia e o que representa o RWA?',
    back: 'IB = Patrimônio de Referência (PR) / RWA (Ativos Ponderados pelo Risco: crédito + mercado + operacional). Quanto maior o risco do ativo, maior seu fator de ponderação (FPR) e mais capital mínimo é exigido.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 1', 'Perfil 2'],
  },
  {
    id: 'fc-bcb27-6',
    subjectName: 'Supervisão do SFN e do SPB',
    topicName: 'Instituição de Pagamento vs Instituição Financeira',
    front: 'Uma Instituição de Pagamento (IP) regulada pela Lei 12.865/2013 pode conceder empréstimos?',
    back: 'NÃO com recursos próprios em caráter privativo de IF! A IP executa serviços de pagamento (conta de pagamento, emissão de cartão, credenciamento). Para conceder crédito, precisa de licença específica (ex.: SCD/SEP ou banco).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 1'],
  },

  // BACEN 2027 — Auditor Perfil 2: Política Econômica (3 cards)
  {
    id: 'fc-bcb27-7',
    subjectName: 'Macroeconomia',
    topicName: 'Regra de Taylor e Princípio de Taylor',
    front: 'O que determina o Princípio de Taylor para a estabilidade da inflação no regime de metas?',
    back: 'Diante de um aumento de 1 p.p. na inflação esperada, o Banco Central deve elevar a taxa nominal de juros em MAIS de 1 p.p., garantindo elevação da taxa de juros REAL para arrefecer a demanda agregada.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 2'],
  },
  {
    id: 'fc-bcb27-8',
    subjectName: 'Macroeconomia',
    topicName: 'Dominância Fiscal',
    front: 'O que caracteriza um cenário de dominância fiscal?',
    back: 'Quando a trajetória explosiva da dívida pública faz com que aumentos na taxa de juros (Selic) elevem a percepção de risco soberano, depreciem o câmbio e acabem ACELERANDO a inflação em vez de contê-la.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 2'],
  },
  {
    id: 'fc-bcb27-9',
    subjectName: 'Estatística e Econometria',
    topicName: 'Hipóteses de Gauss-Markov & Endogeneidade',
    front: 'O que ocorre com o estimador de MQO quando há variável omitida correlacionada com um regressor?',
    back: 'Viola a exogeneidade estrita (E[u|X] ≠ 0), tornando o estimador de MQO VIESADO e INCONSISTENTE. Solução clássica: Variáveis Instrumentais (MQ2E) ou efeitos fixos (se a variável omitida for invariante no tempo).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 2', 'Perfil 3'],
  },

  // BACEN 2027 — Auditor Perfil 3: Inteligência de Dados (3 cards)
  {
    id: 'fc-bcb27-10',
    subjectName: 'Machine Learning, Ciência de Dados e IA',
    topicName: 'Métricas em Classes Desbalanceadas (Fraude/PLD)',
    front: 'Em um modelo de detecção de lavagem de dinheiro (0,5% positivos), por que Acurácia engana e qual métrica priorizar?',
    back: 'Prever tudo como "negativo" dá 99,5% de acurácia com zero utilidade! Deve-se usar Precision, Recall, F1-Score e principalmente PR-AUC (Precision-Recall AUC), avaliando o custo de falsos negativos vs falsos positivos.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 3'],
  },
  {
    id: 'fc-bcb27-11',
    subjectName: 'Fundamentos, Arquitetura e Bancos de Dados',
    topicName: 'SQL & Arquitetura Lakehouse',
    front: 'Qual a diferença entre WHERE e HAVING em SQL, e o que define um Data Lakehouse?',
    back: 'WHERE filtra linhas ANTES da agregação (GROUP BY); HAVING filtra grupos DEPOIS da agregação. Lakehouse combina armazenamento aberto de baixo custo do Data Lake (ex.: Parquet) com transações ACID e governança do Data Warehouse.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 3'],
  },
  {
    id: 'fc-bcb27-12',
    subjectName: 'Qualidade, Governança, LGPD e IA Responsável',
    topicName: 'LGPD: Anonimização vs Pseudonimização',
    front: 'Dados pseudonimizados estão fora do escopo da LGPD?',
    back: 'NÃO! Dados anonimizados (irreversíveis com meios técnicos razoáveis) não são dados pessoais (Art. 12 LGPD). Já dados pseudonimizados podem ser reidentificados por informação adicional mantida separadamente, permanecendo sujeitos à LGPD.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 3', 'Perfil 4'],
  },

  // BACEN 2027 — Auditor Perfil 4: Segurança Cibernética (2 cards)
  {
    id: 'fc-bcb27-13',
    subjectName: 'Governança, Normas e Privacidade',
    topicName: 'Resolução CMN 4.893/2021 (Nuvem no SFN)',
    front: 'Ao contratar nuvem relevante, a instituição financeira transfere a responsabilidade regulatória ao provedor?',
    back: 'NÃO! A responsabilidade pela segurança cibernética e conformidade permanece INTEGRALMENTE com a instituição financeira. Além disso, o contrato deve garantir acesso do BCB aos dados e avaliação prévia de país/jurisdição.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 4'],
  },
  {
    id: 'fc-bcb27-14',
    subjectName: 'Defesa Cibernética, Threat Intel e Incidentes',
    topicName: 'Ciclo de Resposta a Incidentes & Zero Trust',
    front: 'Quais são as 4 fases clássicas do NIST SP 800-61 e o princípio central de Zero Trust?',
    back: 'NIST 800-61: (1) Preparação; (2) Detecção e Análise; (3) Contenção, Erradicação e Recuperação; (4) Lições Aprendidas. Zero Trust: "Nunca confie, sempre verifique" — nenhuma rede interna é implicitamente confiável.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Auditor', 'Perfil 4'],
  },

  // BACEN 2027 — Técnico & Procurador (2 cards)
  {
    id: 'fc-bcb27-15',
    subjectName: 'Gestão Orçamentária e Financeira (Espec. • Peso 1,2)',
    topicName: 'Estágios da Despesa Pública (Lei 4.320/64)',
    front: 'Qual a ordem obrigatória dos estágios de execução da despesa orçamentária?',
    back: '1) EMPENHO (cria obrigação de pagamento); 2) LIQUIDAÇÃO (verifica o direito adquirido do credor com base em títulos/entrega); 3) PAGAMENTO (entrega efetiva do recurso ao credor).',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'FGV', 'Técnico'],
  },
  {
    id: 'fc-bcb27-16',
    subjectName: 'Direito do Sistema Financeiro e Monetário',
    topicName: 'Regimes Especiais (Lei 6.024/1974)',
    front: 'Qual o prazo máximo da intervenção do Banco Central em instituição financeira e o efeito imediato sobre os administradores?',
    back: 'Prazo máximo: 6 meses, prorrogável UMA vez por até mais 6 meses. Efeito imediato: suspensão do mandato dos administradores e INDISPONIBILIDADE de seus bens que estiveram sob gestão nos últimos 12 meses.',
    nextReviewDate: todayStr,
    intervalDays: 0,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['BACEN', 'Cebraspe', 'Procurador', 'Auditor', 'Perfil 1'],
  },
];

// ============================================================================
// PILAR 5B: RESUMOS 80/20 (12 RESUMOS — PRF 2027 & BACEN 2027 TODOS OS CARGOS)
// ============================================================================
export const PRF_BACEN_SUMMARIES: SmartSubjectSummary[] = [
  // PRF 2027 (4 resumos)
  {
    id: 'sum-prf27-ctb-alcool',
    subjectName: 'Legislação de Trânsito (CTB • Bloco II)',
    topicName: 'Alcoolemia e Recusa ao Etilômetro',
    banca: 'Cebraspe',
    title: 'CTB: Diferença entre Art. 165, 165-A e Crime do Art. 306',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A PRF diferencia com rigor cirúrgico a infração administrativa (tolerância zero) do crime de trânsito (exige prova de alteração psicomotora ou índice legal).',
    keyPoints: [
      'Art. 165 (Infração): qualquer concentração de álcool ≥ 0,05 mg/L (margem do etilômetro). Gravíssima, multa 10x + suspensão 12 meses.',
      'Art. 165-A (Recusa): recusar o teste gera exatamente a mesma punição administrativa do art. 165 — NÃO é crime autônomo.',
      'Art. 306 (Crime): exige ≥ 0,30 mg/L de ar alveolar, ≥ 6 dg/L de sangue OU conjunto de sinais de alteração psicomotora.',
      'STF (ADI 4103 / RE 1224374): a constitucionalidade do Art. 165-A foi confirmada; não viola o direito à não autoincriminação.',
    ],
    bancaTrapAlert:
      'O Cebraspe afirma que "basta a recusa ao bafômetro para configurar o crime do art. 306" ou que "a suspensão do art. 165-A é de 6 meses". Ambas são ERRADAS.',
    mnemonic: '165 e 165-A = ADM (10x + 12 meses). 306 = CRIME (0,3 mg/L ou sinais).',
    hotArticles: ['Art. 165, CTB', 'Art. 165-A, CTB', 'Art. 306, CTB'],
    tags: ['PRF', 'PRF 2027', 'CTB', 'Cebraspe'],
  },
  {
    id: 'sum-prf27-fisica-colisao',
    subjectName: 'Física Aplicada (Bloco I)',
    topicName: 'Cinemática, Energia e Colisões',
    banca: 'Cebraspe',
    title: 'Física na PRF: Frenagem, Impulso e Colisões',
    incidence: 'Alta (80/20)',
    coreConcept:
      'Na PRF, Física não é abstrata: quase toda questão modela acidentes rodoviários, frenagem no asfalto e colisões elásticas ou inelásticas.',
    keyPoints: [
      'Distância de frenagem com atrito constante: d = v² / (2 · μ · g). Independe da massa do veículo!',
      'Quantidade de movimento (Q = m·v) se conserva em TODA colisão isolada (elástica, parcialmente elástica ou inelástica).',
      'Energia cinética SÓ se conserva na colisão perfeitamente elástica; em colisões inelásticas (veículos grudados), parte vira calor/deformação.',
      'Conversão obrigatória: km/h ÷ 3,6 = m/s (ex.: 108 km/h = 30 m/s; 72 km/h = 20 m/s).',
    ],
    bancaTrapAlert:
      'O Cebraspe diz que "um caminhão mais pesado precisa de maior distância de frenagem com o mesmo coeficiente de atrito". Falso no modelo ideal sem arrasto, pois a massa cancela!',
    mnemonic: 'Na batida: Q sempre fica, Ec só na elástica!',
    hotArticles: ['Conservação de Q', 'Teorema Trabalho-Energia'],
    tags: ['PRF', 'PRF 2027', 'Física', 'Cebraspe'],
  },
  {
    id: 'sum-prf27-const-seg',
    subjectName: 'Direito Constitucional (Bloco III)',
    topicName: 'Segurança Pública (Art. 144 CF/88)',
    banca: 'Cebraspe',
    title: 'Art. 144: PRF, PF, PM, PC e Polícias Penais',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O Art. 144 é garantia certa em toda prova da PRF. Domine quem faz policiamento ostensivo vs polícia judiciária e a abrangência de cada órgão.',
    keyPoints: [
      'PRF (§ 2º): patrulhamento OSTENSIVO das rodovias FEDERAIS. Órgão permanente da União.',
      'PF (§ 1º): apurar infrações contra União/autarquias, tráfico internacional, contrabando, descaminho e polícia judiciária da União.',
      'TCO (Termo Circunstanciado): STF reconheceu que a PRF pode lavrar TCO em crimes de menor potencial ofensivo (ADI 6245).',
      'Inviolabilidade domiciliar (Art. 5º, XI): ingresso sem mandado apenas em flagrante (com fundadas razões), desastre, prestar socorro ou de dia com ordem judicial.',
    ],
    bancaTrapAlert:
      'O Cebraspe tenta estender a atribuição constitucional da PRF para "rodovias estaduais" ou "funções de polícia judiciária". Errado.',
    mnemonic: 'PRF = Ostensivo Federal. PF = Judiciária da União.',
    hotArticles: ['Art. 144, § 2º, CF/88', 'Art. 5º, XI, CF/88'],
    tags: ['PRF', 'PRF 2027', 'Constitucional', 'Cebraspe'],
  },
  {
    id: 'sum-prf27-dh-forca',
    subjectName: 'Direitos Humanos (Bloco III)',
    topicName: 'Uso da Força e Garantias Internacionais',
    banca: 'Cebraspe',
    title: 'Uso Diferenciado da Força e Hierarquia de Tratados',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O uso da força policial obedece estritamente à legalidade, necessidade, proporcionalidade, moderação e conveniência (Lei 13.060/2014).',
    keyPoints: [
      'Hierarquia de tratados de DH: quórum 3/5 em 2 turnos nas 2 Casas = Emenda Constitucional; quórum comum = Supralegal.',
      'Uso de arma de fogo: último recurso absoluto, apenas diante de risco imediato de morte ou lesão grave.',
      'Disparo contra veículo em fuga ou pessoa desarmada fugindo é vedado sem risco imediato.',
      'Proibição de tortura (Art. 5º, XLIII e Lei 9.455/97): inafiançável e insuscetível de graça ou anistia.',
    ],
    bancaTrapAlert:
      'Pegadinha recorrente: incluir "tortura" entre os crimes imprescritíveis. São IMPRESCRITÍVEIS apenas Racismo e Ação de Grupos Armados (RAÇÃO). Tortura é inafiançável e insuscetível de graça/anistia.',
    mnemonic: 'Imprescritível = RA-ÇÃO. Inafiançável/Sem graça = 3TH (Tortura, Tráfico, Terrorismo, Hediondos).',
    hotArticles: ['Lei 13.060/14', 'Art. 5º, § 3º, CF/88'],
    tags: ['PRF', 'PRF 2027', 'Direitos Humanos', 'Cebraspe'],
  },

  // BACEN 2027 (8 resumos cobrindo TODOS os cargos/perfis)
  {
    id: 'sum-bcb27-lc179',
    subjectName: 'Legislação e Ética',
    topicName: 'Autonomia Operacional do Banco Central',
    banca: 'FGV',
    title: 'LC 179/2021: Mandatos, Objetivos e Demissão no BCB',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A LC 179/2021 transformou o Banco Central em autarquia de natureza especial sem vinculação a Ministério, com autonomia técnica, operacional, administrativa e financeira.',
    keyPoints: [
      'Objetivo FUNDAMENTAL: assegurar a estabilidade de preços.',
      'Objetivos acessórios (sem prejuízo do fundamental): estabilidade do SFN, suavizar flutuações e fomentar pleno emprego.',
      'Diretoria: 1 Presidente + 8 Diretores, sabatinados pelo Senado, com mandatos fixos de 4 anos NÃO coincidentes com o Presidente da República.',
      'Exoneração pelo Presidente da República: a pedido, por enfermidade, condenação judicial/improbidade OU comprovado e recorrente desempenho insuficiente (mediante proposta do CMN e aprovação pela maioria absoluta do Senado).',
    ],
    bancaTrapAlert:
      'A FGV adora criar um caso prático em que o Presidente da República exonera diretamente o presidente do BCB por "divergência na taxa Selic". Inadmissível sem as hipóteses legais!',
    mnemonic: '4 anos DESALINHADOS: Presidente do BC começa no 3º ano do mandato presidencial.',
    hotArticles: ['Arts. 1º–5º, LC 179/21'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Auditor', 'Procurador'],
  },
  {
    id: 'sum-bcb27-p1-sfn',
    subjectName: 'Supervisão do SFN e do SPB',
    topicName: 'COSIF, Basileia III, SPB e Pix',
    banca: 'FGV',
    title: 'Auditor P1: Supervisão Prudencial, RWA e Perda Esperada',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O Perfil 1 combina supervisão bancária (Basileia/RWA), inovação (Pix/Open Finance/Drex) e contabilidade financeira moderna (Res. CMN 4.966/2021).',
    keyPoints: [
      'Segmentação prudencial (Res. CMN 4.553/17): divide instituições de S1 (risco sistêmico) a S5 (simplificado) para proporcionalidade regulatória.',
      'Res. CMN 4.966/21: substitui perda incorrida por PERDA ESPERADA em 3 estágios.',
      'Pix: arranjo de pagamentos instantâneos instituído e operado (infraestrutura SPI) pelo BCB — liquidação bruta em tempo real.',
      'Lei 9.613/98 (PLD/FTP): identificação (KYC), registro, comunicação ao COAF e controles internos eficazes.',
    ],
    bancaTrapAlert:
      'A FGV frequentemente atribui ao CMN funções executivas (como "emitir moeda" ou "aplicar multa em banco") — tudo isso é do BCB.',
    mnemonic: 'CMN manda (norma). BCB faz e pune (executa e supervisiona).',
    hotArticles: ['Res. CMN 4.966/21', 'Lei 12.865/13', 'Lei 13.506/17'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Auditor', 'Perfil 1'],
  },
  {
    id: 'sum-bcb27-p2-macro',
    subjectName: 'Macroeconomia',
    topicName: 'Metas de Inflação, Taylor e Dominância Fiscal',
    banca: 'FGV',
    title: 'Auditor P2: Política Monetária, Mundell-Fleming e Econometria',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O Perfil 2 cobra rigorosamente teoria macroeconômica aplicada à política monetária brasileira e econometria de séries temporais.',
    keyPoints: [
      'Princípio de Taylor: aumento na inflação exige aumento MAIS que proporcional nos juros nominais (juro real sobe).',
      'Trindade Impossível (Mundell-Fleming): impossível manter simultaneamente câmbio fixo, livre mobilidade de capitais e política monetária autônoma.',
      'Dominância fiscal: dívida insustentável pode inverter o canal de juros (alta da Selic deprecia câmbio e pressiona inflação).',
      'Econometria: raiz unitária (ADF) → regressão espúria em séries não estacionárias; exceção: cointegração (Engle-Granger / Johansen → VECM).',
    ],
    bancaTrapAlert:
      'FGV costuma perguntar o efeito da política fiscal expansionista em câmbio flutuante com livre mobilidade de capitais: aprecia o câmbio e gera efeito deslocamento (crowding out) nas exportações líquidas!',
    mnemonic: 'Flutuante + Capital Livre = Monetária FORTE, Fiscal FRACA (deslocada).',
    hotArticles: ['Modelo Mundell-Fleming', 'Regra de Taylor', 'VAR/VECM'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Auditor', 'Perfil 2'],
  },
  {
    id: 'sum-bcb27-p3-dados',
    subjectName: 'Machine Learning, Ciência de Dados e IA',
    topicName: 'ML, Inferência Causal, SQL e LGPD',
    banca: 'FGV',
    title: 'Auditor P3: Ciência de Dados, Engenharia ETL e IA Responsável',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O Perfil 3 exige domínio equilibrado entre engenharia de dados (SQL, Spark, Lakehouse), estatística/inferência e IA generativa/governança.',
    keyPoints: [
      'Data Leakage (vazamento de dados): aplicar normalização ou SMOTE ANTES do split treino/teste infla falsamente a validação.',
      'Regularização: Lasso (L1) zera coeficientes (seleção de variáveis); Ridge (L2) encolhe sem zerar.',
      'Métricas desbalanceadas: priorize PR-AUC, F1, Precision/Recall em vez de acurácia.',
      'LGPD + IA: explicabilidade (SHAP/LIME), monitoramento de drift e vedação de decisões automatizadas sem direito a revisão (Art. 20 LGPD).',
    ],
    bancaTrapAlert:
      'Na FGV, atenção a confundir "dados pseudonimizados" com "dados anonimizados" — somente os anonimizados deixam de ser dados pessoais sob a LGPD.',
    mnemonic: 'L1 (Lasso) = Zera. L2 (Ridge) = Encolhe. Split SEMPRE antes de escalar!',
    hotArticles: ['Art. 12 e Art. 20, LGPD'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Auditor', 'Perfil 3'],
  },
  {
    id: 'sum-bcb27-p4-cyber',
    subjectName: 'Defesa Cibernética, Threat Intel e Incidentes',
    topicName: 'Zero Trust, Res. CMN 4.893 e OWASP',
    banca: 'FGV',
    title: 'Auditor P4: Segurança Cibernética, Nuvem e Regulação do SFN',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O Perfil 4 cobra defesa ativa (MITRE ATT&CK, SIEM/SOAR), nuvem/Kubernetes, criptografia moderna e normas de cibersegurança do Banco Central.',
    keyPoints: [
      'Res. CMN 4.893/21: política cibernética obrigatória, plano de resposta a incidentes e contratação de nuvem SEM transferir responsabilidade regulatória.',
      'Zero Trust: verificação explícita contínua, menor privilégio e premissa de violação (assume breach).',
      'AppSec & IA: OWASP Top 10 (Broken Access Control, Injection, SSRF) + riscos de LLMs (Prompt Injection, Data Poisoning).',
      'Criptografia: AES-256 (simétrica), RSA/ECDSA (assimétrica), TLS 1.3 com Perfect Forward Secrecy (ECDHE), KMS/HSM para gestão de chaves.',
    ],
    bancaTrapAlert:
      'Questões da FGV sobre nuvem em bancos afirmam que "a responsabilidade pelos controles de segurança pode ser transferida ao provedor via SLA". Falso!',
    mnemonic: 'Nuvem terceiriza operação, NUNCA terceiriza responsabilidade.',
    hotArticles: ['Res. CMN 4.893/21', 'Res. BCB 85/21', 'NIST CSF 2.0'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Auditor', 'Perfil 4'],
  },
  {
    id: 'sum-bcb27-tec-afo',
    subjectName: 'Gestão Orçamentária e Financeira (Espec. • Peso 1,2)',
    topicName: 'Ciclo Orçamentário e Estágios da Despesa',
    banca: 'FGV',
    title: 'Técnico BACEN: PPA/LDO/LOA, Empenho e Peso 1,2',
    incidence: 'Alta (80/20)',
    coreConcept:
      'No Edital nº 2/2026 (Técnico), as 50 questões específicas valem peso 1,2 (60 dos 90 pontos!). Dominar AFO e Dir. Const./Adm. define a aprovação.',
    keyPoints: [
      'PPA (4 anos: diretrizes/objetivos/metas); LDO (anual: metas fiscais e prioridades); LOA (anual: orçamento fiscal, seguridade e investimento).',
      'Despesa: Empenho → Liquidação → Pagamento. É vedada despesa sem prévio empenho (Art. 60, Lei 4.320/64).',
      'Receita: Previsão → Lançamento → Arrecadação → Recolhimento (conta única do Tesouro).',
      'Créditos adicionais: Suplementar (reforço), Especial (sem dotação prévia), Extraordinário (guerra/calamidade — dispensa lei prévia, MP/decreto).',
    ],
    bancaTrapAlert:
      'A FGV troca "crédito especial" (despesa nova prevista sem urgência, exige lei) por "crédito extraordinário" (urgente e imprevisível).',
    mnemonic: 'Despesa = E-L-P. Receita = P-L-A-R.',
    hotArticles: ['Art. 165, CF/88', 'Lei 4.320/64', 'LC 101/00'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Técnico'],
  },
  {
    id: 'sum-bcb27-tec-ti',
    subjectName: 'Letramento em Tecnologia (Geral • Peso 1,0)',
    topicName: 'IA Generativa, Dados e Segurança Digital',
    banca: 'FGV',
    title: 'Técnico BACEN: 10 Questões de Letramento em Tecnologia',
    incidence: 'Alta (80/20)',
    coreConcept:
      'Representa 1/3 de todo o Módulo I (10 de 30 questões!). Cobra uso crítico de IA generativa, colaboração em nuvem e segurança contra engenharia social.',
    keyPoints: [
      'IA Generativa: alucinações (gerar dados plausíveis mas falsos), viés de treinamento, vazamento de dados sensíveis em prompts públicos.',
      'Engenharia social: phishing (e-mail), smishing (SMS), vishing (voz) — defesa: verificação em dois fatores (MFA) e canal oficial.',
      'Ransomware: sequestro de dados por criptografia — principal mitigação preventiva é backup offline (regra 3-2-1) + patches.',
      'Cloud: IaaS (infraestrutura), PaaS (plataforma/runtime), SaaS (software pronto como serviço).',
    ],
    bancaTrapAlert:
      'FGV gosta de afirmar que "antivírus sozinho elimina risco de alucinação ou phishing". Errado: exige governança, validação humana e MFA.',
    mnemonic: 'Backup 3-2-1: 3 cópias, 2 mídias, 1 fora do local (offline).',
    hotArticles: ['Lei 13.709/18 (LGPD)'],
    tags: ['BACEN', 'BACEN 2027', 'FGV', 'Técnico'],
  },
  {
    id: 'sum-bcb27-proc-dir',
    subjectName: 'Direito do Sistema Financeiro e Monetário',
    topicName: 'Procurador BCB: PAS, Regimes Especiais e Sigilo',
    banca: 'Cebraspe',
    title: 'Procurador BACEN: Pilares Jurídicos do Sistema Financeiro',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A atuação do Procurador do BCB une contencioso da Fazenda Pública, regulação prudencial e regimes de resolução bancária.',
    keyPoints: [
      'Lei 6.024/74: intervenção (até 6 + 6 meses) e liquidação extrajudicial geram indisponibilidade dos bens dos ex-administradores (últimos 12 meses).',
      'LC 105/01: sigilo bancário é relativo; Fisco pode requisitar sem ordem judicial nas hipóteses do art. 6º (RE 601.314 STF).',
      'Lei 13.506/17: termo de compromisso no PAS não implica confissão de culpa, mas suspende o processo sancionador.',
      'Prerrogativas processuais: prazo em dobro (Art. 183 CPC) e remessa necessária (Art. 496 CPC, com exceções de valor/precedente).',
    ],
    bancaTrapAlert:
      'Cebraspe cobra que "a assinatura de termo de compromisso no BCB exige confissão quanto aos fatos". ERRADO (Art. 11, § 2º, Lei 13.506/17)!',
    mnemonic: 'Termo de Compromisso = Suspende, NÃO confessa.',
    hotArticles: ['Lei 6.024/74', 'LC 105/01', 'Lei 13.506/17'],
    tags: ['BACEN', 'BACEN 2027', 'Cebraspe', 'Procurador'],
  },
];

// ============================================================================
// PILAR 6: TEMAS DE DISCURSIVA (7 TEMAS — PRF 2027 + TODOS OS CARGOS BACEN)
// ============================================================================
export const PRF_BACEN_DISCURSIVE_PROMPTS: DiscursivePrompt[] = [
  {
    id: 'disc-prf-2027-transito',
    title: 'PRF 2027: Segurança Viária, Alcoolemia e Uso Diferenciado da Força',
    banca: 'Cebraspe',
    institution: 'PRF',
    role: 'Policial Rodoviário Federal (Projetado)',
    year: 2027,
    area: 'Policial',
    motivatingText:
      'A redução de sinistros graves nas rodovias federais depende tanto da fiscalização rigorosa de condutas de risco — especialmente a combinação álcool e direção — quanto do respeito estrito às garantias fundamentais durante as abordagens policiais.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Diferencie a infração administrativa da recusa ao etilômetro (Art. 165-A do CTB) do crime de embriaguez ao volante (Art. 306), indicando as sanções aplicáveis.',
        maxPoints: 7.0,
      },
      {
        id: 't2',
        description:
          'Analise a competência constitucional da PRF (Art. 144, § 2º, CF/88) e a legitimidade para lavratura do TCO em infrações de menor potencial ofensivo.',
        maxPoints: 6.5,
      },
      {
        id: 't3',
        description:
          'Explique os princípios do uso diferenciado da força (Lei 13.060/2014) e as restrições ao emprego de arma de fogo contra veículos em fuga.',
        maxPoints: 6.5,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Texto dissertativo de até 30 linhas abordando: (1) tolerância zero administrativa no art. 165 e recusa no art. 165-A (multa 10x + suspensão 12 meses), distinta do crime do art. 306 (0,3 mg/L ou sinais de alteração psicomotora); (2) patrulhamento ostensivo das rodovias federais e possibilidade de TCO (ADI 6245); (3) legalidade, necessidade, proporcionalidade e vedação de disparo contra fuga sem risco imediato.',
    suggestedDraft:
      'A atuação da Polícia Rodoviária Federal (PRF) nas rodovias federais concilia repressão qualificada a delitos e proteção ativa à vida no trânsito, sempre vinculada à legalidade constitucional.\n\nNo combate à alcoolemia, o Código de Trânsito Brasileiro distingue claramente as esferas administrativa e penal. A recusa ao teste do etilômetro, prevista no art. 165-A, constitui infração administrativa gravíssima, punida com multa decuplicada e suspensão do direito de dirigir por doze meses, cuja constitucionalidade foi chancelada pelo STF. Já o crime do art. 306 exige a comprovação de capacidade psicomotora alterada, seja por concentração igual ou superior a 0,3 mg/L de ar alveolar, seja por sinais clínicos atestados.\n\nSob o prisma institucional, o art. 144, § 2º, da Constituição Federal atribui à PRF o patrulhamento ostensivo das rodovias federais, incluindo a lavratura de termo circunstanciado de ocorrência em infrações de menor potencial ofensivo. Ademais, toda abordagem deve observar a Lei nº 13.060/2014, pautando-se pela proporcionalidade e necessidade, vedado o uso de arma de fogo contra veículo ou pessoa em fuga que não represente risco imediato.',
  },
  {
    id: 'disc-bacen-p1-2027',
    title: 'BACEN 2027 (Perfil 1): Regulação Prudencial, Perda Esperada e Pix',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 1: Supervisão do SFN',
    year: 2027,
    area: 'Fiscal',
    motivatingText:
      'Com o avanço de instituições de pagamento, arranjos instantâneos e a adoção integral do modelo de perda esperada (Res. CMN 4.966/2021), a supervisão prudencial do Banco Central enfrenta desafios inéditos de estabilidade financeira.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Explique a transição da perda incorrida para a perda esperada no risco de crédito (Res. CMN 4.966/2021) e seu impacto no capital regulatório.',
        maxPoints: 10.0,
      },
      {
        id: 't2',
        description:
          'Diferencie instituições financeiras de instituições de pagamento (Lei 12.865/2013) e aponte os instrumentos sancionatórios da Lei 13.506/2017.',
        maxPoints: 10.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Resposta técnica até 30 linhas (20 pts — formato de uma das 2 questões discursivas do Edital nº 1/2026 BCB/FGV). Abordar estágios 1, 2 e 3 da perda esperada, relação com PR/RWA/Índice de Basileia, vedação de crédito privativo para IPs e tetos de R$ 2 bilhões / 20 anos de inabilitação na Lei 13.506/2017.',
  },
  {
    id: 'disc-bacen-p2-2027',
    title: 'BACEN 2027 (Perfil 2): Dominância Fiscal e Credibilidade Monetária',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 2: Política Econômica',
    year: 2027,
    area: 'Fiscal',
    motivatingText:
      'Em economias emergentes sujeitas a prêmios de risco fiscal elevados, a eficácia da taxa básica de juros na ancoragem das expectativas inflacionárias pode ser severamente comprometida pela interação entre política fiscal e monetária.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Explique o mecanismo econômico da dominância fiscal e como ela distorce o Princípio de Taylor na condução do regime de metas para a inflação.',
        maxPoints: 10.0,
      },
      {
        id: 't2',
        description:
          'Discuta o papel da autonomia operacional do Banco Central (LC 179/2021) na redução do viés inflacionário e na ancoragem de expectativas.',
        maxPoints: 10.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Análise macroeconômica até 30 linhas (20 pts): explicar equação de sustentabilidade da dívida, efeito de elevação de juros sobre risco país, depreciação cambial e inflação; citar modelo de inconsistência temporal (Kydland-Prescott / Barro-Gordon) e mandatos fixos não coincidentes da LC 179/2021.',
  },
  {
    id: 'disc-bacen-p3-2027',
    title: 'BACEN 2027 (Perfil 3): ML na Prevenção à Lavagem de Dinheiro e IA Responsável',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 3: Inteligência de Dados',
    year: 2027,
    area: 'Administrativa',
    motivatingText:
      'A supervisão financeira baseada em dados utiliza algoritmos de aprendizado de máquina para detectar transações atípicas e potenciais indícios de lavagem de dinheiro em bases massivas com extremo desbalanceamento de classes.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Justifique a escolha de métricas adequadas (PR-AUC, F1, Precision/Recall) e estratégias contra data leakage na validação temporal do modelo.',
        maxPoints: 10.0,
      },
      {
        id: 't2',
        description:
          'Apresente requisitos de explicabilidade (SHAP/LIME), anonimização/LGPD e governança de risco de modelo (drift e viés) no setor público.',
        maxPoints: 10.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Resposta técnica até 30 linhas (20 pts): demonstrar inadequação da acurácia em classes raras, separação temporal de treino/teste, prevenção de vazamento, explicabilidade para auditoria e observância aos arts. 12 e 20 da LGPD.',
  },
  {
    id: 'disc-bacen-p4-2027',
    title: 'BACEN 2027 (Perfil 4): Nuvem Crítica no SFN e Arquitetura Zero Trust',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Auditor — Perfil 4: Segurança Cibernética',
    year: 2027,
    area: 'Administrativa',
    motivatingText:
      'A migração de serviços financeiros essenciais para ambientes multinuvem e contêineres amplia a agilidade operacional, mas introduz riscos de cadeia de suprimentos, configuração incorreta e movimentação lateral.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Analise as obrigações da Resolução CMN nº 4.893/2021 na contratação de computação em nuvem relevante, destacando a vedação à transferência de responsabilidade.',
        maxPoints: 10.0,
      },
      {
        id: 't2',
        description:
          'Proponha controles técnicos baseados em Zero Trust, segurança de Kubernetes (RBAC/secrets) e ciclo de resposta a incidentes (NIST) para reduzir o raio de impacto.',
        maxPoints: 10.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Resposta técnica até 30 linhas (20 pts): citar responsabilidade integral da IF, acesso do BCB aos dados, microssegmentação, OAuth2/OIDC+MFA, criptografia KMS/HSM, RBAC mínimo em K8s e fases NIST SP 800-61.',
  },
  {
    id: 'disc-bacen-tecnico-2027',
    title: 'BACEN 2027 (Técnico): IA Generativa, Ética Pública e Eficiência Estatal',
    banca: 'FGV',
    institution: 'Banco Central do Brasil',
    role: 'Técnico — Suporte Técnico-Administrativo (Redação 60 pts)',
    year: 2027,
    area: 'Administrativa',
    motivatingText:
      'Redija texto dissertativo-argumentativo (20 a 30 linhas, até 60 pontos — modelo oficial do Edital nº 2/2026) discutindo como o Estado brasileiro pode incorporar ferramentas de Inteligência Artificial generativa no atendimento e na gestão administrativa sem comprometer a proteção de dados, a transparência e a inclusão cidadã.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Apresente tese clara equilibrando ganhos de produtividade/eficiência administrativa com riscos de alucinação, viés e exclusão digital.',
        maxPoints: 20.0,
      },
      {
        id: 't2',
        description:
          'Desenvolva argumentos fundamentados em princípios da Administração Pública (Art. 37, CF/88), LGPD e supervisão humana obrigatória.',
        maxPoints: 20.0,
      },
      {
        id: 't3',
        description:
          'Conclua com proposta prática de governança, capacitação de servidores e transparência no uso da tecnologia.',
        maxPoints: 20.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Redação dissertativo-argumentativa (20 a 30 linhas, 60 pts) com introdução, dois parágrafos de desenvolvimento articulados e conclusão propositiva. Valorizar coesão, clareza, impessoalidade e respeito estrito à LGPD e ao princípio da eficiência.',
  },
  {
    id: 'disc-bacen-procurador-2027',
    title: 'BACEN 2027 (Procurador): Sigilo Bancário, PAS e Intervenção Extrajudicial',
    banca: 'Cebraspe',
    institution: 'Banco Central do Brasil',
    role: 'Procurador do Banco Central (Projetado • AGU/Cebraspe)',
    year: 2027,
    area: 'Jurídica',
    motivatingText:
      'No exercício da advocacia pública especializada do Banco Central, a defesa da higidez do Sistema Financeiro Nacional envolve medidas cautelares drásticas, regimes especiais e compatibilização com garantias individuais.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Discorra sobre a relatividade do sigilo bancário (LC 105/2001) à luz da jurisprudência do STF quanto à requisição direta pela administração tributária.',
        maxPoints: 7.0,
      },
      {
        id: 't2',
        description:
          'Explique os efeitos da intervenção e da liquidação extrajudicial (Lei 6.024/1974) sobre os bens dos administradores e o curso dos juros/ações.',
        maxPoints: 7.0,
      },
      {
        id: 't3',
        description:
          'Aborde a natureza jurídica do termo de compromisso no PAS do BCB (Lei 13.506/2017) e a ausência de confissão de culpa.',
        maxPoints: 6.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      'Texto jurídico de até 30 linhas citando LC 105/2001 (art. 6º e RE 601.314/STF), Lei 6.024/1974 (indisponibilidade por 12 meses e suspensão de ações na liquidação) e Lei 13.506/2017 (termo de compromisso como instrumento consensual sem confissão).',
  },
];
