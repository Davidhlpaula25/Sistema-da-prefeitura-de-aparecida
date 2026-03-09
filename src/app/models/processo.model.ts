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

// Fases do Kanban
export type FaseKanban = 'DTI' | 'PAGAMENTO' | 'EMPENHO' | 'PAGOS' | 'PARADOS' | 'OUTROS';

// Fornecedores principais
export const FORNECEDORES_PRINCIPAIS = [
  'OI.SA',
  'PRODATA.SA',
  'CLARO.SA',
  'AQUISIÇÃO DE SOFTWARE'
] as const;

export type FornecedorPrincipal = typeof FORNECEDORES_PRINCIPAIS[number];

// Status padronizados de processo
export const STATUS_PROCESSO_OPCOES = [
  'EM ANDAMENTO',
  'PARADO',
  'PAGAMENTO',
  'EMPENHO',
  'PAGO'
] as const;

export type StatusProcessoPadrao = typeof STATUS_PROCESSO_OPCOES[number];

// Histórico de movimentações
export interface HistoricoMovimentacao {
  data: Date;
  fase_origem?: FaseKanban;
  fase_destino: FaseKanban;
  usuario: string;
  observacao?: string;
}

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
  
  // Novos campos para Kanban
  fase_kanban: FaseKanban;
  historico_movimentacoes?: HistoricoMovimentacao[];
  
  // Campos para integração com API do sistema original
  status_sistema?: StatusSistema;
  localizacao_atual?: LocalizacaoProcesso;
  ultima_atualizacao_api?: Date;

  // Vínculo hierárquico entre processos
  processo_pai_id?: string | null;
  processo_pai_numero?: string | null;
}

// Interface para status em tempo real do sistema original
export interface StatusSistema {
  codigo: string;
  descricao: string;
  situacao: 'EM_ANDAMENTO' | 'ARQUIVADO' | 'FINALIZADO' | 'AGUARDANDO' | 'TRAMITANDO';
  data_status: Date;
  responsavel?: string;
}

// Interface para localização atual do processo
export interface LocalizacaoProcesso {
  setor: string;
  usuario_atual?: string;
  data_entrada: Date;
  historico_movimentacoes?: MovimentacaoHistorico[];
}

// Interface para histórico de movimentações
export interface MovimentacaoHistorico {
  setor_origem: string;
  setor_destino: string;
  usuario: string;
  data_movimentacao: Date;
  observacao?: string;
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
