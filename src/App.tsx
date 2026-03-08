import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  Copy, 
  Check, 
  Layout, 
  Target, 
  Settings, 
  DollarSign, 
  Eye,
  Info,
  ArrowRight
} from "lucide-react";
import { ProjectData, BudgetCategory, Goal, Stage, BudgetLine } from "./types";
import { generateDocx, formatCurrency } from "./utils";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INITIAL_DATA: ProjectData = {
  title: "",
  area: "",
  executiveSummary: "",
  justification: "",
  generalObjective: "",
  specificObjectives: "",
  directPublic: "",
  indirectPublic: "",
  goals: [
    {
      id: "meta-1",
      title: "Meta 1: Mobilização e Planejamento",
      stages: [
        {
          id: "etapa-1-1",
          description: "",
          startMonth: 1,
          endMonth: 1,
          unit: "Relatório",
          quantity: 1,
          verification: ""
        }
      ]
    }
  ],
  budget: []
};

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ProjectData>(() => {
    const saved = localStorage.getItem("projectData");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_DATA;
      }
    }
    return INITIAL_DATA;
  });
  const [copied, setCopied] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    localStorage.setItem("projectData", JSON.stringify(data));
  }, [data]);

  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));
  const goToStep = (s: number) => setStep(s);

  const handleCopy = () => {
    const text = `
PROJETO: ${data.title}
ÁREA: ${data.area}

RESUMO EXECUTIVO:
${data.executiveSummary}

JUSTIFICATIVA:
${data.justification}

OBJETIVO GERAL:
${data.generalObjective}

OBJETIVOS ESPECÍFICOS:
${data.specificObjectives}

PÚBLICO DIRETO: ${data.directPublic}
PÚBLICO INDIRETO: ${data.indirectPublic}

METAS E ETAPAS:
${data.goals.map((g, i) => `
${g.title.startsWith("Meta") ? "" : `Meta ${i + 1}: `}${g.title}
${g.stages.map(s => `- ${s.description} (Mês ${s.startMonth}-${s.endMonth}) | ${s.quantity} ${s.unit}`).join('\n')}
`).join('\n')}

ORÇAMENTO TOTAL: ${formatCurrency(data.budget.reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}
    `;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const addGoal = () => {
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      title: `Meta ${data.goals.length + 1}: `,
      stages: [{
        id: crypto.randomUUID(),
        description: "",
        startMonth: 1,
        endMonth: 1,
        unit: "",
        quantity: 1,
        verification: ""
      }]
    };
    setData(prev => ({ ...prev, goals: [...prev.goals, newGoal] }));
  };

  const removeGoal = (id: string) => {
    if (id === "meta-1") return; // Keep logistics goal
    setData(prev => ({ ...prev, goals: prev.goals.filter(g => g.id !== id) }));
  };

  const addStage = (goalId: string) => {
    setData(prev => ({
      ...prev,
      goals: prev.goals.map(g => g.id === goalId ? {
        ...g,
        stages: [...g.stages, {
          id: crypto.randomUUID(),
          description: "",
          startMonth: 1,
          endMonth: 1,
          unit: "",
          quantity: 1,
          verification: ""
        }]
      } : g)
    }));
  };

  const removeStage = (goalId: string, stageId: string) => {
    setData(prev => ({
      ...prev,
      goals: prev.goals.map(g => g.id === goalId ? {
        ...g,
        stages: g.stages.filter(s => s.id !== stageId)
      } : g)
    }));
  };

  const addBudgetItem = (category: BudgetCategory) => {
    const newItem: BudgetLine = {
      id: crypto.randomUUID(),
      category,
      item: "",
      quantity: 1,
      months: 1,
      unitValue: 0
    };
    setData(prev => ({ ...prev, budget: [...prev.budget, newItem] }));
  };

  const removeBudgetItem = (id: string) => {
    setData(prev => ({ ...prev, budget: prev.budget.filter(b => b.id !== id) }));
  };

  const steps = [
    { title: "Início", icon: <Layout className="w-5 h-5" /> },
    { title: "Identidade", icon: <Info className="w-5 h-5" /> },
    { title: "Propósito", icon: <Target className="w-5 h-5" /> },
    { title: "Engenharia", icon: <Settings className="w-5 h-5" /> },
    { title: "Orçamento", icon: <DollarSign className="w-5 h-5" /> },
    { title: "Revisão", icon: <Eye className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50 px-6 py-4 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-stone-900 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            ID
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Gerador de Propostas</h1>
            <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Movimento ID × BeeAI</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          {steps.map((s, i) => (
            <button 
              key={i} 
              onClick={() => goToStep(i)}
              className={cn(
                "flex items-center gap-2 text-sm font-medium transition-all hover:opacity-80",
                step === i ? "text-stone-900" : "text-stone-400"
              )}
            >
              <span className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-[10px]",
                step === i ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-400"
              )}>
                {i + 1}
              </span>
              {s.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {step > 0 && (
            <button 
              onClick={prevStep}
              className="p-2 hover:bg-stone-100 rounded-full transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {step < 5 && (
            <button 
              onClick={nextStep}
              className="bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-stone-800 transition-colors"
            >
              Continuar <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-6 md:p-12">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8 text-center py-12"
            >
              <div className="inline-block p-3 bg-stone-100 rounded-2xl mb-4">
                <Layout className="w-12 h-12 text-stone-900" />
              </div>
              <h2 className="text-4xl md:text-5xl font-sans font-medium tracking-tight">
                Um projeto é a união estratégica de um <span className="italic">objetivo específico</span>, com <span className="italic">datas definidas</span> e um <span className="italic">orçamento rigoroso</span>.
              </h2>
              <p className="text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed">
                Sua ideia pode ser catalisadora de prosperidade para o nosso ecossistema e solucionar problemas reais em Roraima, convertendo inovação em um verdadeiro impacto social e econômico.
              </p>
              <button 
                onClick={nextStep}
                className="bg-stone-900 text-white px-8 py-4 rounded-full text-lg font-medium inline-flex items-center gap-3 hover:bg-stone-800 transition-all hover:scale-105"
              >
                Criar / Continuar Plano <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => {
                  if(confirm("Tem certeza? Todos os dados preenchidos serão limpos.")){
                    setData(INITIAL_DATA);
                    localStorage.removeItem("projectData");
                  }
                }}
                className="block mx-auto mt-4 text-sm text-stone-400 hover:text-stone-900 underline transition-colors"
              >
                Limpar formulário e recomeçar
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <SectionHeader 
                title="Bloco de Identidade" 
                description="Onde o projeto se posiciona no governo e na sociedade."
              />
              <div className="grid gap-6">
                <InputGroup 
                  label="Título do Projeto" 
                  description="Identificação curta e objetiva da ação principal. Deve ser autoexplicativo para que qualquer leitor entenda o tema central de imediato."
                  placeholder="Exemplo: Roraima 360: O Destino Mais Imersivo do Brasil."
                  value={data.title}
                  onChange={v => setData(d => ({ ...d, title: v }))}
                />
                <InputGroup 
                  label="Área de Atuação" 
                  description="Define a política pública ou setor governamental onde o projeto gera valor e busca recursos (ex: Cultura, Turismo, Assistência)."
                  placeholder="Exemplo: Turismo, Inovação e Economia Criativa."
                  value={data.area}
                  onChange={v => setData(d => ({ ...d, area: v }))}
                />
                <div className="grid md:grid-cols-2 gap-6">
                  <InputGroup 
                    label="Público Direto" 
                    description="Quantitativo e perfil detalhado (idade, gênero, localização) das pessoas que participam diretamente das atividades e recebem o benefício principal."
                    placeholder="Exemplo: 50 Guias de turismo locais treinados e 5.000 visitantes atendidos em quiosques de aeroportos e feiras."
                    value={data.directPublic}
                    onChange={v => setData(d => ({ ...d, directPublic: v }))}
                    maxLength={250}
                  />
                  <InputGroup 
                    label="Público Indireto" 
                    description="Estimativa de pessoas que ganham com o sucesso do projeto por reflexo (famílias, comércio local, rede de prestadores de serviços)."
                    placeholder="Exemplo: 1.500 familiares dos guias beneficiados pelo aumento da renda e o comércio local dos municípios mapeados pela expedição."
                    value={data.indirectPublic}
                    onChange={v => setData(d => ({ ...d, indirectPublic: v }))}
                    maxLength={250}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <SectionHeader 
                title="Propósito e Impacto" 
                description="O 'Porquê' e o 'Para quem'. Aqui se vende o valor do projeto."
              />
              <div className="grid gap-6">
                <InputGroup 
                  label="Resumo Executivo" 
                  type="textarea"
                  description="Visão panorâmica que explica o 'quem, o quê, onde e como' em um único parágrafo convincente. É o seu pitch de venda do projeto."
                  placeholder="Exemplo: Implementação de uma vitrine tecnológica VR em 15 municípios para posicionar Roraima como destino imersivo em feiras globais."
                  value={data.executiveSummary}
                  onChange={v => setData(d => ({ ...d, executiveSummary: v }))}
                  maxLength={1000}
                />
                <InputGroup 
                  label="Justificativa e Relevância" 
                  type="textarea"
                  description="Explica o problema real existente hoje e aponta o porquê sua solução e estratégia foram escolhidas para sanar lacunas ou aproveitar potencialidades locais, validando o diferencial através de dados e inovação."
                  placeholder="Exemplo: Roraima carece de ferramentas digitais de impacto; o tour VR moderniza a marca do estado e acelera a decisão de compra do turista."
                  value={data.justification}
                  onChange={v => setData(d => ({ ...d, justification: v }))}
                  maxLength={1000}
                />
                <InputGroup 
                  label="Objetivo Geral (Principal)" 
                  type="textarea"
                  description="Define o propósito maior da proposta de forma clara e macro, utilizando sempre um verbo no infinitivo para indicar o resultado final esperado."
                  placeholder="Exemplo: Promover o turismo de Roraima através da inovação tecnológica, atraindo novos fluxos de visitantes e fortalecendo a economia regional."
                  value={data.generalObjective}
                  onChange={v => setData(d => ({ ...d, generalObjective: v }))}
                  maxLength={1000}
                />
                <InputGroup 
                  label="Objetivos Específicos" 
                  type="textarea"
                  description="São os marcos estratégicos e desdobramentos do objetivo geral; descrevem as metas qualitativas necessárias para que o propósito maior seja atingido."
                  placeholder="Exemplo: Mapear 15 pontos turísticos; Capacitar 50 guias locais; Desenvolver interface VR compatível com dispositivos MetaQuest."
                  value={data.specificObjectives}
                  onChange={v => setData(d => ({ ...d, specificObjectives: v }))}
                  maxLength={1000}
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <SectionHeader 
                title="Engenharia (Metas e Etapas)" 
                description="Representa a linha de montagem física do seu projeto. Regra de Ouro: Utilize sempre a Meta 1 para Mobilização e Planejamento (Contratações, Aquisições e Metodologia). As metas seguintes devem realizar seus Objetivos Específicos. Ex: Se o Objetivo é 'Capacitar 50 guias', a Meta será a 'Preparação e Execução dos Ciclos de Capacitação'"
              />
              
              <div className="space-y-12">
                {data.goals.map((goal, gIdx) => (
                  <div key={goal.id} className="relative bg-white border border-stone-200 rounded-3xl p-6 md:p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        {!goal.title.startsWith("Meta") && (
                          <span className="w-8 h-8 bg-stone-900 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {gIdx + 1}
                          </span>
                        )}
                        <div className="flex-1 flex items-center gap-2">
                          <input 
                            className="text-xl font-semibold bg-transparent border-none focus:ring-0 p-0 w-full placeholder:text-stone-300"
                            placeholder="Meta (O Produto): Ex: Meta 2: Realização de 10 workshops."
                            value={goal.title}
                            onChange={e => {
                              const val = e.target.value;
                              setData(d => ({
                                ...d,
                                goals: d.goals.map(g => g.id === goal.id ? { ...g, title: val } : g)
                              }));
                            }}
                            disabled={goal.id === "meta-1"}
                          />
                          <div className="group relative ml-2">
                            <Info className="w-4 h-4 text-stone-300 cursor-help" />
                            <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-stone-900 text-white text-[10px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl font-sans font-normal normal-case">
                              <p className="font-bold mb-1">Meta (O Produto)</p>
                              É o resultado intermediário pronto e mensurável. Pense na meta como o "produto" que sai da fábrica ao final de um ciclo.
                            </div>
                          </div>
                        </div>
                      </div>
                      {goal.id !== "meta-1" && (
                        <button onClick={() => removeGoal(goal.id)} className="text-stone-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-6">
                      {goal.stages.map((stage, sIdx) => (
                        <div key={stage.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start border-t border-stone-100 pt-6">
                          <div className="md:col-span-4">
                            <LabelWithInfoHover 
                              label="Etapa/Ação Física" 
                              description="O passo a passo necessário para 'fabricar' a meta. Cada ação deve ser clara e contribuir diretamente para a entrega do produto final."
                            />
                            <input 
                              className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900"
                              placeholder="Ex: Contratação de instrutores especialistas."
                              value={stage.description}
                              onChange={e => {
                                const val = e.target.value;
                                setData(d => ({
                                  ...d,
                                  goals: d.goals.map(g => g.id === goal.id ? {
                                    ...g,
                                    stages: g.stages.map(s => s.id === stage.id ? { ...s, description: val } : s)
                                  } : g)
                                }));
                              }}
                            />
                          </div>
                          <div className="md:col-span-2 grid grid-cols-2 gap-2">
                            <div>
                              <LabelWithInfoHover 
                                label="Início" 
                                description="Define o marco temporal de partida para controle."
                              />
                              <select
                                className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900 p-2 bg-white"
                                value={stage.startMonth}
                                onChange={e => {
                                  const val = parseInt(e.target.value) || 1;
                                  setData(d => ({
                                    ...d,
                                    goals: d.goals.map(g => g.id === goal.id ? {
                                      ...g,
                                      stages: g.stages.map(s => s.id === stage.id ? { ...s, startMonth: val } : s)
                                    } : g)
                                  }));
                                }}
                              >
                                {Array.from({ length: 18 }, (_, i) => i + 1).map(num => (
                                  <option key={num} value={num}>Mês {num}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <LabelWithInfoHover 
                                label="Fim" 
                                description="Indica o mês de conclusão da etapa."
                              />
                              <select
                                className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900 p-2 bg-white"
                                value={stage.endMonth}
                                onChange={e => {
                                  const val = parseInt(e.target.value) || 1;
                                  setData(d => ({
                                    ...d,
                                    goals: d.goals.map(g => g.id === goal.id ? {
                                      ...g,
                                      stages: g.stages.map(s => s.id === stage.id ? { ...s, endMonth: val } : s)
                                    } : g)
                                  }));
                                }}
                              >
                                {Array.from({ length: 18 }, (_, i) => i + 1).map(num => (
                                  <option key={num} value={num}>Mês {num}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="md:col-span-2 grid grid-cols-2 gap-2">
                            <div>
                              <LabelWithInfoHover 
                                label="Qtd" 
                                description="Valor numérico de alcance total."
                              />
                              <input 
                                type="number"
                                className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900"
                                value={stage.quantity}
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  setData(d => ({
                                    ...d,
                                    goals: d.goals.map(g => g.id === goal.id ? {
                                      ...g,
                                      stages: g.stages.map(s => s.id === stage.id ? { ...s, quantity: val } : s)
                                    } : g)
                                  }));
                                }}
                              />
                            </div>
                            <div>
                              <LabelWithInfoHover 
                                label="Unid" 
                                description="A forma de medir a entrega (Relatório, Turma, etc)."
                              />
                              <input 
                                className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900"
                                placeholder="Unid."
                                value={stage.unit}
                                onChange={e => {
                                  const val = e.target.value;
                                  setData(d => ({
                                    ...d,
                                    goals: d.goals.map(g => g.id === goal.id ? {
                                      ...g,
                                      stages: g.stages.map(s => s.id === stage.id ? { ...s, unit: val } : s)
                                    } : g)
                                  }));
                                }}
                              />
                            </div>
                          </div>
                          <div className="md:col-span-3">
                            <LabelWithInfoHover 
                              label="Aferição" 
                              description="O documento que prova o cumprimento (Fotos, Notas Fiscais)."
                            />
                            <input 
                              className="w-full text-sm border-stone-200 rounded-lg focus:ring-stone-900 focus:border-stone-900"
                              placeholder="Ex: Relatórios fotográficos e listas de presença."
                              value={stage.verification}
                              onChange={e => {
                                const val = e.target.value;
                                setData(d => ({
                                  ...d,
                                  goals: d.goals.map(g => g.id === goal.id ? {
                                    ...g,
                                    stages: g.stages.map(s => s.id === stage.id ? { ...s, verification: val } : s)
                                  } : g)
                                }));
                              }}
                            />
                          </div>
                          <div className="md:col-span-1 pt-5">
                            <button onClick={() => removeStage(goal.id, stage.id)} className="text-stone-300 hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      <button 
                        onClick={() => addStage(goal.id)}
                        className="w-full py-3 border-2 border-dashed border-stone-100 rounded-xl text-stone-400 hover:border-stone-200 hover:text-stone-600 transition-all flex items-center justify-center gap-2 text-sm font-medium"
                      >
                        <Plus className="w-4 h-4" /> Adicionar Etapa
                      </button>
                    </div>
                  </div>
                ))}

                <button 
                  onClick={addGoal}
                  className="w-full py-6 border-2 border-dashed border-stone-200 rounded-3xl text-stone-500 hover:border-stone-900 hover:text-stone-900 transition-all flex items-center justify-center gap-3 text-lg font-medium"
                >
                  <Plus className="w-6 h-6" /> Adicionar Nova Meta
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <SectionHeader 
                title="Orçamento Inteligente" 
                description="A viabilidade financeira dividida por naturezas de despesa."
              />

              <div className="space-y-8">
                {[BudgetCategory.CAPITAL, BudgetCategory.SERVICES, BudgetCategory.CONSUMPTION].map(cat => (
                  <div key={cat} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        {cat === BudgetCategory.CAPITAL && <Settings className="w-5 h-5" />}
                        {cat === BudgetCategory.SERVICES && <Layout className="w-5 h-5" />}
                        {cat === BudgetCategory.CONSUMPTION && <DollarSign className="w-5 h-5" />}
                        Área {cat === BudgetCategory.CAPITAL ? 'A' : cat === BudgetCategory.SERVICES ? 'B' : 'C'}: {cat}
                        <span className="text-xs font-normal text-stone-400 ml-2">
                          {cat === BudgetCategory.CAPITAL && "Aquisição de bens duráveis e equipamentos."}
                          {cat === BudgetCategory.SERVICES && "Pagamento de mão de obra e consultorias."}
                          {cat === BudgetCategory.CONSUMPTION && "Itens que se esgotam com o uso imediato."}
                        </span>
                      </h3>
                      <button 
                        onClick={() => addBudgetItem(cat)}
                        className="text-sm font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" /> Adicionar Item
                      </button>
                    </div>

                    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="px-4 py-3">Item</th>
                            <th className="px-4 py-3 w-20 text-center">Qt</th>
                            <th className="px-4 py-3 w-20 text-center">Meses</th>
                            <th className="px-4 py-3 w-32 text-right">Unitário</th>
                            <th className="px-4 py-3 w-32 text-right">Total</th>
                            <th className="px-4 py-3 w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {data.budget.filter(b => b.category === cat).map(item => (
                            <tr key={item.id} className="hover:bg-stone-50 transition-colors">
                              <td className="px-4 py-2">
                                <input 
                                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm"
                                  placeholder="Descrição do item"
                                  value={item.item}
                                  onChange={e => {
                                    const val = e.target.value;
                                    setData(d => ({
                                      ...d,
                                      budget: d.budget.map(b => b.id === item.id ? { ...b, item: val } : b)
                                    }));
                                  }}
                                />
                              </td>
                              <td className="px-4 py-2">
                                <input 
                                  type="number"
                                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm text-center"
                                  value={item.quantity}
                                  onChange={e => {
                                    const val = parseInt(e.target.value) || 0;
                                    setData(d => ({
                                      ...d,
                                      budget: d.budget.map(b => b.id === item.id ? { ...b, quantity: val } : b)
                                    }));
                                  }}
                                />
                              </td>
                              <td className="px-4 py-2">
                                <input 
                                  type="number"
                                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm text-center"
                                  value={item.months}
                                  onChange={e => {
                                    const val = parseInt(e.target.value) || 0;
                                    setData(d => ({
                                      ...d,
                                      budget: d.budget.map(b => b.id === item.id ? { ...b, months: val } : b)
                                    }));
                                  }}
                                />
                              </td>
                              <td className="px-4 py-2">
                                <input 
                                  type="number"
                                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm text-right font-mono"
                                  value={item.unitValue}
                                  onChange={e => {
                                    const val = parseFloat(e.target.value) || 0;
                                    setData(d => ({
                                      ...d,
                                      budget: d.budget.map(b => b.id === item.id ? { ...b, unitValue: val } : b)
                                    }));
                                  }}
                                />
                              </td>
                              <td className="px-4 py-2 text-right font-mono font-medium">
                                {formatCurrency(item.quantity * item.months * item.unitValue)}
                              </td>
                              <td className="px-4 py-2 text-right">
                                <button onClick={() => removeBudgetItem(item.id)} className="text-stone-300 hover:text-red-500 transition-colors">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                          {data.budget.filter(b => b.category === cat).length === 0 && (
                            <tr>
                              <td colSpan={6} className="px-4 py-8 text-center text-stone-400 italic">
                                Nenhum item adicionado nesta categoria.
                              </td>
                            </tr>
                          )}
                        </tbody>
                        <tfoot className="bg-stone-50/50">
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-right text-[10px] font-bold uppercase text-stone-400">Subtotal {cat}</td>
                            <td className="px-4 py-3 text-right font-mono font-bold">
                              {formatCurrency(data.budget.filter(b => b.category === cat).reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                ))}

                <div className="bg-stone-900 text-white p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">Investimento Total do Projeto</p>
                    <h2 className="text-4xl font-mono font-bold">
                      {formatCurrency(data.budget.reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}
                    </h2>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <p className="text-[10px] text-stone-400 uppercase font-bold mb-1">Capital</p>
                      <p className="font-mono text-sm">{formatCurrency(data.budget.filter(b => b.category === BudgetCategory.CAPITAL).reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}</p>
                    </div>
                    <div className="w-px h-10 bg-stone-700" />
                    <div className="text-center">
                      <p className="text-[10px] text-stone-400 uppercase font-bold mb-1">Serviços</p>
                      <p className="font-mono text-sm">{formatCurrency(data.budget.filter(b => b.category === BudgetCategory.SERVICES).reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}</p>
                    </div>
                    <div className="w-px h-10 bg-stone-700" />
                    <div className="text-center">
                      <p className="text-[10px] text-stone-400 uppercase font-bold mb-1">Consumo</p>
                      <p className="font-mono text-sm">{formatCurrency(data.budget.filter(b => b.category === BudgetCategory.CONSUMPTION).reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between print:hidden">
                <SectionHeader 
                  title="Revisão e Exportação" 
                  description="Valide os dados e gere o documento final."
                />
                <div className="flex gap-3">
                  {showErrors && (
                    <div className="bg-red-50 text-red-600 px-4 py-2 rounded-full text-xs font-bold flex items-center border border-red-100 animate-pulse">
                      Existem campos vazios no formulário! Volte e preencha para liberar o download.
                    </div>
                  )}
                  <button 
                    onClick={() => {
                      const isValid = Object.values(data).every(v => {
                        if (typeof v === 'string') return v.trim() !== '';
                        if (Array.isArray(v)) return v.length > 0;
                        return true;
                      });
                      if (!isValid) {
                        setShowErrors(true);
                        setTimeout(() => setShowErrors(false), 5000);
                        return;
                      }
                      handleCopy();
                    }}
                    className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-full text-sm font-medium hover:bg-stone-50 transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copiado!" : "Copiar Texto"}
                  </button>
                  <button 
                    onClick={() => {
                      const isValid = Object.values(data).every(v => {
                        if (typeof v === 'string') return v.trim() !== '';
                        if (Array.isArray(v)) return v.length > 0;
                        return true;
                      });
                      if (!isValid) {
                        setShowErrors(true);
                        setTimeout(() => setShowErrors(false), 5000);
                        return;
                      }
                      generateDocx(data);
                    }}
                    className="flex items-center gap-2 px-6 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Baixar .DOCX
                  </button>
                  <button 
                    onClick={() => {
                      const isValid = Object.values(data).every(v => {
                        if (typeof v === 'string') return v.trim() !== '';
                        if (Array.isArray(v)) return v.length > 0;
                        return true;
                      });
                      if (!isValid) {
                        setShowErrors(true);
                        setTimeout(() => setShowErrors(false), 5000);
                        return;
                      }
                      window.print();
                    }}
                    className="flex items-center gap-2 px-6 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Baixar PDF
                  </button>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-[2rem] p-8 md:p-12 shadow-xl print:shadow-none print:border-none print:p-0 space-y-12 font-sans relative">
                <div className="text-center space-y-6">
                  {/* Organization Logo */}
                  <div className="flex justify-center mb-4">
                    <img src="/logo2.jpeg" alt="Logo Organização" className="h-20 object-contain" />
                  </div>
                  <h1 className="text-4xl font-bold tracking-tight">{data.title || "Projeto Sem Título"}</h1>
                  <p className="text-stone-500 uppercase tracking-widest text-sm font-sans font-bold">Plano de Trabalho MROSC</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 font-sans border-y border-stone-100 py-8">
                  <div>
                    <p className="text-[10px] font-bold text-stone-400 uppercase mb-1">Área de Atuação</p>
                    <p className="font-medium">{data.area || "Não informada"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-stone-400 uppercase mb-1">Investimento Total</p>
                    <p className="font-medium">{formatCurrency(data.budget.reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-stone-400 uppercase mb-1">Público Direto</p>
                    <p className="font-medium">{data.directPublic || "Não informado"}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <h2 className="text-2xl font-bold border-l-4 border-stone-900 pl-4">Resumo Executivo</h2>
                  <p className="text-lg leading-relaxed text-stone-700">{data.executiveSummary || "Nenhum resumo fornecido."}</p>
                </div>

                <div className="space-y-6">
                  <h2 className="text-2xl font-bold border-l-4 border-stone-900 pl-4">Justificativa</h2>
                  <p className="text-lg leading-relaxed text-stone-700">{data.justification || "Nenhuma justificativa fornecida."}</p>
                </div>

                <div className="space-y-6">
                  <h2 className="text-2xl font-bold border-l-4 border-stone-900 pl-4">Objetivo Geral</h2>
                  <p className="text-lg leading-relaxed text-stone-700">{data.generalObjective || "Não informado."}</p>
                </div>

                <div className="space-y-6">
                  <h2 className="text-2xl font-bold border-l-4 border-stone-900 pl-4">Objetivos Específicos</h2>
                  <p className="text-lg leading-relaxed text-stone-700 whitespace-pre-line">{data.specificObjectives || "Não informados."}</p>
                </div>

                <div className="space-y-8 font-sans">
                  <h2 className="text-2xl font-sans font-bold border-l-4 border-stone-900 pl-4">Metas e Etapas</h2>
                  {data.goals.map((goal, i) => (
                    <div key={goal.id} className="space-y-4">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        {!goal.title.startsWith("Meta") && (
                          <span className="w-6 h-6 bg-stone-100 rounded flex items-center justify-center text-xs">{i + 1}</span>
                        )}
                        {goal.title}
                      </h3>
                      <div className="grid gap-3">
                        {goal.stages.map(stage => (
                          <div key={stage.id} className="bg-stone-50 p-4 rounded-xl flex items-center justify-between text-sm">
                            <div>
                              <p className="font-semibold">{stage.description}</p>
                              <p className="text-stone-500 text-xs">Mês {stage.startMonth} até {stage.endMonth} • {stage.quantity} {stage.unit}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-stone-400 uppercase">Aferição</p>
                              <p className="text-xs">{stage.verification}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-8 font-sans">
                  <h2 className="text-2xl font-sans font-bold border-l-4 border-stone-900 pl-4">Detalhamento do Orçamento</h2>
                  
                  {[BudgetCategory.CAPITAL, BudgetCategory.SERVICES, BudgetCategory.CONSUMPTION].map(cat => {
                    const catItems = data.budget.filter(b => b.category === cat);
                    if (catItems.length === 0) return null;
                    
                    return (
                      <div key={cat} className="space-y-4">
                        <h3 className="font-bold text-lg">{cat}</h3>
                        <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-stone-50 text-stone-500 font-bold uppercase text-[10px] border-b border-stone-200">
                            <tr>
                              <th className="px-4 py-2">Item</th>
                              <th className="px-4 py-2 text-center w-16">Qtd</th>
                              <th className="px-4 py-2 text-center w-16">Meses</th>
                              <th className="px-4 py-2 text-right w-32">Unitário</th>
                              <th className="px-4 py-2 text-right w-32">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {catItems.map(item => (
                              <tr key={item.id} className="text-stone-700">
                                <td className="px-4 py-2">{item.item}</td>
                                <td className="px-4 py-2 text-center">{item.quantity}</td>
                                <td className="px-4 py-2 text-center">{item.months}</td>
                                <td className="px-4 py-2 text-right">{formatCurrency(item.unitValue)}</td>
                                <td className="px-4 py-2 text-right font-medium">{formatCurrency(item.quantity * item.months * item.unitValue)}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-stone-50 border-t border-stone-200">
                            <tr>
                              <td colSpan={4} className="px-4 py-2 text-right text-[10px] uppercase font-bold text-stone-500">Subtotal</td>
                              <td className="px-4 py-2 text-right font-bold">
                                {formatCurrency(catItems.reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0))}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-12 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-4 grayscale opacity-50">
                    <div className="w-8 h-8 bg-black rounded flex items-center justify-center text-white font-bold text-xs">ID</div>
                    <div className="h-4 w-px bg-stone-300" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">BeeAI Technology</p>
                  </div>
                  <p className="text-xs text-stone-400 font-sans italic">Gerado em {new Date().toLocaleDateString('pt-BR')}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-100 p-6 text-center print:hidden">
        <p className="text-xs text-stone-400 font-medium uppercase tracking-widest">
          Movimento ID © 2024 • Liderança Social & Tecnologia
        </p>
      </footer>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-1">
      <h2 className="text-3xl font-sans font-bold tracking-tight">{title}</h2>
      <p className="text-stone-500">{description}</p>
    </div>
  );
}

function LabelWithInfo({ label, description }: { label: string; description: string }) {
  return (
    <div className="mb-2">
      <label className="text-[10px] uppercase font-bold text-stone-900 block">{label}</label>
      <p className="text-[10px] text-stone-500 font-medium leading-tight mt-0.5">{description}</p>
    </div>
  );
}

function LabelWithInfoHover({ label, description }: { label: string; description: string }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <label className="text-[10px] uppercase font-bold text-stone-900 block">{label}</label>
      <div className="group relative">
        <Info className="w-3 h-3 text-stone-300 cursor-help hover:text-stone-500 transition-colors" />
        <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-stone-900 text-white text-[9px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl leading-tight font-sans font-normal normal-case">
          {description}
        </div>
      </div>
    </div>
  );
}

function InputGroup({ 
  label, 
  description, 
  placeholder, 
  value, 
  onChange, 
  type = "text",
  maxLength = 250
}: { 
  label: string; 
  description: string; 
  placeholder: string; 
  value: string; 
  onChange: (v: string) => void;
  type?: "text" | "textarea";
  maxLength?: number;
}) {
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold uppercase tracking-wider text-stone-900">{label}</label>
          <span className="text-[10px] font-bold text-stone-400">{value.length} / {maxLength}</span>
        </div>
        <p className="text-xs text-stone-500 leading-snug">{description}</p>
      </div>
      {type === "text" ? (
        <input 
          className="w-full bg-white border-stone-200 rounded-2xl p-4 focus:ring-stone-900 focus:border-stone-900 transition-all shadow-sm placeholder:text-stone-300"
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          maxLength={maxLength}
        />
      ) : (
        <textarea 
          rows={4}
          className="w-full bg-white border-stone-200 rounded-2xl p-4 focus:ring-stone-900 focus:border-stone-900 transition-all shadow-sm placeholder:text-stone-300 resize-none"
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          maxLength={maxLength}
        />
      )}
    </div>
  );
}
