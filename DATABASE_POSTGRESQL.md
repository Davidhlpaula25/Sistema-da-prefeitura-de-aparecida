# Estrutura do Banco de Dados PostgreSQL

## 📊 Esquema do Banco de Dados

Este documento descreve a estrutura necessária no PostgreSQL para suportar a integração com o sistema de controle de processos.

## 🗄️ Tabelas Principais

### 1. Tabela de Processos

```sql
CREATE TABLE processos (
    id SERIAL PRIMARY KEY,
    numero VARCHAR(50) UNIQUE NOT NULL,
    numero_contrato VARCHAR(50),
    fornecedor VARCHAR(255),
    tipo_processo VARCHAR(100),
    secretaria VARCHAR(100),
    codigo VARCHAR(50),
    descricao TEXT,
    situacao VARCHAR(20) CHECK (situacao IN ('EM_ANDAMENTO', 'ARQUIVADO', 'FINALIZADO', 'AGUARDANDO', 'TRAMITANDO')),
    data_status TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responsavel VARCHAR(255),
    observacoes TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX idx_processos_numero ON processos(numero);
CREATE INDEX idx_processos_situacao ON processos(situacao);
CREATE INDEX idx_processos_secretaria ON processos(secretaria);
CREATE INDEX idx_processos_data_status ON processos(data_status DESC);
```

### 2. Tabela de Localizações

```sql
CREATE TABLE localizacoes (
    id SERIAL PRIMARY KEY,
    numero_processo VARCHAR(50) NOT NULL,
    setor_atual VARCHAR(255) NOT NULL,
    usuario_atual VARCHAR(255),
    data_entrada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (numero_processo) REFERENCES processos(numero) ON DELETE CASCADE
);

-- Índices
CREATE INDEX idx_localizacoes_numero_processo ON localizacoes(numero_processo);
CREATE INDEX idx_localizacoes_ativo ON localizacoes(ativo);
CREATE INDEX idx_localizacoes_setor ON localizacoes(setor_atual);

-- Constraint para garantir apenas uma localização ativa por processo
CREATE UNIQUE INDEX idx_localizacoes_processo_ativo 
ON localizacoes(numero_processo) WHERE ativo = TRUE;
```

### 3. Tabela de Histórico de Movimentações

```sql
CREATE TABLE movimentacoes (
    id SERIAL PRIMARY KEY,
    numero_processo VARCHAR(50) NOT NULL,
    setor_origem VARCHAR(255) NOT NULL,
    setor_destino VARCHAR(255) NOT NULL,
    usuario VARCHAR(255) NOT NULL,
    data_movimentacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacao TEXT,
    FOREIGN KEY (numero_processo) REFERENCES processos(numero) ON DELETE CASCADE
);

-- Índices
CREATE INDEX idx_movimentacoes_numero_processo ON movimentacoes(numero_processo);
CREATE INDEX idx_movimentacoes_data ON movimentacoes(data_movimentacao DESC);
CREATE INDEX idx_movimentacoes_setor_destino ON movimentacoes(setor_destino);
```

### 4. Tabela de Usuários/Responsáveis

```sql
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    setor VARCHAR(255),
    cargo VARCHAR(100),
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_setor ON usuarios(setor);
CREATE INDEX idx_usuarios_ativo ON usuarios(ativo);
```

### 5. Tabela de Setores

```sql
CREATE TABLE setores (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) UNIQUE NOT NULL,
    sigla VARCHAR(20),
    responsavel_id INTEGER,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (responsavel_id) REFERENCES usuarios(id)
);

-- Índices
CREATE INDEX idx_setores_nome ON setores(nome);
CREATE INDEX idx_setores_ativo ON setores(ativo);
```

## 🔄 Triggers e Functions

### Trigger para Atualizar Timestamp

```sql
-- Function para atualizar timestamp automaticamente
CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger na tabela processos
CREATE TRIGGER trigger_atualizar_processos
    BEFORE UPDATE ON processos
    FOR EACH ROW
    EXECUTE FUNCTION atualizar_timestamp();
```

### Trigger para Registrar Movimentação

