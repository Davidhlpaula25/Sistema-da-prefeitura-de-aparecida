# Sistema de Processos - Prefeitura de Aparecida de Goiânia

Sistema web moderno para controle e gestão de processos administrativos com integração em tempo real ao sistema original da prefeitura (PostgreSQL).

## 🚀 Tecnologias

- **Angular 18** - Framework frontend com Standalone Components
- **Angular Material** - Componentes UI
- **Firebase Firestore** - Banco de dados NoSQL em tempo real
- **Firebase Authentication** - Autenticação de usuários
- **HttpClient** - Integração com API REST
- **RxJS** - Programação reativa e polling
- **xlsx** - Exportação para Excel
- **jsPDF + jspdf-autotable** - Geração de relatórios PDF

## 📋 Funcionalidades

### Gerenciamento de Processos
- ✅ Cadastro completo de processos administrativos
- ✅ Edição e exclusão de registros
- ✅ Listagem em tempo real com MatTable
- ✅ Validação de formulários com ReactiveForms
- ✅ Autenticação com Firebase Auth

### 🆕 Integração com Sistema Original (PostgreSQL)
- ✅ **Status em Tempo Real** - Consulta situação atual do processo
- ✅ **Localização Atual** - Visualiza em qual setor o processo está
- ✅ **Histórico de Movimentações** - Timeline completa das tramitações
- ✅ **Atualização Automática** - Polling a cada 30 segundos
- ✅ **Interface Moderna** - Modal com abas para status e localização
- ✅ **Tratamento de Erros** - Retry automático e mensagens amigáveis

### Filtros Avançados
- ✅ Filtro por Fornecedor
- ✅ Filtro por Tipo de Processo
- ✅ Filtro por Secretaria
- ✅ Atualização automática ao filtrar

### Exportação de Dados
- ✅ **Exportar Excel** - Gera arquivo .xlsx com dados filtrados
- ✅ **Gerar PDF** - Cria relatório formatado com cabeçalho e rodapé
- ✅ Exportação apenas dos dados visíveis/filtrados

## 🔧 Configuração do Projeto

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Firebase

Edite os arquivos de environment com suas credenciais do Firebase:

**src/environments/environment.ts** e **src/environments/environment.prod.ts**

```typescript
export const environment = {
  production: false, // true para prod
  firebaseConfig: {
    apiKey: "SUA_API_KEY_AQUI",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdefghijk"
  }
};
```

### 3. Criar Índices no Firestore

Acesse o Firebase Console e crie os seguintes índices compostos na coleção `processos`:

1. **Índice 1:**
   - Campo: `fornecedor` (Ascending)
   - Campo: `data_movimentacao` (Descending)

2. **Índice 2:**
   - Campo: `tipo_processo` (Ascending)
   - Campo: `data_movimentacao` (Descending)

3. **Índice 3:**
   - Campo: `secretaria` (Ascending)
   - Campo: `data_movimentacao` (Descending)

Ou execute as queries no aplicativo - o Firebase fornecerá links automáticos para criar os índices necessários.

### 4. Executar em Desenvolvimento

```bash
npm start
```

Acesse: `http://localhost:4200`

### 5. Build para Produção

```bash
npm run build
```

Os arquivos estarão em `dist/sistema-processos/`

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── components/
│   │   ├── processo-lista/          # Lista com filtros e exportação
│   │   │   ├── processo-lista.component.ts
│   │   │   ├── processo-lista.component.html
│   │   │   └── processo-lista.component.scss
│   │   └── processo-form/           # Formulário de cadastro/edição
│   │       ├── processo-form.component.ts
│   │       ├── processo-form.component.html
│   │       └── processo-form.component.scss
│   ├── models/
│   │   └── processo.model.ts        # Interface e types
│   ├── services/
│   │   ├── processo.service.ts      # CRUD Firebase
│   │   └── export.service.ts        # Exportação Excel/PDF
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
├── index.html
├── main.ts
└── styles.scss
```

## 🎯 Modelo de Dados

```typescript
interface Processo {
  id?: string;
  numero_processo: string;
  numero_contrato: string;
  fornecedor: 'OI.SA' | 'CLARO.SA' | 'BR DIGITAL' | 'PRODATA' | 'OUTROS';
  tipo_processo: 'PAGAMENTO' | 'TERMO ADITIVO' | 'ATO INDENIZATORIO' | 'PROCESSO DIGITAL';
  secretaria: 'SAUDE' | 'ACAO SOCIAL' | 'PREFEITURA' | 'DTI' | 'MACS';
  status: string;
  data_movimentacao: Date;
  observacoes: string;
  criado_em?: any;
}
```

## 🔐 Regras de Segurança do Firestore (Sugestão)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /processos/{documento} {
      // Permitir leitura para usuários autenticados
      allow read: if request.auth != null;
      
      // Permitir escrita para usuários autenticados
      allow create, update, delete: if request.auth != null;
    }
  }
}
```

