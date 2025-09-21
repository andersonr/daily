# Daily - Aplicativo Pomodoro

Um aplicativo de produtividade baseado na técnica Pomodoro, desenvolvido com Tauri, React e TypeScript.

## 🚀 Funcionalidades

- ⏱️ **Timer Pomodoro**: Cronômetro configurável para sessões de trabalho
- ⏸️ **Pausas**: Pausas curtas e longas automáticas
- 📝 **Gerenciamento de Tarefas**: Adicione, edite e gerencie suas tarefas
- 📊 **Estatísticas**: Acompanhe pomodoros completados e tempo total trabalhado
- 🎯 **Foco**: Interface limpa e minimalista para máxima concentração
- 🔧 **Configurável**: Ajuste tempos de trabalho e pausa conforme sua necessidade

## 📋 Pré-requisitos

Antes de executar o projeto, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (versão 16 ou superior)
- [Rust](https://rustup.rs/) (para compilar o backend Tauri)
- [Git](https://git-scm.com/)

## 🛠️ Instalação

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/andersonr/daily.git
   cd daily
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

## 🚀 Executando a Aplicação

### Modo de Desenvolvimento
```bash
npm run tauri dev
```

### Build para Produção
```bash
npm run tauri build
```

## 🎮 Como Usar

1. **Adicionar Tarefa**: Clique em "Adicionar Tarefa" e digite o nome da tarefa
2. **Iniciar Pomodoro**: Clique no botão ▶️ para iniciar o cronômetro
3. **Pausar/Retomar**: Use o botão ⏸️ para pausar ou retomar o timer
4. **Pular**: Use o botão ⏭️ para pular para a próxima sessão
5. **Gerenciar Tarefas**: Use os botões na lista para pausar, arquivar ou deletar tarefas

## ⚙️ Configurações

- **Tempo de Trabalho**: Duração das sessões de foco (padrão: 25 minutos)
- **Pausa Curta**: Duração das pausas curtas (padrão: 5 minutos)
- **Pausa Longa**: Duração das pausas longas (padrão: 15 minutos)
- **Intervalo de Pausa Longa**: A cada quantos pomodoros fazer pausa longa (padrão: 4)

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React + TypeScript + Vite
- **Backend**: Tauri (Rust)
- **Styling**: CSS3 com design moderno e responsivo
- **Build**: Tauri CLI

## 📁 Estrutura do Projeto
