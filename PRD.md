# PRD — Assistente de Consultoria Financeira

**Versão:** 0.1  
**Data:** 23/12/2026  
**Status:** escopo inicial do MVP  
**Nome do produto:** provisório

## 1. Visão do produto

Uma aplicação web de uso interno para apoiar um consultor financeiro na organização de informações de PMEs, análise de DRE e investigação de oportunidades de melhoria de rentabilidade. Cada empresa terá um perfil próprio, dados financeiros e histórico de análises. Um assistente de IA ajudará o consultor a interpretar indicadores, formular hipóteses e decidir o que investigar com o empresário.

A ferramenta **não substitui contabilidade, auditoria ou julgamento profissional**. Os cálculos financeiros devem ser determinísticos; a IA será usada para interpretação e apoio à investigação.

## 2. Usuário e público inicial

- **Usuário principal:** o consultor (inicialmente, um único usuário interno).
- **Público atendido:** pequenas e médias empresas (PMEs).
- **Segmentos a testar:** B2B, varejo e prestação de serviços. O produto não será especializado em apenas um segmento no MVP.
- **Perfil da empresa:** faturamento, número de funcionários, segmento e modelo de negócio serão informações de contexto, não filtros rígidos de elegibilidade. A faixa de faturamento mencionada inicialmente ainda não está definida como limite nem tem periodicidade confirmada.
- **Acesso dos clientes:** fora do MVP. O consultor recebe as informações e opera a ferramenta.

## 3. Problema a resolver

Informações de clientes chegam em formatos e níveis de organização diferentes. O consultor precisa reunir o contexto operacional, organizar os dados financeiros, interpretar a DRE e acompanhar investigações ao longo da consultoria. O produto deve reduzir esse trabalho manual e ajudar a revelar pontos que merecem atenção, sem apresentar hipóteses da IA como fatos comprovados.

## 4. Objetivos do MVP

1. Cadastrar e manter o contexto de cada empresa em um único lugar.
2. Disponibilizar o formulário de diagnóstico para download em CSV, XLSX e PDF.
3. Importar respostas preenchidas em CSV/XLSX e permitir revisão antes de salvar.
4. Registrar ou importar uma DRE existente, inicialmente por CSV/XLSX, com mapeamento e validação das contas.
5. Calcular indicadores financeiros selecionados por meio de um motor determinístico e testável.
6. Permitir conversas com IA contextualizadas pelo perfil, diagnóstico e dados financeiros da empresa.
7. Registrar histórico de conversas, hipóteses e informações obtidas durante as investigações.

## 5. Fluxo principal

1. O consultor cria uma empresa e preenche seus dados básicos.
2. Baixa o formulário de diagnóstico no formato adequado e o envia ao cliente.
3. Recebe o formulário preenchido e importa CSV/XLSX; respostas são conferidas antes de serem persistidas. O PDF será inicialmente uma versão legível/imprimível, não um formato de importação automática.
4. Importa uma DRE existente em CSV/XLSX e associa as contas recebidas às categorias internas. A classificação precisa ser revisada pelo consultor.
5. O motor financeiro calcula os indicadores que puderem ser obtidos com os dados disponíveis e mostra a origem dos valores.
6. O consultor conversa com o assistente sobre a empresa ou um indicador específico.
7. O assistente sugere hipóteses, perguntas e pontos de investigação. O consultor coleta novas informações e as registra no contexto da empresa.
8. O assistente pode aprofundar a análise com o contexto atualizado. Nenhuma recomendação ou alteração financeira é aplicada automaticamente.

## 6. Escopo funcional

### Incluído no MVP

- Autenticação do consultor.
- Cadastro, edição e consulta de empresas.
- Perfil da empresa: segmento, modelo de negócio, faturamento, equipe e descrição da operação.
- Formulário de diagnóstico versionado e exportável em CSV, XLSX e PDF.
- Importação e revisão de respostas em CSV/XLSX.
- Importação de DRE existente em CSV/XLSX, mapeamento de contas e validação de dados.
- Motor financeiro em TypeScript, com indicadores definidos e aprovados pelo consultor.
- Assistente conversacional com contexto selecionado da empresa.
- Histórico por empresa: conversas, hipóteses e notas de investigação.
- Exportação básica dos dados da empresa para permitir cópia/portabilidade.