**Nota:** Para ambiente de desenvolvimento/teste, você pode usar:
```javascript
allow read, write: if true;
```

## 📊 Funcionalidades Detalhadas

### ProcessoService
- `getProcessos()` - Lista todos os processos
- `getProcessosComFiltros(filtros)` - Busca com filtros compostos
- `criarProcesso(processo)` - Cria novo registro
- `atualizarProcesso(id, processo)` - Atualiza registro
- `excluirProcesso(id)` - Remove registro

### ExportService
- `exportarExcel(dados, nome)` - Gera arquivo .xlsx
- `exportarPDF(dados, titulo)` - Gera relatório PDF formatado

## 🚀 Deploy no Firebase Hosting

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login no Firebase
firebase login

# Inicializar projeto
firebase init hosting

# Build de produção
npm run build

# Deploy
firebase deploy --only hosting
```

## 💡 Dicas de Uso

1. **Filtros em Tempo Real:** Os filtros são aplicados automaticamente ao selecionar valores
2. **Exportação Inteligente:** Apenas dados filtrados são exportados
3. **Validação Automática:** Formulários validam campos em tempo real
4. **Interface Responsiva:** Funciona em desktop, tablet e mobile
5. **Status em Tempo Real:** Clique no botão 👁️ para ver localização e status atual do processo

## 📖 Documentação Adicional

- 📘 [**INTEGRACAO_API.md**](INTEGRACAO_API.md) - Guia completo de integração com API
- 🗄️ [**DATABASE_POSTGRESQL.md**](DATABASE_POSTGRESQL.md) - Estrutura do banco PostgreSQL
- 📝 [**RESUMO_IMPLEMENTACAO.md**](RESUMO_IMPLEMENTACAO.md) - Resumo das implementações
- 🚀 [**DEPLOY_VERCEL.md**](DEPLOY_VERCEL.md) - Deploy na Vercel
- 📋 [**INSTALACAO.md**](INSTALACAO.md) - Instalação detalhada
- 🔐 [**CONFIGURAR_LOGIN.md**](CONFIGURAR_LOGIN.md) - Configurar autenticação

## 🐛 Troubleshooting

**Erro de Índices do Firestore:**
- Quando aparecer erro de índice, clique no link fornecido pelo Firebase no console
- Aguarde 1-2 minutos para o índice ser criado

**Erro de Importação xlsx/jspdf:**
- Verifique se as bibliotecas estão instaladas: `npm install xlsx jspdf jspdf-autotable`

**API não conecta:**
- Verifique as configurações em `environment.ts`
- Confirme que o backend está rodando
- Verifique CORS no backend
- Consulte [INTEGRACAO_API.md](INTEGRACAO_API.md) para detalhes

## 🤝 Contribuindo

Este sistema foi desenvolvido especificamente para a Prefeitura de Aparecida de Goiânia.

---

**Desenvolvido para Prefeitura de Aparecida de Goiânia**  
*Versão 2.0 - Janeiro 2026*  
*Com integração em tempo real ao sistema original*

**Data não exibida corretamente:**
- Verifique se o LOCALE_ID está configurado como 'pt-BR' no app.config.ts

## 📝 Licença

Sistema desenvolvido para uso interno da Prefeitura de Aparecida.

## 👨‍💻 Autor

Desenvolvido por GitHub Copilot - Engenheiro de Software Sênior
