export interface UniversityBranding {
  appName: string;
  departmentEn: string;
  departmentFa: string;
  universityEn: string;
  universityFa: string;
  departmentCode: string;
  version: string;
}

/**
 * Easily configurable university branding for any Mathematics & Applications department.
 */
export const UNIVERSITY_BRANDING: UniversityBranding = {
  appName: 'EulerLab',
  departmentEn: 'Department of Mathematics & Applications',
  departmentFa: 'دانشکده ریاضی و کاربردها',
  universityEn: 'Institute for Pure & Applied Mathematical Sciences',
  universityFa: 'پژوهشکده علوم ریاضی محض و کاربردی',
  departmentCode: 'MATH-APP',
  version: '2.4.0',
};

export interface AiModelOption {
  id: string;
  name: string;
  badgeEn: string;
  badgeFa: string;
  provider: string;
  personaInstruction: string;
}

export const FREE_WORKERS_AI_MODELS: AiModelOption[] = [
  {
    id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    name: 'Meta Llama 3.3 70B',
    badgeEn: 'General Proofs',
    badgeFa: 'اثبات‌های عمومی',
    provider: 'Workers AI · Meta',
    personaInstruction: 'Emphasize clear theorem statements, structured lemma-by-lemma proofs, and rigorous academic prose.',
  },
  {
    id: '@cf/google/gemma-3-12b-it',
    name: 'Google Gemma 3 12B',
    badgeEn: 'Concise Theory',
    badgeFa: 'نظریه خلاصه',
    provider: 'Workers AI · Google',
    personaInstruction: 'Provide crisp, concise mathematical intuition followed by exact formal definitions.',
  },
  {
    id: '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b',
    name: 'DeepSeek R1 Qwen 32B',
    badgeEn: 'Deep Reasoning',
    badgeFa: 'استدلال عمیق',
    provider: 'Workers AI · DeepSeek',
    personaInstruction: 'Walk step-by-step through algebraic manipulations, boundary conditions, and edge-case counterexamples.',
  },
  {
    id: '@cf/qwen/qwen2.5-coder-32b-instruct',
    name: 'Qwen 2.5 Coder 32B',
    badgeEn: 'Numerical & Python',
    badgeFa: 'محاسبات عددی',
    provider: 'Workers AI · Qwen',
    personaInstruction: 'Include clean, reproducible Python (NumPy/SciPy/SymPy) or MATLAB numerical verification alongside the mathematical formulation.',
  },
];

export const DEFAULT_MONTHLY_LIMITS = {
  messages: 300,
  tokens: 250000,
};
