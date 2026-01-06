export type Secretaria = 
  | 'SAUDE'
  | 'S.D.U'
  | 'ASSISTÊNCIA SOCIAL'
  | 'SECRETARIA DE GOVERNO'
  | 'REGULAÇÃO URBANA'
  | 'SEMMA'
  | 'RELAÇÕES INSTITUCIONAIS'
  | 'PROCURADORIA'
  | 'FISCALIZAÇÃO E CONTROLE'
  | 'ARTICULAÇÃO POLITICA'
  | 'INFRAESTRUTURA'
  | 'FAZENDA'
  | 'COMUNICAÇÃO'
  | 'LICITAÇÃO'
  | 'ADMINISTRAÇÃO'
  | 'HABITAÇÃO'
  | 'CULTURA'
  | 'TRABALHO'
  | 'POLITICA PUBLICA PRA MULHERES'
  | 'ARTICULAÇÃO METROPOLITANA'
  | 'SEGURANÇA PUBLICA'
  | 'AÇÃO INTEGRADA'
  | 'GABINETE PREFEITO'
  | 'APARECIDA PREVV'
  | 'INDUSTRIA E COMERCIO'
  | 'EDUCAÇÃO'
  | 'SECRETARIA DO ESPORTE E LAZER'
  | 'PREFEITURA-PMAG'
  | 'CIÊNCIA, TECNOLOGIA E INOVAÇÃO';

export interface Processo {
  id?: string;
  numero_processo: string;
  numero_contrato: string;
  fornecedor: string; // Campo livre para adicionar qualquer fornecedor
  tipo_processo: string; // Campo livre para adicionar qualquer tipo
  secretaria: Secretaria;
  status: string;
  data_movimentacao: Date;
  observacoes: string;
  criado_em?: any;
}

export interface ProcessoFiltro {
  fornecedor?: string | null;
  tipo_processo?: string | null;
  secretaria?: Secretaria | null;
}

// Sugestões de fornecedores (opcionais)
export const FORNECEDORES_SUGESTOES: string[] = [
  'OI.SA',
  'CLARO.SA',
  'BR DIGITAL',
  'PRODATA'
];

// Sugestões de tipos de processo (opcionais)
export const TIPOS_PROCESSO_SUGESTOES: string[] = [
  'PAGAMENTO',
  'TERMO ADITIVO',
  'ATO INDENIZATORIO',
  'PROCESSO DIGITAL'
];

export const SECRETARIAS: Secretaria[] = [
  'SAUDE',
  'S.D.U',
  'ASSISTÊNCIA SOCIAL',
  'SECRETARIA DE GOVERNO',
  'REGULAÇÃO URBANA',
  'SEMMA',
  'RELAÇÕES INSTITUCIONAIS',
  'PROCURADORIA',
  'FISCALIZAÇÃO E CONTROLE',
  'ARTICULAÇÃO POLITICA',
  'INFRAESTRUTURA',
  'FAZENDA',
  'COMUNICAÇÃO',
  'LICITAÇÃO',
  'ADMINISTRAÇÃO',
  'HABITAÇÃO',
  'CULTURA',
  'TRABALHO',
  'POLITICA PUBLICA PRA MULHERES',
  'ARTICULAÇÃO METROPOLITANA',
  'SEGURANÇA PUBLICA',
  'AÇÃO INTEGRADA',
  'GABINETE PREFEITO',
  'APARECIDA PREVV',
  'INDUSTRIA E COMERCIO',
  'EDUCAÇÃO',
  'SECRETARIA DO ESPORTE E LAZER',
  'PREFEITURA-PMAG',
  'CIÊNCIA, TECNOLOGIA E INOVAÇÃO'
];
