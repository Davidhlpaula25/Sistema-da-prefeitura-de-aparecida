# Integração com API do Sistema Original da Prefeitura

## 📋 Visão Geral

Este documento descreve como integrar o Sistema de Controle de Processos com a API do sistema original da Prefeitura de Aparecida de Goiânia (PostgreSQL), permitindo consultar informações em tempo real sobre status e localização dos processos.

## 🎯 Funcionalidades Implementadas

### 1. **Consulta de Status em Tempo Real**
- Visualização do status atual do processo no sistema original
- Código e descrição detalhada do status
- Situação do processo (Em Andamento, Tramitando, Aguardando, Finalizado, Arquivado)
- Data da última atualização de status
- Responsável pelo processo

### 2. **Rastreamento de Localização**
- Setor atual onde o processo se encontra
- Usuário que está com o processo
- Tempo que o processo está no setor atual
- Histórico completo de movimentações entre setores

### 3. **Atualização Automática**
- Polling automático a cada 30 segundos
- Possibilidade de ativar/desativar atualização automática
- Botão de atualização manual

## 🔧 Configuração

### Passo 1: Configurar as URLs da API

Edite os arquivos de environment para configurar a URL da sua API:

**Desenvolvimento** (`src/environments/environment.ts`):
```typescript
apiSistemaOriginal: {
  url: 'http://localhost:3000/api',  // URL local para desenvolvimento
  apiKey: 'SUA_CHAVE_API_AQUI',
  timeout: 30000
}
```

**Produção** (`src/environments/environment.prod.ts`):
```typescript
apiSistemaOriginal: {
  url: 'https://api.prefeitura-aparecida.gov.br/api',  // URL de produção
  apiKey: 'SUA_CHAVE_API_PRODUCAO_AQUI',
  timeout: 30000
}
```

### Passo 2: Instalar Dependências

O sistema já está configurado para usar `HttpClient` do Angular. Certifique-se de que o módulo está provido:

```typescript
// No app.config.ts
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    // ... outros providers
  ]
};
```

## 📡 Estrutura da API Esperada

### Endpoints Necessários

#### 1. **Buscar Status do Processo**
```
GET /api/processos/{numeroProcesso}/status
```

**Resposta Esperada:**
```json
{
  "codigo": "PROC-2024-001",
  "descricao": "Processo em análise técnica",
  "situacao": "EM_ANDAMENTO",
  "data_status": "2024-01-15T10:30:00Z",
  "responsavel": "João Silva"
}
```

#### 2. **Buscar Localização do Processo**
```
GET /api/processos/{numeroProcesso}/localizacao
```

**Resposta Esperada:**
```json
{
  "setor": "Secretaria de Administração",
  "usuario_atual": "Maria Santos",
  "data_entrada": "2024-01-15T08:00:00Z",
  "historico": [
    {
      "setor_origem": "Protocolo",
      "setor_destino": "Secretaria de Administração",
      "usuario": "José Costa",
      "data_movimentacao": "2024-01-15T08:00:00Z",
      "observacao": "Encaminhado para análise"
    }
  ]
}
```

#### 3. **Buscar Informações Completas** (Recomendado)
```
GET /api/processos/{numeroProcesso}/completo
```

**Resposta Esperada:**
```json
{
  "status": {
    "codigo": "PROC-2024-001",
    "descricao": "Processo em análise técnica",
    "situacao": "EM_ANDAMENTO",
    "data_status": "2024-01-15T10:30:00Z",
    "responsavel": "João Silva"
  },
  "localizacao": {
    "setor": "Secretaria de Administração",
    "usuario_atual": "Maria Santos",
    "data_entrada": "2024-01-15T08:00:00Z",
    "historico": [...]
  }
}
```

#### 4. **Health Check**
```
GET /api/health
```

**Resposta:**
```json
{
  "status": "ok"
}
```

### Autenticação

Todas as requisições devem incluir os seguintes headers:

```http
Authorization: Bearer {API_KEY}
Content-Type: application/json
X-Sistema: GERENCIAMENTO-PROCESSOS
```

## 🎨 Interface do Usuário

### Como Usar

1. **Acessar a Lista de Processos**
   - Na tabela de processos, há uma nova coluna "Status Sistema"
   - Clique no botão com ícone de olho (👁️) para ver detalhes em tempo real

2. **Visualizar Informações em Tempo Real**
   - O modal abrirá com duas abas:
     - **Status Atual**: Informações sobre o status do processo
     - **Localização**: Setor atual e histórico de movimentações

3. **Atualização Automática**
   - Por padrão, as informações são atualizadas a cada 30 segundos
   - Use o botão de sincronização para ativar/desativar
   - Use o botão de refresh para atualizar manualmente

## 🔄 Mapeamento de Campos

O serviço faz mapeamento automático de diferentes formatos de resposta da API:

| Campo Sistema Original | Campo Mapeado |
|------------------------|---------------|
| `status_codigo` ou `codigo` | `codigo` |
| `status_descricao` ou `descricao` | `descricao` |
| `data_atualizacao` ou `data_status` | `data_status` |
| `usuario_responsavel` ou `responsavel` | `responsavel` |
| `setor_atual` ou `setor` | `setor` |
| `data_recebimento` ou `data_entrada` | `data_entrada` |

