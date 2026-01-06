# 🔐 Configuração do Firebase Authentication

## ⚠️ IMPORTANTE: Configure isso ANTES de fazer deploy!

---

## 📋 **PASSO 1: Ativar Authentication no Firebase**

1. Acesse: https://console.firebase.google.com
2. Selecione seu projeto: **sistema-processos-prefeitura**
3. Menu lateral → **Authentication**
4. Clique em **"Vamos começar"** (Get Started)
5. Aba **"Sign-in method"**
6. Clique em **"Email/Password"**
7. **Ative** a primeira opção (Email/senha)
8. Clique em **"Salvar"**

---

## 👤 **PASSO 2: Criar Usuário Administrador**

### Opção A - Via Console (Recomendado):

1. No Firebase Console, vá em **Authentication** → **Users**
2. Clique em **"Add user"**
3. Preencha:
   - **Email**: `admin@prefeitura-aparecida.gov.br`
   - **Senha**: `SuaSenhaSegura123!`
4. Clique em **"Add user"**

### Opção B - Via Código (Temporário):

Adicione este botão temporário no login para criar o primeiro usuário:

```typescript
// Adicionar no login.component.ts (REMOVER DEPOIS!)
async criarPrimeiroUsuario() {
  const auth = getAuth();
  await createUserWithEmailAndPassword(
    auth, 
    'admin@prefeitura-aparecida.gov.br', 
    'SuaSenhaSegura123!'
  );
  alert('Usuário criado com sucesso!');
}
```

---

## 🔒 **PASSO 3: Atualizar Regras do Firestore**

**Cole esta regra no Firebase Console → Firestore Database → Regras:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /processos/{documento} {
      // Funções auxiliares
      function isAuthenticated() {
        return request.auth != null;
      }
      
      function isValidEmail() {
        return request.auth.token.email.matches('.*@prefeitura-aparecida\\.gov\\.br$');
      }
      
      function isValidProcesso() {
        return request.resource.data.keys().hasAll([
          'numero_processo',
          'numero_contrato',
          'fornecedor',
          'tipo_processo',
          'secretaria',
          'status',
          'data_movimentacao',
          'observacoes'
        ]) &&
        request.resource.data.numero_processo is string &&
        request.resource.data.numero_processo.size() >= 3 &&
        request.resource.data.numero_processo.size() <= 100 &&
        request.resource.data.fornecedor is string &&
        request.resource.data.fornecedor.size() <= 200 &&
        request.resource.data.tipo_processo is string &&
        request.resource.data.tipo_processo.size() <= 200 &&
        request.resource.data.secretaria is string &&
        request.resource.data.observacoes is string &&
        request.resource.data.observacoes.size() <= 500;
      }
      
      // Apenas usuários autenticados podem ler
      allow read: if isAuthenticated();
      
      // Apenas usuários autenticados podem criar com dados válidos
      allow create: if isAuthenticated() && 
                      isValidProcesso() &&
                      request.resource.data.criado_em == request.time;
      
      // Apenas usuários autenticados podem atualizar
      allow update: if isAuthenticated() && isValidProcesso();
      
      // Apenas usuários autenticados podem excluir
      allow delete: if isAuthenticated();
    }
  }
}
```

**Clique em "Publicar" e aguarde 1-2 minutos.**

---

## 👥 **PASSO 4: Criar Mais Usuários**

### Via Firebase Console:

1. **Authentication** → **Users** → **"Add user"**
2. Crie usuários para cada funcionário:
   - `joao.silva@prefeitura-aparecida.gov.br`
   - `maria.santos@prefeitura-aparecida.gov.br`
   - etc.

### Recomendações:
- Use emails corporativos (`@prefeitura-aparecida.gov.br`)
- Senhas fortes (mínimo 6 caracteres)
- Documente os usuários criados

---

## ✅ **PASSO 5: Testar o Sistema**

### Teste Local (antes do deploy):

```bash
npm start
```

1. Acesse: http://localhost:4200
2. Será redirecionado para `/login`
3. Entre com as credenciais criadas
4. Deve ser redirecionado para `/processos`
5. Teste criar/editar/excluir processo
6. Clique em "Sair" e verifique se volta ao login

### Checklist de Testes:
- [ ] Login com credenciais corretas funciona
- [ ] Login com credenciais erradas mostra erro
- [ ] Ao entrar, mostra email do usuário no cabeçalho
- [ ] Botão "Sair" funciona
- [ ] Após logout, não consegue acessar `/processos` diretamente
- [ ] Pode criar/editar/excluir processos autenticado
- [ ] Exportações funcionam

---

## 🚀 **PASSO 6: Deploy na Vercel**

Depois de testar localmente:

```bash
git add .
git commit -m "Adiciona autenticação com Firebase Auth"
git push
```

A Vercel fará deploy automático!

Acesse seu site e teste novamente.

---

## 📧 **Credenciais Recomendadas**

### Usuário Principal:
- **Email**: `admin@prefeitura-aparecida.gov.br`
- **Senha**: (escolha uma senha forte e anote!)

### Exemplo de Senhas Fortes:
- `Pmag2024@Seguro!`
- `Aparecida#2024$`
- `ProcessosPrefeitura2024!`

---

## 🔐 **Segurança Adicional (Opcional)**

### 1. Domínios Autorizados:

No Firebase Console → **Authentication** → **Settings** → **Authorized domains**

Adicione seu domínio da Vercel:
- `seu-app.vercel.app`

### 2. Recuperação de Senha:

Para ativar recuperação de senha por email:

1. Firebase Console → **Authentication** → **Templates**
2. Configure o template de "Password reset"
3. Adicione código no login:

```typescript
async esqueceuSenha(email: string) {
  await sendPasswordResetEmail(auth, email);
  alert('Email de recuperação enviado!');
}
```

### 3. Exigir Verificação de Email:

```javascript
// Nas regras do Firestore, adicione:
function isEmailVerified() {
  return request.auth.token.email_verified == true;
}

allow read: if isAuthenticated() && isEmailVerified();
```

---

## 🐛 **Troubleshooting**

### Erro: "Missing or insufficient permissions"
✅ Verifique se as regras do Firestore estão publicadas e incluem autenticação

### Erro: "auth/user-not-found"
✅ Usuário não foi criado. Crie via Console do Firebase

### Erro: "auth/wrong-password"
✅ Senha incorreta. Tente recuperar ou recrie o usuário

### Não redireciona após login
✅ Limpe o cache do navegador (Ctrl + Shift + Delete)

### Loop de redirecionamento
✅ Verifique se o usuário está realmente autenticado no Firebase

---

## 📝 **Próximos Passos (Melhorias Futuras)**

- [ ] Adicionar perfis (admin, editor, visualizador)
- [ ] Implementar recuperação de senha
- [ ] Adicionar verificação de email
- [ ] Criar tela de gerenciamento de usuários
- [ ] Adicionar log de auditoria (quem fez o quê)
- [ ] Implementar timeout de sessão
- [ ] Adicionar autenticação de dois fatores (2FA)

---

🎉 **Pronto! Seu sistema agora está protegido com login!**
