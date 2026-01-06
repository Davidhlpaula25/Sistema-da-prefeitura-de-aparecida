# 🚀 Guia de Instalação e Configuração

## Passo 1: Instalar Node.js e npm

Se ainda não tiver o Node.js instalado:

1. Baixe o Node.js em: https://nodejs.org/ (versão LTS recomendada)
2. Instale seguindo o assistente
3. Verifique a instalação:
   ```bash
   node --version
   npm --version
   ```

## Passo 2: Instalar Angular CLI

```bash
npm install -g @angular/cli
```

Verifique:
```bash
ng version
```

## Passo 3: Instalar Dependências do Projeto

No diretório do projeto, execute:

```bash
npm install
```

Este comando instalará todas as dependências listadas no package.json:
- Angular 18 e módulos
- Angular Material
- Firebase
- xlsx (exportação Excel)
- jsPDF e jspdf-autotable (exportação PDF)

## Passo 4: Configurar Firebase

### 4.1 Criar Projeto no Firebase

1. Acesse: https://console.firebase.google.com/
2. Clique em "Adicionar projeto"
3. Nomeie o projeto (ex: "sistema-processos-prefeitura")
4. Siga o assistente de criação

### 4.2 Criar Web App

1. No Firebase Console, clique no ícone de engrenagem > Configurações do projeto
2. Na seção "Seus aplicativos", clique no ícone `</>`
3. Registre o app (nome sugerido: "Sistema Processos Web")
4. Copie as configurações do Firebase

### 4.3 Configurar Firestore Database

1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha modo de produção (ou teste para desenvolvimento)
4. Selecione a região (sugestão: southamerica-east1 - São Paulo)
5. Clique em "Ativar"

### 4.4 Configurar Regras de Segurança (Desenvolvimento)

No Firestore, aba "Regras", substitua por:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /processos/{documento} {
      allow read, write: if true; // Para desenvolvimento/teste
    }
  }
}
```

**IMPORTANTE:** Para produção, implemente autenticação e regras adequadas.

### 4.5 Atualizar Arquivos de Environment

Edite **src/environments/environment.ts**:

```typescript
export const environment = {
  production: false,
  firebaseConfig: {
    apiKey: "cole-aqui-sua-api-key",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdefghijk"
  }
};
```

Edite **src/environments/environment.prod.ts** com as mesmas configurações, mas com `production: true`.

## Passo 5: Executar o Projeto

### Modo Desenvolvimento

```bash
npm start
```

ou

```bash
ng serve
```

Acesse: http://localhost:4200

### Build de Produção

```bash
npm run build
```

Os arquivos compilados estarão em `dist/sistema-processos/`

## Passo 6: Criar Índices do Firestore

Ao usar filtros pela primeira vez, o Firebase mostrará erros no console indicando que índices são necessários.

**Opção 1 - Automática:**
- Quando o erro aparecer, clique no link fornecido no console
- O Firebase criará o índice automaticamente
- Aguarde 1-2 minutos

**Opção 2 - Manual:**
1. Acesse Firebase Console > Firestore Database > Índices
2. Clique em "Criar índice"
3. Crie os seguintes índices compostos:

**Índice 1:**
- Coleção: `processos`
- Campos: 
  - `fornecedor` - Crescente
  - `data_movimentacao` - Decrescente

**Índice 2:**
- Coleção: `processos`
- Campos:
  - `tipo_processo` - Crescente
  - `data_movimentacao` - Decrescente

**Índice 3:**
- Coleção: `processos`
- Campos:
  - `secretaria` - Crescente
  - `data_movimentacao` - Decrescente

## Passo 7: Deploy no Firebase Hosting (Opcional)

### 7.1 Instalar Firebase Tools

```bash
npm install -g firebase-tools
```

### 7.2 Fazer Login

```bash
firebase login
```

### 7.3 Inicializar Hosting (se ainda não fez)

```bash
firebase init hosting
```

Selecione:
- Use an existing project > escolha seu projeto
- Public directory: `dist/sistema-processos/browser`
- Configure as single-page app: Yes
- Set up automatic builds with GitHub: No (por enquanto)
- Overwrite index.html: No

### 7.4 Atualizar .firebaserc

Edite `.firebaserc` com o ID do seu projeto:

```json
{
  "projects": {
    "default": "seu-projeto-id"
  }
}
```

### 7.5 Build e Deploy

```bash
npm run build
firebase deploy --only hosting
```

Seu site estará disponível em: `https://seu-projeto-id.web.app`

## Passo 8: Testar o Sistema

### 8.1 Criar Primeiro Processo

1. Acesse o sistema
2. Clique em "Novo Processo"
3. Preencha todos os campos obrigatórios
4. Clique em "Salvar"

### 8.2 Testar Filtros

1. Crie alguns processos com diferentes fornecedores, tipos e secretarias
2. Use os filtros no topo da lista
3. Verifique que a tabela atualiza automaticamente

### 8.3 Testar Exportação

1. Com processos cadastrados, aplique algum filtro
2. Clique em "Exportar Excel" - deve baixar arquivo .xlsx
3. Clique em "Gerar PDF" - deve baixar arquivo .pdf
4. Abra os arquivos e verifique o conteúdo

## Verificação Final

✅ Node.js e npm instalados  
✅ Angular CLI instalado globalmente  
✅ Dependências do projeto instaladas  
✅ Projeto Firebase criado  
✅ Firestore Database ativado  
✅ Configurações do Firebase atualizadas nos environments  
✅ Aplicação executando em localhost:4200  
✅ Índices do Firestore criados  
✅ Processos podem ser criados, editados e excluídos  
✅ Filtros funcionando  
✅ Exportações Excel e PDF funcionando  

## Problemas Comuns

### Erro: "Cannot find module '@angular/...'"
**Solução:** Execute `npm install` novamente

### Erro: Índices do Firestore
**Solução:** Clique no link fornecido no console para criar índices automaticamente

### Erro: Firebase não inicializado
**Solução:** Verifique se as configurações em `environment.ts` estão corretas

### Erro ao exportar Excel/PDF
**Solução:** Execute `npm install xlsx jspdf jspdf-autotable --save`

### Porta 4200 em uso
**Solução:** Execute `ng serve --port 4201` (ou outra porta disponível)

### Build falha
**Solução:** 
1. Limpe o cache: `npm cache clean --force`
2. Delete node_modules: `rm -rf node_modules`
3. Reinstale: `npm install`

## Próximos Passos

1. **Autenticação:** Adicionar Firebase Authentication
2. **Permissões:** Implementar controle de acesso por perfil
3. **Auditoria:** Registrar todas as alterações
4. **Notificações:** Alertas de processos pendentes
5. **Dashboard:** Gráficos e estatísticas

## Suporte

Para dúvidas ou problemas, consulte a documentação oficial:
- Angular: https://angular.io/docs
- Angular Material: https://material.angular.io/
- Firebase: https://firebase.google.com/docs
