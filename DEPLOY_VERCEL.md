# Deploy na Vercel - Guia Rápido

## 📋 Pré-requisitos
- [ ] Conta na Vercel (https://vercel.com)
- [ ] Repositório Git (GitHub, GitLab ou Bitbucket)
- [ ] Projeto Firebase configurado

## 🚀 Passo a Passo

### 1. Commitar o Projeto no Git

```bash
# Inicializar repositório (se ainda não fez)
git init

# Adicionar todos os arquivos
git add .

# Fazer o commit
git commit -m "Sistema de Processos - Versão inicial"

# Adicionar repositório remoto (GitHub/GitLab/etc)
git remote add origin URL_DO_SEU_REPOSITORIO

# Enviar para o repositório
git push -u origin main
```

### 2. Configurar na Vercel

#### Via Interface Web:
1. Acesse https://vercel.com e faça login
2. Clique em "Add New" → "Project"
3. Importe seu repositório do Git
4. Configurações detectadas automaticamente pelo Angular
5. Clique em "Deploy"

#### Via CLI (Alternativa):
```bash
# Instalar Vercel CLI
npm i -g vercel

# Fazer login
vercel login

# Deploy
vercel
```

### 3. Configurar Variáveis de Ambiente

⚠️ **IMPORTANTE:** Configure as variáveis de ambiente no dashboard da Vercel:

1. No dashboard da Vercel, vá em: Settings → Environment Variables
2. Adicione as variáveis do Firebase:
   - `FIREBASE_API_KEY`
   - `FIREBASE_AUTH_DOMAIN`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_STORAGE_BUCKET`
   - `FIREBASE_MESSAGING_SENDER_ID`
   - `FIREBASE_APP_ID`
   - `FIREBASE_MEASUREMENT_ID`

3. **NOVO:** Adicione as variáveis da API do Sistema Original:
   - `API_SISTEMA_ORIGINAL_URL` = `https://api.prefeitura-aparecida.gov.br/api`
   - `API_SISTEMA_ORIGINAL_KEY` = `sua_chave_api_producao`
   - `API_SISTEMA_ORIGINAL_TIMEOUT` = `30000`

💡 **Dica:** Se a API do sistema original estiver em rede interna, você precisará:
- Expor a API via VPN ou proxy reverso
- Ou usar uma instância intermediária na nuvem para fazer a ponte
- Garantir que o domínio da Vercel tenha acesso à rede da prefeitura

### 4. Regras de Segurança do Firestore

⚠️ **IMPORTANTE:** Configure as regras no Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /processos/{documento} {
      // Para produção, implemente autenticação
      allow read, write: if request.auth != null;
      
      // Para desenvolvimento/teste (remover em produção!)
      // allow read, write: if true;
    }
  }
}
```

### 5. Criar Índices no Firestore

Quando usar os filtros pela primeira vez, o Firestore mostrará links no console para criar índices automaticamente. Ou crie manualmente:

**Índice para filtro de Secretaria:**
- Coleção: `processos`
- Campos:
  - `secretaria` (Ascending)
  - `data_movimentacao` (Descending)

## ✅ Verificações Pós-Deploy

- [ ] Site carregou corretamente na URL da Vercel
- [ ] Formulário abre e valida campos
- [ ] Consegue criar um processo de teste
- [ ] Lista exibe os processos
- [ ] Filtros funcionam
- [ ] Exportação Excel funciona
- [ ] Exportação PDF funciona
- [ ] Edição funciona
- [ ] Exclusão funciona

## 🔧 Comandos Úteis

```bash
# Build local para testar
npm run build

# Testar build localmente
npx http-server dist/sistema-processos/browser -p 8080

# Ver logs da Vercel
vercel logs URL_DO_SEU_PROJETO

# Fazer novo deploy
git add .
git commit -m "Atualização"
git push
# Vercel fará deploy automático!
```

## 🐛 Problemas Comuns

### Erro 404 ao navegar
✅ Já configurado no `vercel.json` (rewrites para SPA)

### Erro de CORS
✅ Não deve ocorrer (Firestore permite requisições do domínio)

### Erro de índice do Firestore
✅ Clique no link fornecido no console do navegador

### Build falha
Verifique:
- Node.js versão compatível (16+)
- Todas as dependências instaladas
- `package.json` sem erros

## 🔒 Segurança em Produção

**Recomendações:**
1. ✅ Implementar Firebase Authentication
2. ✅ Atualizar regras do Firestore para validar autenticação
3. ✅ Configurar CORS no Firebase
4. ✅ Limitar operações de escrita por IP/hora
5. ✅ Habilitar logging de auditoria

## 📱 Domínio Customizado (Opcional)

1. Na Vercel: Settings → Domains
2. Adicionar seu domínio
3. Configurar DNS conforme instruções

---

🎉 **Pronto! Seu sistema estará no ar em poucos minutos!**
