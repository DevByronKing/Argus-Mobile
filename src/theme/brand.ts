/**
 * ============================================================================
 * IDENTIDADE VISUAL & DNA CONCEITUAL DO ARGUS
 * ============================================================================
 * Fonte única da verdade para geometria do emblema oficial, paleta institucional,
 * taglines e assinaturas da marca compartilhadas por todo o app.
 */

export const ARGUS_BRAND = {
  name: 'Argus',
  tagline: 'Precisão Editorial. Vigilância Cognitiva.',
  shortTagline: 'Estudo de Alta Precisão',
  subtitle: 'Inteligência para Concursos',
  archetype: 'O Estrategista Vigilante',

  colors: {
    obsidian: '#080C14',
    navy: '#0F172A',
    slateBorder: '#334155',
    paper: '#F8FAFC',
    cobalt: '#2563EB',
    electricBlue: '#3B82F6',
    cyan: '#38BDF8',
    cyanEditorial: '#0284C7',
    emerald: '#059669',
    amber: '#D97706',
    crimson: '#E11D48',
  },

  /**
   * Geometria oficial do emblema Argus (viewBox 0 0 100 100):
   * - Ápice Alado "A" (compasso arquitetônico + vetor ascendente + asas de vigilância)
   * - Núcleo Diamante Ciano (Olho de Argos — foco cirúrgico e motor de IA)
   */
  geometry: {
    viewBox: '0 0 100 100',
    markViewBox: '10 12 80 72',
    squircleRadiusRatio: 0.24,
    apexPath:
      'M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z',
    diamondPath: 'M50 38.5 L58 53 L50 67.5 L42 53 Z',
  },
} as const;
