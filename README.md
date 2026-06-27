# AdaptIA — Plataforma de Ensino Adaptativo

> Plataforma de Conteúdo Adaptativo com IA · Projeto Extensionista 2026/1

Frontend desenvolvido em **React + Vite + Tailwind CSS**, com três perfis de usuário distintos (Aluno, Professor e Admin), autenticação via JWT e integração com backend REST em Python.

---

## Sumário

- [Visão Geral](#visão-geral)
- [Funcionalidades por Perfil](#funcionalidades-por-perfil)
- [Tecnologias](#tecnologias)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Arquitetura](#arquitetura)

---

## Visão Geral

O **AdaptIA** é uma plataforma de ensino que usa inteligência artificial para recomendar conteúdos e quizzes de forma personalizada para cada aluno. O sistema roteia automaticamente o usuário para a interface correta após o login, com base no seu perfil (`aluno`, `professor` ou `admin`).

```
Login → AuthContext (JWT) → Router
                              ├── AlunoPage
                              ├── ProfessorPage
                              └── AdminPage
```

---

## Funcionalidades por Perfil

### 👨‍🎓 Aluno

| Aba | Descrição |
|---|---|
| **Home** | Dashboard com pontuação geral, taxa de acerto, sequência de dias e recomendações de IA |
| **Matérias** | Catálogo de matérias disponíveis; adicionar/remover matérias ao perfil |
| **Pesquisa** | Busca de conteúdos por texto e filtro por área |
| **Conquistas** | Histórico de badges e marcos alcançados |
| **Turma** | Visualização da turma, convites pendentes e colegas |
| **Quiz Diário** | Quiz cronometrado gerado pela IA com base no perfil do aluno |
| **Recomendações** | Página dedicada de conteúdos recomendados pela IA |

### 👩‍🏫 Professor

| Aba | Descrição |
|---|---|
| **Visão Geral** | Dashboard com métricas da turma |
| **Minha Turma** | Gerenciamento de alunos da turma ativa |
| **Convites** | Envio e controle de convites para alunos |
| **Turmas** | Listagem e criação de turmas |
| **Matérias** | Gestão de matérias vinculadas às turmas |

### 🔐 Admin

| Aba | Descrição |
|---|---|
| **Conteúdo** | CRUD de conteúdos e tópicos da plataforma |
| **Análise** | Métricas e análises globais da plataforma |

---

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| [React](https://react.dev/) | 18.2 | UI e gerenciamento de estado |
| [Vite](https://vitejs.dev/) | 5.4 | Bundler e servidor de desenvolvimento |
| [Tailwind CSS](https://tailwindcss.com/) | 4.2 | Estilização utilitária |
| [Lucide React](https://lucide.dev/) | 1.17 | Ícones |
| [Vercel](https://vercel.com/) | — | Deploy (configurado via `vercel.json`) |

---

## Estrutura de Pastas

```
src/
├── components/
│   ├── layout/
│   │   └── Sidebar.jsx          # Navegação lateral responsiva (desktop + mobile)
│   ├── modals/
│   │   ├── ModalAlterarSenha.jsx
│   │   └── ModalPalavraChave.jsx
│   └── ui/
│       ├── Modal.jsx            # Componente base de modal
│       └── index.jsx            # Componentes reutilizáveis (Toast, Card, Button…)
├── constants/
│   ├── colors.js                # Paleta de cores centralizada
│   └── subjects.js              # Metadados das matérias (ícone, cor, área)
├── context/
│   └── AuthContext.jsx          # Contexto global de autenticação (JWT)
├── hooks/
│   ├── useFetch.js              # Hook genérico de requisição
│   ├── useIsMobile.js           # Detecção de breakpoint mobile
│   ├── useTheme.js              # Suporte a tema
│   └── useToast.js              # Notificações toast
├── pages/
│   ├── LoginPage.jsx
│   ├── QuizPage.jsx             # Quiz cronometrado (60s por questão)
│   ├── MateriaDentroPage.jsx    # Página de conteúdo de uma matéria
│   ├── RecomendacoesPage.jsx
│   ├── aluno/                   # Perfil Aluno
│   ├── professor/               # Perfil Professor
│   └── admin/                   # Perfil Admin
├── services/
│   ├── api.js                   # Cliente HTTP (fetch + Bearer token)
│   ├── authService.js           # Login / logout / persistência de sessão
│   ├── dataService.js           # Chamadas de dados (dashboard, matérias, etc.)
│   └── uploadService.js         # Upload de arquivos
├── styles/
│   └── global.css               # Estilos globais e fontes
├── utils/
│   └── materiaHelpers.js        # Funções auxiliares de matérias
├── App.jsx                      # Roteamento por perfil
└── main.jsx                     # Entry point
```

---

## Arquitetura

### Autenticação

O fluxo de autenticação usa JWT armazenado em `localStorage`:

1. O usuário faz login via `LoginPage`
2. `authService.loginApi()` envia as credenciais ao backend e recebe o token
3. `AuthContext` persiste o usuário e o token; qualquer resposta `401` da API dispara o evento `adaptia:logout`, limpando a sessão automaticamente
4. O `Router` em `App.jsx` lê o `user.perfil` e renderiza a página correta

### Cliente HTTP (`api.js`)

Wrapper sobre `fetch` com:

- **Base URL** configurável via `VITE_API_URL`
- **Authorization header** injetado automaticamente
- **Tratamento de 401** com logout automático
- Métodos: `get`, `post`, `patch`, `put`, `delete`

### Responsividade

O hook `useIsMobile` detecta telas menores que o breakpoint definido e adapta o layout — a `Sidebar` colapsa para uma barra de navegação inferior no mobile.

---


## Licença

Projeto acadêmico — Extensionista 2026/1. Uso educacional.
