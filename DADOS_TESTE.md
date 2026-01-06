# Dados de Teste para o Sistema

## Exemplos de Processos para Cadastrar

### Processo 1
- **Número do Processo:** 2024/0001
- **Número do Contrato:** CTR-2024-001
- **Fornecedor:** OI.SA
- **Tipo:** PAGAMENTO
- **Secretaria:** DTI
- **Status:** EM ANÁLISE
- **Data:** 02/01/2024
- **Observações:** Pagamento referente ao mês de dezembro/2023. Aguardando aprovação da coordenação.

### Processo 2
- **Número do Processo:** 2024/0002
- **Número do Contrato:** CTR-2024-002
- **Fornecedor:** CLARO.SA
- **Tipo:** TERMO ADITIVO
- **Secretaria:** PREFEITURA
- **Status:** VOLTOU AO DTI
- **Data:** 05/01/2024
- **Observações:** Necessário ajuste na cláusula 5. Documentação complementar enviada.

### Processo 3
- **Número do Processo:** 2024/0003
- **Número do Contrato:** CTR-2023-045
- **Fornecedor:** BR DIGITAL
- **Tipo:** PAGAMENTO
- **Secretaria:** SAUDE
- **Status:** APROVADO
- **Data:** 08/01/2024
- **Observações:** Processo aprovado pela secretaria. Enviado para pagamento.

### Processo 4
- **Número do Processo:** 2024/0004
- **Número do Contrato:** CTR-2024-003
- **Fornecedor:** PRODATA
- **Tipo:** PROCESSO DIGITAL
- **Secretaria:** ACAO SOCIAL
- **Status:** EM TRAMITAÇÃO
- **Data:** 10/01/2024
- **Observações:** Digitalização de documentos em andamento. Previsão de conclusão: 15/01/2024.

### Processo 5
- **Número do Processo:** 2024/0005
- **Número do Contrato:** CTR-2023-078
- **Fornecedor:** OUTROS
- **Tipo:** ATO INDENIZATORIO
- **Secretaria:** MACS
- **Status:** PENDENTE DOCUMENTAÇÃO
- **Data:** 12/01/2024
- **Observações:** Falta certidão negativa de débitos. Fornecedor notificado.

### Processo 6
- **Número do Processo:** 2024/0006
- **Número do Contrato:** CTR-2024-004
- **Fornecedor:** OI.SA
- **Tipo:** PAGAMENTO
- **Secretaria:** SAUDE
- **Status:** EM ANÁLISE
- **Data:** 15/01/2024
- **Observações:** Segunda parcela do contrato. Notas fiscais verificadas.

### Processo 7
- **Número do Processo:** 2024/0007
- **Número do Contrato:** CTR-2024-005
- **Fornecedor:** CLARO.SA
- **Tipo:** TERMO ADITIVO
- **Secretaria:** DTI
- **Status:** APROVADO
- **Data:** 18/01/2024
- **Observações:** Aditivo para prorrogação de prazo. Aprovado pela assessoria jurídica.

### Processo 8
- **Número do Processo:** 2024/0008
- **Número do Contrato:** CTR-2023-092
- **Fornecedor:** BR DIGITAL
- **Tipo:** PAGAMENTO
- **Secretaria:** PREFEITURA
- **Status:** CONCLUÍDO
- **Data:** 20/01/2024
- **Observações:** Pagamento realizado em 19/01/2024. Processo arquivado.

## Cenários de Teste

### Teste de Filtros

1. **Filtrar por Fornecedor OI.SA:**
   - Deve retornar Processos 1 e 6

2. **Filtrar por Tipo PAGAMENTO:**
   - Deve retornar Processos 1, 3, 6 e 8

3. **Filtrar por Secretaria DTI:**
   - Deve retornar Processos 1 e 7

4. **Filtro Combinado (Fornecedor: CLARO.SA + Tipo: TERMO ADITIVO):**
   - Deve retornar Processos 2 e 7

