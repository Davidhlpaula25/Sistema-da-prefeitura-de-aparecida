# ❓ FAQ - Perguntas Frequentes

## 🎯 Geral

### O que é este sistema?
Sistema web para gerenciamento de processos administrativos da Prefeitura de Aparecida de Goiânia, com integração em tempo real ao sistema original (PostgreSQL) para consulta de status e localização de processos.

### Quais são os principais benefícios?
- ✅ Visualização centralizada de processos
- ✅ Status em tempo real do sistema original
- ✅ Rastreamento de localização de processos
- ✅ Exportação para Excel e PDF
- ✅ Interface moderna e intuitiva
- ✅ Atualização automática de informações

### Preciso de conhecimento técnico para usar?
Não! A interface é intuitiva e foi desenvolvida pensando em facilitar o uso. Apenas conhecimentos básicos de computador são necessários.

---

## 🔧 Instalação e Configuração

### Quais são os requisitos mínimos?
- Node.js 18 ou superior
- Navegador moderno (Chrome, Firefox, Edge)
- Conexão com internet
- Conta Firebase (gratuita)

### Preciso instalar um banco de dados?
Para o cadastro local, não. O sistema usa Firebase (nuvem). Para a integração com o sistema original, o PostgreSQL já deve estar configurado na prefeitura.

### Como obtenho as credenciais do Firebase?
1. Acesse https://console.firebase.google.com
2. Crie um novo projeto
3. Vá em "Configurações do projeto"
4. Copie as credenciais da seção "Seus aplicativos"

### Onde coloco as chaves de API?
As chaves ficam nos arquivos:
- `src/environments/environment.ts` (desenvolvimento)
- `src/environments/environment.prod.ts` (produção)

---

## 🔌 Integração com API

### A integração com o sistema original é obrigatória?
Não! O sistema funciona perfeitamente sem a integração. A integração é um recurso adicional para consultar informações em tempo real.

### Como sei se a API está funcionando?
Use o endpoint de health check:
```bash
curl http://sua-api.com/api/health
```

Se retornar `{"status": "ok"}`, está funcionando.

### A API precisa estar na internet?
Não necessariamente. Pode estar em rede interna, mas o frontend precisa conseguir acessá-la. Se o frontend estiver hospedado na nuvem (Vercel), a API também precisa ser acessível externamente ou via VPN.

### Qual a frequência de atualização?
Por padrão, 30 segundos. Você pode alterar no código ou desativar a atualização automática no modal.

### E se a API ficar fora do ar?
O sistema continua funcionando normalmente. Apenas o recurso de status em tempo real ficará indisponível. Uma mensagem amigável será exibida.

---

## 🔐 Segurança

### As informações são seguras?
Sim! O sistema usa:
- Firebase Authentication
- HTTPS (em produção)
- API Key para autenticação
- Regras de segurança no Firestore

### Quem pode acessar o sistema?
Apenas usuários autorizados que foram cadastrados no Firebase Authentication.

### Como adiciono novos usuários?
No Firebase Console:
1. Vá em "Authentication"
2. Clique em "Add user"
3. Informe email e senha
4. O usuário receberá as credenciais

### As senhas ficam salvas onde?
As senhas são gerenciadas pelo Firebase e nunca ficam armazenadas no código ou em texto plano.

---

## 💻 Uso do Sistema

### Como cadastro um processo?
1. Faça login
2. Clique em "Novo Processo"
3. Preencha os campos
4. Clique em "Salvar"

### Como vejo o status em tempo real?
1. Na lista de processos
2. Clique no botão 👁️ "Status Sistema"
3. O modal abrirá com as informações

### Posso desativar a atualização automática?
Sim! No modal de detalhes, clique no ícone de sincronização para ativar/desativar.

### Como exporto os dados?
1. Aplique os filtros desejados
2. Clique em "Exportar Excel" ou "Gerar PDF"
3. O arquivo será baixado automaticamente

### Os filtros afetam a exportação?
Sim! Apenas os processos visíveis (após filtros) serão exportados.

---

## 🐛 Problemas Comuns

### "Processo não encontrado no sistema original"
**Causa**: O número do processo não existe no banco PostgreSQL.  
**Solução**: Verifique se o número está correto e se o processo está cadastrado no sistema original.

### "Não autorizado. Verifique a chave de API"
**Causa**: API Key incorreta ou ausente.  
**Solução**: Verifique a chave em `environment.ts` e confirme que está correta no backend.

### "Erro ao conectar com o sistema original"
**Causas possíveis**:
- Backend não está rodando
- URL incorreta em `environment.ts`
- Problema de rede/firewall
- CORS não configurado

**Solução**: 
1. Verifique se o backend está rodando
2. Teste o health check: `curl http://api-url/api/health`
3. Verifique CORS no backend
4. Confira a URL em `environment.ts`