```sql
-- Function para registrar movimentação automaticamente
CREATE OR REPLACE FUNCTION registrar_movimentacao()
RETURNS TRIGGER AS $$
DECLARE
    v_setor_origem VARCHAR(255);
BEGIN
    -- Buscar setor de origem (localização anterior)
    SELECT setor_atual INTO v_setor_origem
    FROM localizacoes
    WHERE numero_processo = NEW.numero_processo
      AND ativo = TRUE
      AND id != NEW.id;
    
    -- Se há um setor de origem, registrar movimentação
    IF v_setor_origem IS NOT NULL THEN
        INSERT INTO movimentacoes (
            numero_processo,
            setor_origem,
            setor_destino,
            usuario,
            observacao
        ) VALUES (
            NEW.numero_processo,
            v_setor_origem,
            NEW.setor_atual,
            NEW.usuario_atual,
            'Movimentação automática'
        );
        
        -- Desativar localização anterior
        UPDATE localizacoes
        SET ativo = FALSE
        WHERE numero_processo = NEW.numero_processo
          AND id != NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger na tabela localizacoes
CREATE TRIGGER trigger_registrar_movimentacao
    BEFORE INSERT ON localizacoes
    FOR EACH ROW
    EXECUTE FUNCTION registrar_movimentacao();
```

## 📝 Views Úteis

### View para Processos Completos

```sql
CREATE OR REPLACE VIEW vw_processos_completos AS
SELECT 
    p.id,
    p.numero,
    p.numero_contrato,
    p.fornecedor,
    p.tipo_processo,
    p.secretaria,
    p.codigo,
    p.descricao,
    p.situacao,
    p.data_status,
    p.responsavel,
    p.observacoes,
    l.setor_atual,
    l.usuario_atual,
    l.data_entrada,
    p.criado_em,
    p.atualizado_em
FROM processos p
LEFT JOIN localizacoes l ON p.numero = l.numero_processo AND l.ativo = TRUE;
```

### View para Estatísticas por Setor

```sql
CREATE OR REPLACE VIEW vw_estatisticas_setor AS
SELECT 
    l.setor_atual,
    COUNT(*) as total_processos,
    COUNT(CASE WHEN p.situacao = 'EM_ANDAMENTO' THEN 1 END) as em_andamento,
    COUNT(CASE WHEN p.situacao = 'AGUARDANDO' THEN 1 END) as aguardando,
    COUNT(CASE WHEN p.situacao = 'TRAMITANDO' THEN 1 END) as tramitando,
    AVG(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - l.data_entrada))/86400)::INTEGER as media_dias_setor
FROM localizacoes l
JOIN processos p ON l.numero_processo = p.numero
WHERE l.ativo = TRUE
GROUP BY l.setor_atual;
```

## 🎯 Dados de Exemplo

### Inserir Dados de Teste

```sql
-- Inserir usuários
INSERT INTO usuarios (nome, email, setor, cargo) VALUES
('João Silva', 'joao.silva@prefeitura.gov.br', 'Protocolo', 'Atendente'),
('Maria Santos', 'maria.santos@prefeitura.gov.br', 'Secretaria de Administração', 'Analista'),
('José Costa', 'jose.costa@prefeitura.gov.br', 'Secretaria de Fazenda', 'Contador');

-- Inserir setores
INSERT INTO setores (nome, sigla) VALUES
('Protocolo', 'PROT'),
('Secretaria de Administração', 'SEADM'),
('Secretaria de Fazenda', 'SEFAZ'),
('Secretaria de Saúde', 'SMS'),
('Secretaria de Educação', 'SEMED');

-- Inserir processos de exemplo
INSERT INTO processos (numero, numero_contrato, fornecedor, tipo_processo, secretaria, codigo, descricao, situacao, responsavel) VALUES
('2024/00001', 'CONT-2024-001', 'Empresa ABC Ltda', 'Licitação', 'SEADM', 'PROC-2024-001', 'Processo de licitação para compra de materiais', 'EM_ANDAMENTO', 'Maria Santos'),
('2024/00002', 'CONT-2024-002', 'Fornecedor XYZ', 'Dispensa', 'SEFAZ', 'PROC-2024-002', 'Dispensa de licitação emergencial', 'TRAMITANDO', 'José Costa'),
('2024/00003', 'CONT-2024-003', 'Distribuidora 123', 'Pregão', 'SMS', 'PROC-2024-003', 'Pregão eletrônico para medicamentos', 'AGUARDANDO', 'João Silva');

-- Inserir localizações atuais
INSERT INTO localizacoes (numero_processo, setor_atual, usuario_atual) VALUES
('2024/00001', 'Secretaria de Administração', 'Maria Santos'),
('2024/00002', 'Secretaria de Fazenda', 'José Costa'),
('2024/00003', 'Protocolo', 'João Silva');

-- Inserir histórico de movimentações
INSERT INTO movimentacoes (numero_processo, setor_origem, setor_destino, usuario, observacao) VALUES
('2024/00001', 'Protocolo', 'Secretaria de Administração', 'João Silva', 'Encaminhado para análise técnica'),
('2024/00002', 'Protocolo', 'Secretaria de Fazenda', 'João Silva', 'Encaminhado para parecer contábil');
```