### Fora do MVP

- Construção automática de uma DRE do zero. As regras de coleta, classificação e validação serão definidas depois de o consultor revisar exemplos reais.
- Importação automática de DRE em PDF ou leitura por OCR.
- Integrações com ERP, bancos ou sistemas contábeis.
- Benchmark automático de mercado ou afirmações de “margem ideal” por segmento.
- Previsões, machine learning e análises estatísticas avançadas.
- Portal ou login para clientes.
- Dashboard executivo avançado, gestão de tarefas e acompanhamento automatizado de planos de ação.
- Comercialização como SaaS multiempresa/multiconsultor.

## 7. Requisitos de IA e gateway

- Criar uma camada de integração que desacople a aplicação dos provedores de IA.
- Configurar provedores/modelos por ambiente, mantendo chaves em **secrets** do backend, nunca no navegador ou no repositório.
- Permitir modelo principal e modelos de fallback; registrar provedor/modelo utilizado, latência, status e consumo disponível, sem registrar conteúdo financeiro integral nos logs técnicos.
- Acionar fallback apenas para falhas transitórias, como rate limit, timeout ou indisponibilidade. Erros de validação, autenticação ou política não devem ser repetidos cegamente em outro provedor.
- Aplicar limites de requisição, timeout, tamanho de contexto e controle de custos.
- Enviar à IA apenas o contexto necessário, evitando dados pessoais e identificadores que não sejam úteis.
- Identificar recomendações como hipóteses, indicar os dados que as motivaram e explicitar quando faltarem informações.
- Não permitir que a IA altere a DRE ou grave mudanças relevantes sem confirmação do consultor.
- O uso de cotas gratuitas deve respeitar os termos e limites de cada provedor. O sistema não deve criar ou alternar contas para contornar limites.

## 8. Arquitetura técnica inicial

- **Frontend:** Next.js + TypeScript.
- **Dados e autenticação:** projeto Supabase pertencente ao consultor, com Auth, Postgres e Storage privado quando necessário.
- **Acesso ao banco:** Supabase client no frontend com publishable key e políticas RLS. Chaves secret/service-role somente em componentes de servidor confiáveis.
- **Hospedagem web:** Cloudflare Pages para exportação estática enquanto a aplicação não precisar de recursos Next.js executados no servidor.
- **Gateway de IA:** Cloudflare Worker em TypeScript, autenticado e com chaves dos provedores armazenadas como secrets.
- **Motor financeiro:** pacote TypeScript independente da interface e dos provedores de IA.
- **Testes:** Vitest para regras financeiras e Playwright para fluxos essenciais.

### Decisão sobre Python

Python **não é requisito do MVP**. TypeScript atende à importação inicial, validação, transformação dos dados e cálculos financeiros, mantendo uma única implementação das regras de negócio. Introduzir Python agora criaria outro serviço para desenvolver, hospedar, proteger e monitorar.

Python poderá ser adicionado em uma fase posterior, em um serviço separado, caso surjam necessidades concretas de análise estatística, previsão ou processamento de dados que justifiquem bibliotecas e recursos próprios desse ecossistema. Não duplicar em Python as fórmulas financeiras já implementadas em TypeScript.

### Decisão sobre o proxy de IA

Construir um **gateway pequeno e específico**, inspirado nos conceitos do LiteLLM, não uma reimplementação completa do LiteLLM. Ele terá configuração de provedores/modelos, roteamento, fallback, timeout, limites e logs operacionais. Começar com um provedor principal e validar ao menos um fallback antes de considerar a funcionalidade concluída. Avaliar LiteLLM pronto caso a necessidade de roteamento cresça a ponto de justificar um serviço Python separado.

## 9. Segurança e privacidade

- Supabase Auth obrigatório para acessar a aplicação.
- RLS habilitado em todas as tabelas expostas; cada registro vinculado ao usuário autorizado.
- Buckets de arquivos privados e políticas próprias de acesso, caso arquivos originais sejam armazenados.
- Nunca incluir secrets do Supabase ou dos provedores de IA em código cliente, variáveis públicas ou Git.
- Minimizar e, quando possível, anonimizar dados enviados aos provedores de IA.
- Exibir ao consultor quando dados serão enviados a um provedor externo.
- Oferecer exportação e exclusão dos dados de uma empresa.
- Não usar dados reais de clientes em exemplos, fixtures, screenshots ou documentação pública.

