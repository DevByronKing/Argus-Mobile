import type { SmartSubjectSummary } from '../types';
import { PRF_BACEN_SUMMARIES } from './prfBacenStudyContent.ts';

export const INITIAL_MICRO_SUMMARIES: SmartSubjectSummary[] = [
  {
    id: 'sum-tjsp-cpc-prazos',
    subjectName: 'Direito Processual Civil',
    topicName: 'Prazos Processuais & Tutelas (Arts. 219 e 300 CPC)',
    banca: 'Vunesp / FCC / FGV',
    title: 'Contagem de Prazos Úteis e Tutela de Urgência no CPC',
    incidence: 'Alta (80/20)',
    coreConcept:
      'No CPC/2015, os prazos processuais contados em dias computam exclusivamente os dias úteis, excluindo o dia do começo e incluindo o do vencimento.',
    keyPoints: [
      'Regra Geral (Art. 219): Dias úteis aplicam-se SOMENTE a prazos processuais (prescrição e decadência continuam em dias corridos).',
      'Ministério Público, Fazenda Pública e Defensoria possuem prazo em DOBRO para suas manifestações (Arts. 180, 183 e 186).',
      'Tutela Antecipada (Art. 300, § 3º): Vedada quando houver perigo de irreversibilidade dos efeitos da decisão.',
      'Recesso Forense (Art. 220): Suspende o curso do prazo processual entre 20 de dezembro e 20 de janeiro.',
    ],
    bancaTrapAlert:
      'Vunesp e FCC tentam dizer que prazos de decadência/prescrição também correm em dias úteis ou que Defensoria tem prazo em quádruplo. ERRADO!',
    mnemonic: 'PROCESSUAL = ÚTEIS. MATERIAL = CORRIDOS. Faz/MP/Defensoria = DOBRO.',
    hotArticles: ['Art. 219 CPC', 'Art. 224 CPC', 'Art. 300 CPC'],
    tags: ['Tribunais', 'TJ-SP', 'TRT', 'TRF', 'Vunesp', 'FCC', 'OAB'],
  },
  {
    id: 'sum-trt-teletrabalho-gestante',
    subjectName: 'Direito do Trabalho & CLT',
    topicName: 'Teletrabalho & Estabilidade Gestante (CLT)',
    banca: 'FCC / FGV',
    title: 'Teletrabalho (Lei 14.442/22) e Estabilidade no Contrato a Termo',
    incidence: 'Alta (80/20)',
    coreConcept:
      'Após a Lei 14.442/22, apenas o teletrabalhador por produção ou tarefa é dispensado de controle de jornada; a gestante tem estabilidade mesmo no contrato de experiência.',
    keyPoints: [
      'Art. 62, III da CLT: Teletrabalho por unidade de TEMPO tem direito a horas extras; apenas por produção/tarefa fica sem controle de ponto.',
      'Súmula 244, III, TST & Tema 497/STF: Gestante em contrato por prazo determinado (experiência) TEM estabilidade até 5 meses após o parto.',
      'Equiparação Salarial (Art. 461 CLT): Diferença máxima de 4 anos na empresa e 2 anos na função.',
      'Independe da ciência prévia do empregador sobre a gravidez no ato da dispensa.',
    ],
    bancaTrapAlert:
      'A FCC adora afirmar que TODO empregado em home office é isento de controle de ponto (redação antiga revogada em 2022).',
    mnemonic: '4 anos na CASA, 2 na FUNÇÃO (Art. 461 CLT). Produção = Sem ponto; Tempo = Com ponto.',
    hotArticles: ['Art. 62, III CLT', 'Art. 461 CLT', 'Súmula 244 TST'],
    tags: ['Tribunais', 'TRT', 'FCC', 'OAB', 'Direito do Trabalho'],
  },
  {
    id: 'sum-bancario-sfn-pix',
    subjectName: 'Conhecimentos Bancários',
    topicName: 'Sistema Financeiro Nacional (CMN/BACEN) e LCI/LCA/FGC',
    banca: 'Cesgranrio',
    title: 'Estrutura do SFN e Garantias do FGC (Caixa & BB)',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O CMN é órgão normativo máximo do SFN (define meta da inflação); o BACEN executa e supervisiona as normas monetárias.',
    keyPoints: [
      'CMN (Normativo): Composto por Ministro da Fazenda, Ministro do Planejamento e Presidente do BACEN — NÃO executa redesconto nem emite moeda.',
      'BACEN (Supervisor/Executivo): Executa política monetária, autoriza instituições e emite papel-moeda.',
      'FGC (R$ 250 mil): Cobre CDB, RDB, Poupança, LCI e LCA; NÃO cobre fundos de investimento, debêntures, CRI nem CRA.',
      'Isenção de IR PF + FGC simultâneos: LCI e LCA.',
    ],
    bancaTrapAlert:
      'A Cesgranrio troca quem fixa a meta de inflação (CMN, não BACEN) e mistura CRI/Debêntures com cobertura do FGC.',
    mnemonic: 'CMN = Manda (Normativo). BACEN = Executa. LCI/LCA = IR Zero + FGC.',
    hotArticles: ['Lei 4.595/1964', 'Resolução CMN 4.222/2013'],
    tags: ['Bancária', 'Caixa', 'Banco do Brasil', 'Cesgranrio', 'Administrativa'],
  },
  {
    id: 'sum-lia-reforma',
    subjectName: 'Direito Administrativo',
    topicName: 'Improbidade Administrativa (Lei 14.230/21)',
    banca: 'Cebraspe / FGV / Vunesp',
    title: 'Raio-X da Nova Lei de Improbidade (O que as bancas cobram)',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A Lei 14.230/21 extinguiu expressamente a modalidade culposa de ato de improbidade administrativa, exigindo dolo específico para qualquer sanção da lei.',
    keyPoints: [
      'Extinção da Improbidade Culposa: Somente condutas com DOLO ESPECÍFICO configuram ato ímprobo.',
      'Prazo Prescricional Unificado: 8 anos contados a partir da data do fato (art. 23). Interrupções reiniciam pela metade (4 anos).',
      'Rol do Art. 11 (Princípios) agora é TAXATIVO: Condutas não listadas expressamente não configuram improbidade funcional.',
      'Legitimidade Exclusiva: Apenas o Ministério Público tem legitimidade para a ação de improbidade (pessoa jurídica lesada atua como assistente).',
    ],
    bancaTrapAlert:
      'A banca vai tentar te seduzir com "culpa gravíssima equivalente a dolo". NÃO CAIA: culpa grave não é dolo!',
    mnemonic:
      'P-I-P-O-C-A: Prescrição em 8 anos; Inexistência de culpa; Princípios com rol taxativo; Órgão exclusivo é o MP.',
    hotArticles: [
      'Art. 1º, § 1º da Lei 8.429/92',
      'Art. 11 da Lei 8.429/92',
      'Art. 23 da Lei 8.429/92',
    ],
    tags: ['Direito Administrativo', 'Tribunais', 'Policial', 'Fiscal', 'Cebraspe', 'FGV'],
  },
  {
    id: 'sum-dir-const-inviolabilidade',
    subjectName: 'Direito Constitucional',
    topicName: 'Inviolabilidade Domiciliar (Art. 5º, XI CF/88)',
    banca: 'Cebraspe / Vunesp',
    title: 'Regras de Ouro da Entrada em Domicílio',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A casa é asilo inviolável do indivíduo. A entrada sem consentimento é exceção constitucional taxativa com regras diurnas e noturnas bem delimitadas.',
    keyPoints: [
      'De Dia e de Noite: Flagrante delito, desastre natural ou prestar socorro a vítimas.',
      'Apenas Durante o Dia: Determinação judicial (mandado de busca e apreensão).',
      'Conceito Amplo de Casa: Inclui quartos de hotel ocupados, escritórios profissionais e boleias de caminhão (se utilizada como moradia).',
      'Tema 280/STF: Entrada noturna em flagrante delito exige "fundadas razões" objetivas e justificadas a posteriori.',
    ],
    bancaTrapAlert:
      'Mandado judicial executado às 22h é NULO e gera responsabilidade por abuso de autoridade.',
    mnemonic:
      'F-D-S (Flagrante, Desastre, Socorro) = Qualquer hora. Mandado do Juiz = Só com a luz do Sol.',
    hotArticles: ['Art. 5º, XI da CF/88', 'Tema 280 STF', 'Art. 22 da Lei 13.869/19'],
    tags: ['Direito Constitucional', 'Policial', 'Tribunais', 'Cebraspe', 'Vunesp'],
  },
  {
    id: 'sum-penal-ponte-ouro',
    subjectName: 'Direito Penal',
    topicName: 'Iter Criminis: Desistência Voluntária & Arrependimento Eficaz',
    banca: 'Cebraspe / FGV / FCC',
    title: 'Ponte de Ouro vs Ponte de Prata (Art. 15 vs 16 CP)',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A desistência voluntária e o arrependimento eficaz afastam a tipicidade da tentativa, fazendo o agente responder apenas pelos atos já praticados.',
    keyPoints: [
      'Fórmula de Frank: "Posso prosseguir, mas não quero" (Art. 15 - Desistência Voluntária). Se "Quero prosseguir, mas não posso", é TENTATIVA.',
      'Arrependimento Eficaz: O agente esgota todos os atos executórios, mas age para impedir o resultado consumativo com sucesso.',
      'Consequência Jurídica: Desclassificação para os crimes já consumados (ex: responde por lesão corporal leve em vez de tentativa de homicídio).',
      'Arrependimento Posterior (Art. 16 - Ponte de Prata): Crime sem violência/grave ameaça, reparação do dano até o recebimento da denúncia (reduz pena de 1/3 a 2/3).',
    ],
    bancaTrapAlert:
      'A banca diz que o agente responde por tentativa de homicídio com pena diminuída. FALSO! Na desistência voluntária e arrependimento eficaz, NÃO HÁ tentativa!',
    mnemonic:
      'Ponte de OURO (Art. 15): O crime inicial SOME, só sobram os atos anteriores. Ponte de PRATA (Art. 16): O crime CONTINUA, mas a pena DIMINUI.',
    hotArticles: ['Art. 15 do Código Penal', 'Art. 16 do Código Penal'],
    tags: ['Direito Penal', 'Policial', 'OAB', 'Cebraspe', 'FGV'],
  },
  {
    id: 'sum-proc-penal-inquerito',
    subjectName: 'Processo Penal',
    topicName: 'Inquérito Policial: Características & Arquivamento',
    banca: 'Cebraspe / FGV',
    title: 'DNA do Inquérito Policial (As 7 Características)',
    incidence: 'Alta (80/20)',
    coreConcept:
      'O inquérito policial é procedimento administrativo pré-processual, inquisitivo, sigiloso e informativo, presidido pelo Delegado de Polícia.',
    keyPoints: [
      'Características Inegociáveis: Escrito, Dispensável, Sigiloso, Inquisitivo, Oficial, Oficioso e Indisponível (Delegado não pode arquivar IP - art. 17 CPP).',
      'Súmula Vinculante 14 do STF: O defensor tem direito de acessar os elementos de prova JÁ DOCUMENTADOS que digam respeito ao exercício do direito de defesa.',
      'Diligências em andamento (ex: interceptação telefônica em curso) NÃO precisam ser franqueadas à defesa.',
      'Valor Probatório Relativo: Elementos colhidos no IP não fundamentam condenação isoladamente (art. 155 CPP), salvo provas cautelares, não repetíveis e antecipadas.',
    ],
    bancaTrapAlert:
      'A banca afirma que "o delegado de polícia arquivou o inquérito após verificar a atipicidade". NUNCA! O Delegado JAMAIS pode arquivar autos de inquérito.',
    mnemonic:
      'O-F-I-C-I-O-S-O: Oficial, Formal (escrito), Indisponível, Cautelar, Inquisitivo, Oficioso, Sigiloso, Obrigatório.',
    hotArticles: ['Art. 17 do CPP', 'Art. 155 do CPP', 'Súmula Vinculante 14 STF'],
    tags: ['Processo Penal', 'Policial', 'PF', 'PRF', 'Cebraspe'],
  },
  {
    id: 'sum-etica-oab-incompatibilidade',
    subjectName: 'Ética Profissional OAB',
    topicName: 'Incompatibilidade vs Impedimento (Arts. 27 a 30 EAOAB)',
    banca: 'FGV (Exame de Ordem)',
    title: 'Guia Definitivo: Quem Pode e Quem Não Pode Advogar',
    incidence: 'Ponto Crítico',
    coreConcept:
      'A incompatibilidade determina a proibição total do exercício da advocacia; o impedimento determina a proibição parcial para certas causas ou pessoas.',
    keyPoints: [
      'Incompatibilidade (Total - Art. 28): Magistrados, membros do MP, chefes do Poder Executivo, policiais e militares na ativa, ocupantes de cargos de direção bancária.',
      'Impedimento (Parcial - Art. 30): Servidores públicos em geral não podem advogar contra a Fazenda Pública que os remunera; Parlamentares não podem advogar contra entidades públicas.',
      'Técnico e Analista Judiciário: São INCOMPATÍVEIS com a advocacia (art. 28, IV do EAOAB), mesmo que fora do expediente forense.',
      'Suspensão vs Cancelamento: Incompatibilidade temporária gera SUSPENSÃO da inscrição; incompatibilidade definitiva gera CANCELAMENTO.',
    ],
    bancaTrapAlert:
      'A FGV adora inventar que servidor do TJ pode advogar na área trabalhista porque o TJ é Justiça Estadual. ERRADO: servidores do Judiciário são 100% incompatíveis!',
    mnemonic:
      'IN-compatível = IN-tolerância total (zero advocacia). IM-pedido = IM-posto um limite (pode advogar, menos contra quem te paga).',
    hotArticles: ['Art. 27 a 30 do Estatuto da OAB (Lei 8.906/94)'],
    tags: ['Ética OAB', 'OAB', 'Jurídica', 'FGV'],
  },
  {
    id: 'sum-tributario-decadencia',
    subjectName: 'Direito Tributário',
    topicName: 'Decadência no Lançamento por Homologação',
    banca: 'FGV / FCC',
    title: 'Termo Inicial da Decadência Tributária (Tema 163/STJ)',
    incidence: 'Alta (80/20)',
    coreConcept:
      'A decadência extingue o direito do Fisco constituir o crédito tributário. O termo inicial varia se houve ou não antecipação de pagamento pelo contribuinte.',
    keyPoints: [
      'Houve pagamento antecipado (mesmo parcial) e SEM fraude: Prazo de 5 anos conta da DATA DO FATO GERADOR (art. 150, § 4º do CTN).',
      'NÃO houve pagamento antecipado OU com dolo/fraude: Prazo de 5 anos conta do PRIMEIRO DIA DO EXERCÍCIO SEGUINTE àquele em que o lançamento poderia ter sido efetuado (art. 173, I do CTN).',
      'Súmula Vinculante 8 do STF: São inconstitucionais normas estaduais ou municipais que fixem prazo decadencial diferente de 5 anos.',
      'Súmula 555 do STJ: Na hipótese de declaração com fraude, aplica-se o art. 173, I, mesmo havendo recolhimento antecipado.',
    ],
    bancaTrapAlert:
      'A FGV coloca um caso onde o contribuinte pagou 10% do valor e pergunta quando decai. A regra muda do art. 173 para o art. 150, § 4º!',
    mnemonic:
      'Pagou nem que seja um tostão? Conta do Fato Gerador! Não pagou nada ou houve fraude? Conta de 1º de Janeiro do ano seguinte!',
    hotArticles: ['Art. 150, § 4º do CTN', 'Art. 173, I do CTN', 'Súmula Vinculante 8 STF'],
    tags: ['Direito Tributário', 'Fiscal', 'SEFAZ', 'Receita Federal', 'OAB', 'FGV'],
  },
  ...PRF_BACEN_SUMMARIES,
];