## ⚠️ Tratamento de Erros

O sistema trata os seguintes cenários:

- **404**: Processo não encontrado no sistema original
- **401**: Não autorizado (verificar chave de API)
- **500**: Erro interno do servidor
- **Timeout**: Requisição excedeu 30 segundos
- **Erro de Rede**: Problema de conectividade

Todos os erros são exibidos de forma amigável para o usuário com possibilidade de tentar novamente.

## 🔒 Segurança

1. **Chaves de API**
   - Nunca commite as chaves de API no repositório
   - Use variáveis de ambiente para produção
   - Mantenha chaves diferentes para dev e produção

2. **CORS**
   - Configure o backend para aceitar requisições do domínio do frontend
   - Em desenvolvimento: `http://localhost:4200`
   - Em produção: seu domínio de produção

## 📊 Exemplo de Implementação no Backend (Node.js/Express)

```typescript
// Exemplo de endpoint completo
app.get('/api/processos/:numero/completo', async (req, res) => {
  try {
    const { numero } = req.params;
    
    // Buscar no PostgreSQL
    const processo = await db.query(`
      SELECT 
        p.codigo,
        p.descricao as status_descricao,
        p.situacao,
        p.data_status,
        p.responsavel,
        l.setor_atual,
        l.usuario_atual,
        l.data_entrada
      FROM processos p
      LEFT JOIN localizacoes l ON p.numero = l.numero_processo
      WHERE p.numero = $1
    `, [numero]);

    // Buscar histórico
    const historico = await db.query(`
      SELECT 
        setor_origem,
        setor_destino,
        usuario,
        data_movimentacao,
        observacao
      FROM movimentacoes
      WHERE numero_processo = $1
      ORDER BY data_movimentacao DESC
    `, [numero]);

    res.json({
      status: {
        codigo: processo.rows[0].codigo,
        descricao: processo.rows[0].status_descricao,
        situacao: processo.rows[0].situacao,
        data_status: processo.rows[0].data_status,
        responsavel: processo.rows[0].responsavel
      },
      localizacao: {
        setor: processo.rows[0].setor_atual,
        usuario_atual: processo.rows[0].usuario_atual,
        data_entrada: processo.rows[0].data_entrada,
        historico: historico.rows
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar processo' });
  }
});
```

## 🧪 Testando a Integração

### 1. Mock da API (Desenvolvimento)

Para testar sem o backend, você pode criar um mock:

```typescript
// Em desenvolvimento, crie um arquivo mock-api.service.ts
export class MockApiService {
  getInformacoesCompletas(numeroProcesso: string): Observable<any> {
    return of({
      status: {
        codigo: numeroProcesso,
        descricao: 'Processo em análise',
        situacao: 'EM_ANDAMENTO',
        data_status: new Date(),
        responsavel: 'João Silva'
      },
      localizacao: {
        setor: 'Secretaria de Administração',
        usuario_atual: 'Maria Santos',
        data_entrada: new Date(),
        historico: []
      }
    }).pipe(delay(1000));
  }
}
```

### 2. Verificar Conectividade

Use o método `checkApiHealth()` do serviço para verificar se a API está acessível:

```typescript
this.sistemaApiService.checkApiHealth().subscribe({
  next: () => console.log('API disponível'),
  error: () => console.error('API indisponível')
});
```

## 📝 Arquivos Criados/Modificados

### Novos Arquivos:
- `src/app/services/sistema-api.service.ts` - Serviço de integração com API
- `src/app/components/processo-detalhes-tempo-real/processo-detalhes-tempo-real.component.ts`
- `src/app/components/processo-detalhes-tempo-real/processo-detalhes-tempo-real.component.html`
- `src/app/components/processo-detalhes-tempo-real/processo-detalhes-tempo-real.component.scss`
- `INTEGRACAO_API.md` - Esta documentação

### Arquivos Modificados:
- `src/app/models/processo.model.ts` - Adicionados novos interfaces
- `src/app/components/processo-lista/processo-lista.component.ts` - Adicionado botão de status
- `src/app/components/processo-lista/processo-lista.component.html` - Nova coluna na tabela
- `src/environments/environment.ts` - Configurações de API
- `src/environments/environment.prod.ts` - Configurações de API de produção

## 🚀 Próximos Passos

1. **Configurar a API Backend**
   - Criar os endpoints necessários
   - Configurar autenticação
   - Testar conectividade

2. **Ajustar Configurações**
   - Atualizar URLs e chaves de API
   - Configurar CORS no backend
   - Testar em ambiente de homologação

3. **Monitoramento**
   - Adicionar logs de requisições
   - Monitorar performance
   - Implementar cache se necessário

## 📞 Suporte

Para dúvidas sobre a integração, verifique:
- Logs do navegador (F12 > Console)
- Logs do servidor da API
- Configurações de rede/firewall

---

**Desenvolvido para Prefeitura de Aparecida de Goiânia**
*Versão 1.0 - Janeiro 2026*