## 10. Critérios de aceite do MVP

- O consultor consegue autenticar-se e acessar apenas os dados autorizados.
- Consegue criar, editar e localizar empresas.
- Consegue baixar o formulário de diagnóstico em CSV, XLSX e PDF.
- Consegue importar respostas CSV/XLSX, revisar os campos e salvar o resultado.
- Consegue importar uma DRE CSV/XLSX, mapear contas e revisar inconsistências antes de salvar.
- Os indicadores implementados são reproduzíveis, possuem testes automatizados e mostram os valores de origem.
- A IA recebe o contexto da empresa selecionada, mantém histórico e apresenta hipóteses fundamentadas nos dados disponíveis.
- O gateway consegue usar o modelo principal e acionar um fallback em falha transitória, sem expor credenciais.
- O consultor consegue exportar e excluir os dados da empresa.
- Um caso de teste revisado pelo consultor valida o fluxo completo, sem exigir que a ferramenta substitua sua avaliação profissional.

## 11. Plano de implementação até o MVP

| Etapa | Entrega principal | Resultado esperado |
|---|---|---|
| 0. Descoberta | Revisar o formulário existente, escolher os campos do perfil e definir o modelo de importação. | Contrato de dados e exemplos de arquivos definidos. |
| 1. Fundação | Criar repositório, estrutura Next.js, padrões de código, testes e ambientes. | Projeto executável e organizado. |
| 2. Supabase | Configurar Auth, tabelas, RLS, Storage privado se necessário e migrações. | Dados persistidos com acesso protegido. |
| 3. Empresas e diagnóstico | CRUD de empresas, formulário exportável CSV/XLSX/PDF e importação CSV/XLSX. | Perfil e diagnóstico utilizáveis. |
| 4. DRE e motor financeiro | Importação CSV/XLSX, mapeamento de contas, validações, indicadores e testes. | Primeira análise financeira reproduzível. |
| 5. Gateway de IA | Worker autenticado, configuração por ambiente, provedor principal, fallback, limites e observabilidade básica. | Integração de IA protegida e resiliente. |
| 6. Assistente contextual | Chat por empresa, contexto controlado, histórico, notas e registro de investigações. | Ciclo de investigação completo. |
| 7. Validação e deploy | Testes ponta a ponta, revisão de segurança, documentação e publicação no Cloudflare. | MVP utilizável pelo consultor. |

**Marco de conclusão:** o consultor consegue cadastrar uma PME, coletar e importar seu diagnóstico, importar uma DRE existente, revisar indicadores, investigar um ponto com a IA, registrar novas informações e retomar a análise posteriormente.

## 12. Pendências conhecidas

- Receber e revisar o formulário de diagnóstico já criado pelo consultor.
- Confirmar os campos e a periodicidade do faturamento informado.
- Definir com o consultor a estrutura de contas, categorias e indicadores da DRE.
- Definir posteriormente o processo confiável para montar uma DRE do zero.
- Validar cálculos e classificações com exemplos revisados por alguém com conhecimento financeiro/contábil.
- Escolher os provedores de IA após verificar disponibilidade, termos, privacidade e limites vigentes.

## 13. Licença e repositório

Proposta inicial: repositório público com licença **MIT**, caso os autores concordem em permitir uso, modificação e redistribuição, inclusive comercial, mantendo o aviso de copyright e a licença. Essa escolha favorece reutilização e portfólio, mas permite que terceiros reutilizem o código em produtos comerciais.

O código público não deve conter dados de clientes, credenciais, configurações privadas ou arquivos reais. Usar `.env.example` com nomes de variáveis fictícios, `.gitignore` para arquivos locais e secrets configurados diretamente no Supabase/Cloudflare. O deploy do consultor pode apontar para uma configuração/fork privado, mas a aplicação publicada ainda precisa de autenticação — repositório privado não substitui controle de acesso.