5. **Limpar Filtros:**
   - Deve mostrar todos os 8 processos

### Teste de Exportação

1. **Exportar Todos (sem filtros):**
   - Excel e PDF devem conter os 8 processos

2. **Exportar Filtrado (ex: apenas SAUDE):**
   - Excel e PDF devem conter apenas Processos 3 e 6

3. **Verificar Formatação PDF:**
   - Cabeçalho: "Prefeitura de Aparecida"
   - Rodapé: Número de página e total de processos
   - Tabela com todas as colunas formatadas

4. **Verificar Formatação Excel:**
   - Cabeçalhos em negrito
   - Colunas com largura adequada
   - Dados completos em todas as células

### Teste CRUD

1. **Criar:**
   - Cadastrar novo processo
   - Verificar se aparece na lista
   - Verificar data de criação no Firestore

2. **Editar:**
   - Clicar em editar de um processo existente
   - Alterar o Status
   - Salvar e verificar atualização na lista

3. **Excluir:**
   - Clicar em excluir
   - Confirmar exclusão
   - Verificar remoção da lista

### Teste de Validação

1. **Campos Obrigatórios:**
   - Tentar salvar formulário vazio
   - Verificar mensagens de erro
   - Todos os campos (exceto Observações) devem estar marcados como obrigatórios

2. **Tamanho Mínimo:**
   - Inserir "12" em Número do Processo (menos que 3 caracteres)
   - Verificar mensagem de erro

3. **Tamanho Máximo:**
   - Inserir texto com mais de 500 caracteres em Observações
   - Verificar mensagem de erro

4. **Data:**
   - Tentar salvar sem data
   - Verificar que campo é obrigatório

## Comandos para Teste

### Limpar Cache do Navegador
```
Ctrl + Shift + Delete (Windows)
Cmd + Shift + Delete (Mac)
```

### Ver Console do Navegador
```
F12 ou Ctrl + Shift + I
```

### Ver Dados no Firestore
1. Acesse Firebase Console
2. Firestore Database
3. Coleção: processos
4. Verifique os documentos criados

## Checklist de Testes

- [ ] Sistema carrega sem erros
- [ ] Lista de processos é exibida
- [ ] Filtros funcionam individualmente
- [ ] Filtros funcionam em combinação
- [ ] Botão "Limpar Filtros" funciona
- [ ] Botão "Novo Processo" abre formulário
- [ ] Formulário valida campos obrigatórios
- [ ] Processo é criado com sucesso
- [ ] Processo criado aparece na lista
- [ ] Edição abre formulário preenchido
- [ ] Edição salva alterações
- [ ] Exclusão remove processo
- [ ] Confirmação de exclusão funciona
- [ ] Exportação Excel funciona
- [ ] Excel contém dados corretos
- [ ] Exportação PDF funciona
- [ ] PDF está formatado corretamente
- [ ] Exportação respeita filtros ativos
- [ ] Mensagens de sucesso/erro aparecem
- [ ] Sistema é responsivo em mobile
- [ ] Navegação entre páginas funciona
- [ ] Dados persistem após reload da página

## Melhorias Futuras Sugeridas

1. **Autenticação:**
   - Login com Firebase Auth
   - Diferentes perfis (admin, visualizador, editor)

2. **Busca Textual:**
   - Campo de busca por número de processo ou fornecedor

3. **Paginação:**
   - Para lidar com grandes volumes de dados

4. **Dashboard:**
   - Gráficos com estatísticas
   - Processos por status
   - Processos por secretaria

5. **Histórico:**
   - Log de alterações de cada processo
   - Quem editou e quando

6. **Anexos:**
   - Upload de documentos PDF
   - Storage do Firebase

7. **Notificações:**
   - Alertas de processos pendentes
   - E-mail automático

8. **Relatórios Personalizados:**
   - Filtros de data
   - Agrupamento por período
   - Exportação de estatísticas
