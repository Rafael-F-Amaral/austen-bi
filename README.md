# Austen BI

Painel analítico e de cronoanálise industrial em tempo real para acompanhamento de cadência, desempenho por operador, refugos e balanceamento de materiais.

> **Estudo de Caso completo:** [Leia a história, arquitetura e decisões técnicas](./CASE_STUDY.md)  
> **Demo ao Vivo (Vercel):** [Acessar Demo](https://austen-bi.vercel.app/)  
> **Vídeo de Demonstração (YouTube):** [Assistir no YouTube](https://youtu.be/aCb2ROVGdbQ)

---

## O que o sistema resolve

Em operações onde os cálculos de produção ficam presos em planilhas complexas de uma única pessoa, a liderança perde agilidade para agir no turno. O **Austen BI** traduz os dados do chão de fábrica em gráficos simples e diretos:

- **Cadência por Hora:** Curvas de ritmo produtivo por turno, facilitando enxergar gargalos e horários de queda.
- **Desempenho por Operador:** Comparativo claro de produtividade e qualidade para direcionar treinamentos e alocações.
- **Operações Auxiliares e Materiais:** Filtros por semana, busca por operação e acompanhamento de refugo/retrabalho.
- **Acesso Demo em 1 Clique:** Entrada imediata na tela de login para avaliação rápida do sistema.

---

## Stack & Engenharia

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts
- **Persistência (Modo Portfólio):** Dados simulados em memória, `localStorage` e cache IndexedDB (zero dependência de banco externo para demonstração)
- **Qualidade:** Tipagem estrita (`tsc --noEmit`), ESLint sem warnings e **30 testes automatizados** com Vitest

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para validar build, lint e testes:

```bash
npm run check
```

---

## Direitos Autorais e Uso

© 2026 Rafael Amaral — **All Rights Reserved.**  
Este código é disponibilizado exclusivamente para **avaliação técnica e demonstração de portfólio**. A arquitetura de produção completa (banco relacional, views analíticas, migrações e infraestrutura on-premises) é privada. Não é permitida a cópia, redistribuição ou uso comercial sem autorização prévia.