### A atualização automática não funciona
**Causa**: Pode ter sido desativada ou há erro na API.  
**Solução**: 
1. Verifique se o toggle de sincronização está ativo
2. Abra o Console do navegador (F12) e veja se há erros
3. Teste manualmente clicando em "Atualizar"

### O modal não abre
**Causa**: Erro no componente ou falta de permissões.  
**Solução**: Abra o Console (F12) e veja o erro. Pode ser problema de autenticação ou módulo não importado.

### Os dados não aparecem após filtrar
**Causa**: Nenhum registro atende aos critérios do filtro.  
**Solução**: Limpe os filtros clicando em "Limpar Filtros" e tente novamente.

---

## 📊 Performance

### O sistema está lento
**Possíveis causas**:
- Muitos processos cadastrados
- Internet lenta
- Backend sobrecarregado

**Soluções**:
1. Use filtros para reduzir a quantidade de dados
2. Verifique a conexão de internet
3. Otimize queries no backend
4. Adicione índices no banco de dados

### O polling está consumindo muitos recursos?
**Solução**: Você pode:
1. Aumentar o intervalo (de 30s para 60s)
2. Desativar a atualização automática
3. Limitar o número de processos consultados

---

## 🔄 Atualizações e Manutenção

### Como atualizo o sistema?
```bash
git pull origin main
npm install
ng build --configuration production
```

### Preciso parar o sistema para atualizar?
Para o frontend hospedado (Vercel/Firebase Hosting), não há downtime. Para backend próprio, depende da arquitetura.

### Como faço backup dos dados?
- **Firestore**: Use o Firebase Console ou firebase-tools
- **PostgreSQL**: `pg_dump` ou ferramentas do banco
- Veja detalhes em [DATABASE_POSTGRESQL.md](DATABASE_POSTGRESQL.md)

### Com que frequência devo fazer backup?
Recomendado:
- Firestore: Diário (automático via Firebase)
- PostgreSQL: Diário ou conforme política da prefeitura

---

## 📱 Mobile

### Funciona no celular?
Sim! O sistema é responsivo e funciona em qualquer dispositivo.

### Tem aplicativo nativo?
Não, mas você pode adicionar à tela inicial do celular:
- **Android**: Menu → "Adicionar à tela inicial"
- **iOS**: Compartilhar → "Adicionar à tela de início"

---

## 🌐 Deploy

### Onde posso hospedar?
- **Frontend**: Vercel, Firebase Hosting, Netlify, servidor próprio
- **Backend**: Heroku, DigitalOcean, AWS, servidor da prefeitura

### É grátis?
- Firebase (plano Spark): Grátis até certo limite
- Vercel: Grátis para projetos pessoais
- Backend: Depende da hospedagem

### Preciso de domínio próprio?
Não é obrigatório, mas recomendado para produção.

---

## 🔍 Desenvolvimento

### Como adiciono uma nova secretaria?
Edite `src/app/models/processo.model.ts` e adicione na lista `Secretaria`.

### Como altero o intervalo de atualização?
Em `processo-detalhes-tempo-real.component.ts`:
```typescript
this.sistemaApiService.getAtualizacoesTempoReal(
  this.processo.numero_processo, 
  60000  // 60 segundos ao invés de 30
)
```

### Como adiciono novos campos?
1. Atualize a interface em `processo.model.ts`
2. Atualize o formulário em `processo-form.component.html`
3. Atualize a tabela em `processo-lista.component.html`

### Posso usar outro banco além do PostgreSQL?
Sim! Basta adaptar as queries no backend. O serviço no frontend é genérico.

---

## 📞 Suporte

### Onde reporto bugs?
Documente o erro com:
- Descrição do problema
- Passos para reproduzir
- Screenshots/logs do console
- Ambiente (desenvolvimento/produção)

### Onde consigo ajuda?
Consulte:
1. Esta FAQ
2. Documentações na pasta raiz
3. Logs do navegador (F12 → Console)
4. Logs do backend

### Como contribuo com melhorias?
Entre em contato com a equipe de TI da prefeitura com suas sugestões!

---

## 📚 Recursos Adicionais

### Documentação Completa
- [README.md](README.md) - Visão geral
- [INTEGRACAO_API.md](INTEGRACAO_API.md) - Integração com API
- [DATABASE_POSTGRESQL.md](DATABASE_POSTGRESQL.md) - Banco de dados
- [EXEMPLO_BACKEND_API.md](EXEMPLO_BACKEND_API.md) - Backend exemplo
- [CHECKLIST_IMPLANTACAO.md](CHECKLIST_IMPLANTACAO.md) - Deploy

### Links Úteis
- [Angular Docs](https://angular.io/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Material Design](https://material.angular.io/)

---

**Última atualização**: Janeiro 2026  
**Versão do Sistema**: 2.0

*Não encontrou sua dúvida aqui? Consulte a documentação completa ou entre em contato com o suporte.*
