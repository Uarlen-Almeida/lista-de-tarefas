# Lista de Tarefas (To-Do)

Aplicação de lista de tarefas em **HTML5**, **CSS3** e **JavaScript puro** (vanilla), com persistência em `localStorage`. Sem bibliotecas nem frameworks.

## Como usar

1. Abra o arquivo **`index.html`** no navegador (duplo clique ou arraste para a janela do navegador).
2. Não é necessário servidor: funciona abrindo o arquivo localmente.

## Requisitos

- Navegador moderno (Chrome, Firefox, Edge, Safari, etc.).

## Funcionalidades

- **Adicionar tarefa**: digite no campo e clique em "Adicionar" (ou Enter). Não é possível adicionar texto vazio.
- **Concluir tarefa**: clique no texto da tarefa ou no botão ✓ para marcar como concluída; clique de novo para desfazer. Tarefas concluídas aparecem riscadas e com opacidade reduzida.
- **Remover tarefa**: botão "Remover" em cada item.
- **Persistência**: as tarefas são salvas no `localStorage` e restauradas ao reabrir a página.
- **Contador**: exibe "X pendentes / Y concluídas".
- **Limpar concluídas**: botão para remover todas as tarefas já concluídas (com confirmação).

## Estrutura do projeto

```
lista-de-tarefas/
├── index.html
├── css/
│   └── estilo.css
├── js/
│   └── script.js
└── README.md
```

Feito por Uarlen Almeida Lopes — 2025