## 🔍 Queries Úteis para API

### Buscar Status do Processo

```sql
SELECT 
    codigo,
    descricao,
    situacao,
    data_status,
    responsavel
FROM processos
WHERE numero = $1;
```

### Buscar Localização do Processo

```sql
SELECT 
    l.setor_atual,
    l.usuario_atual,
    l.data_entrada,
    (
        SELECT json_agg(
            json_build_object(
                'setor_origem', m.setor_origem,
                'setor_destino', m.setor_destino,
                'usuario', m.usuario,
                'data_movimentacao', m.data_movimentacao,
                'observacao', m.observacao
            ) ORDER BY m.data_movimentacao DESC
        )
        FROM movimentacoes m
        WHERE m.numero_processo = $1
    ) as historico
FROM localizacoes l
WHERE l.numero_processo = $1 AND l.ativo = TRUE;
```

### Buscar Informações Completas

```sql
SELECT 
    p.codigo,
    p.descricao as status_descricao,
    p.situacao,
    p.data_status,
    p.responsavel,
    json_build_object(
        'setor', l.setor_atual,
        'usuario_atual', l.usuario_atual,
        'data_entrada', l.data_entrada,
        'historico', (
            SELECT json_agg(
                json_build_object(
                    'setor_origem', m.setor_origem,
                    'setor_destino', m.setor_destino,
                    'usuario', m.usuario,
                    'data_movimentacao', m.data_movimentacao,
                    'observacao', m.observacao
                ) ORDER BY m.data_movimentacao DESC
            )
            FROM movimentacoes m
            WHERE m.numero_processo = p.numero
        )
    ) as localizacao
FROM processos p
LEFT JOIN localizacoes l ON p.numero = l.numero_processo AND l.ativo = TRUE
WHERE p.numero = $1;
```

## 🔐 Segurança

### Criar Usuário da API

```sql
-- Criar usuário específico para a API
CREATE USER api_processos WITH PASSWORD 'senha_segura_aqui';

-- Conceder permissões apenas de leitura
GRANT SELECT ON processos, localizacoes, movimentacoes, usuarios, setores TO api_processos;

-- Se precisar permitir inserção de logs/auditoria
GRANT INSERT ON auditoria_acessos TO api_processos;
```

### Tabela de Auditoria (Opcional)

```sql
CREATE TABLE auditoria_acessos (
    id SERIAL PRIMARY KEY,
    numero_processo VARCHAR(50),
    usuario_api VARCHAR(255),
    endpoint VARCHAR(255),
    ip_origem INET,
    data_acesso TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_auditoria_processo ON auditoria_acessos(numero_processo);
CREATE INDEX idx_auditoria_data ON auditoria_acessos(data_acesso DESC);
```

## 📊 Performance

### Configurações Recomendadas

```sql
-- Aumentar work_mem para queries complexas (ajustar conforme disponibilidade)
ALTER DATABASE seu_banco SET work_mem = '16MB';

-- Habilitar parallel queries se disponível
ALTER DATABASE seu_banco SET max_parallel_workers_per_gather = 4;

-- Configurar autovacuum para manter performance
ALTER TABLE processos SET (autovacuum_vacuum_scale_factor = 0.1);
ALTER TABLE movimentacoes SET (autovacuum_vacuum_scale_factor = 0.1);
```

## 🔄 Manutenção

### Limpar Dados Antigos

```sql
-- Arquivar processos antigos (> 5 anos)
CREATE TABLE processos_arquivados (LIKE processos INCLUDING ALL);

INSERT INTO processos_arquivados
SELECT * FROM processos
WHERE situacao = 'ARQUIVADO' 
  AND data_status < CURRENT_DATE - INTERVAL '5 years';

DELETE FROM processos
WHERE situacao = 'ARQUIVADO' 
  AND data_status < CURRENT_DATE - INTERVAL '5 years';
```

### Análise e Otimização

```sql
-- Analisar tabelas após grandes alterações
ANALYZE processos;
ANALYZE localizacoes;
ANALYZE movimentacoes;

-- Vacuum completo (executar em horários de baixo uso)
VACUUM FULL ANALYZE;
```

---

**Nota**: Adapte os nomes das colunas e tipos de dados conforme sua estrutura existente no PostgreSQL da prefeitura.
