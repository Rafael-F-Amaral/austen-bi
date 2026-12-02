# Estudo de Caso: Austen BI

> **Ecossistema:** Austen Industrial OS — Plataforma de Manufatura & Chão de Fábrica  
> **Stack:** React • TypeScript • Vite • Recharts • Tailwind CSS • Vitest  
> **Modo Portfólio:** Standalone (zero banco, com dados simulados em memória/`localStorage` e cache IndexedDB)

---

## 1. O Problema
Antes do sistema, toda a matemática de produção e cronoanálise ficava concentrada em planilhas complexas controladas por uma única pessoa na empresa. Para a supervisão e para a diretoria — muitas vezes sem familiaridade técnica com planilhas avançadas — era difícil interpretar os números brutos com rapidez. Quando havia necessidade de ajustar um processo ou priorizar um material urgente, a leitura demorava e as decisões acabavam atrasando.

---

## 2. Quem Usa e Como Funciona
O **Austen BI** é usado diariamente por **diretoria, gerência e supervisão**. Logo ao abrir o painel, a liderança enxerga os volumes produzidos em tempo real e consegue decidir rápido se precisa redirecionar operadores, ajustar processos ou destravar algum gargalo na linha.

---

## 3. Funcionalidades que Geram Mais Valor
- **Cadência e Produção por Hora:** Gráficos claros mostrando o ritmo da fábrica ao longo do turno (com identificação natural de horários de pico e pausas).
- **Desempenho por Operador:** Comparativo visual entre operadores e operações, ajudando a identificar quem já tem alta performance e quem precisa de acompanhamento ou treinamento direcionado.
- **Visão de Operações Auxiliares e Materiais:** Filtro por semana, busca rápida e acompanhamento consolidado de refugo e retrabalho.

---

## 4. Arquitetura e O Maior Desafio

```mermaid
flowchart LR
    PROD["Austen Produção\n(Coleta no Chão de Fábrica)"] -->|"Registros e Lotes"| ENGINE["Motor Analítico Austen BI\n(Agregação & Cronoanálise)"]
    ENGINE --> CAD["Cadência por Hora"]
    ENGINE --> OP["Desempenho por Operador"]
    ENGINE --> AUX["Operações Auxiliares"]
```

O maior desafio foi **simplificar dezenas de cálculos e métricas de cronoanálise na interface gráfica sem transformar a tela em uma "sopa de letrinhas"**. A regra foi traduzir cada indicador em gráficos limpos e tabelas objetivas para que qualquer pessoa da liderança batesse o olho e entendesse em segundos.

Na parte técnica, o módulo conta com processamento analítico tipado em TypeScript, cache local para carregamento rápido de grandes volumes de registros e **30 testes automatizados** (Vitest) cobrindo as regras de cálculo.

---

## 5. Impacto e Resultados
- **Leitura praticamente instantânea:** O que antes dependia de planilhas intermediárias passou a ficar acessível em tempo real para toda a gestão.
- **Melhor balanceamento de materiais:** A fábrica passou a direcionar o foco para o que importa no dia a dia — evitando produzir demais em uma etapa (gerando ociosidade depois) e evitando falta de material em operações-chave.
