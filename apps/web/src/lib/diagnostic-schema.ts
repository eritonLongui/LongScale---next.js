export const DIAGNOSTIC_FORM_VERSION = "v1.0";

export interface DiagnosticQuestion {
  key: string;
  section: string;
  label: string;
  guidance: string;
  required?: boolean;
}

export interface DiagnosticAnswerRow {
  key: string;
  section: string;
  label: string;
  rawAnswer: string;
  reviewedAnswer: string;
  status: "ok" | "missing" | "unknown_key";
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    key: "revenue_model",
    section: "Contexto do Negócio",
    label: "Como a empresa gera receita?",
    guidance: "Ex.: contratos recorrentes, venda unitária, projetos, marketplace.",
    required: true,
  },
  {
    key: "main_products_services",
    section: "Contexto do Negócio",
    label: "Quais são os 3 principais produtos ou serviços em faturamento?",
    guidance: "Inclua a participação aproximada na receita total, se souber.",
    required: true,
  },
  {
    key: "pricing_method",
    section: "Comercial",
    label: "Como os preços são definidos e atualizados atualmente?",
    guidance: "Ex.: markup sobre custo, concorrentes, precificação por valor.",
  },
  {
    key: "payment_terms",
    section: "Comercial",
    label: "Qual o prazo médio de recebimento vs. pagamento?",
    guidance: "Ex.: clientes pagam em 30 dias; fornecedores em 15 dias.",
  },
  {
    key: "biggest_cost_drivers",
    section: "Estrutura de Custos",
    label: "Quais são os maiores custos fixos e variáveis?",
    guidance: "Ex.: folha, aluguel, frete, matéria-prima, mídia paga.",
    required: true,
  },
  {
    key: "margin_pain_points",
    section: "Estrutura de Custos",
    label: "Onde você suspeita que há perda de margem ou desperdício hoje?",
    guidance: "Liste observações concretas do empresário ou gestor.",
  },
  {
    key: "accounting_maturity",
    section: "Governança Financeira",
    label: "Como os controles financeiros são mantidos?",
    guidance: "Ex.: ERP, planilhas, contabilidade externa, apenas extratos bancários.",
  },
  {
    key: "top_goals_12m",
    section: "Prioridades",
    label: "Quais são as principais prioridades financeiras para os próximos 12 meses?",
    guidance: "Ex.: melhorar caixa, elevar margem bruta, reduzir dívida.",
  },
];
