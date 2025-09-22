# Pomodoro Timer

Um aplicativo de timer Pomodoro moderno e elegante construído com Tauri, React e TypeScript.

## ✨ Funcionalidades

- ⏱️ Timer Pomodoro clássico (25 minutos de trabalho, 5 minutos de pausa)
- ⏸️ Controles de Iniciar/Pausar e Pular
- 🔔 Notificações sonoras ao final de cada sessão
- 🎨 Interface moderna e minimalista
- 🪟 Janela sempre no topo para fácil visualização
- 🚀 Performance nativa com Tauri

## 🛠️ Pré-requisitos

- [Bun](https://bun.sh/) (v1.0 ou superior)
- [Rust](https://rustup.rs/) (para compilação do Tauri)
- [Node.js](https://nodejs.org/) (v18 ou superior, para compatibilidade)

## 📦 Instalação

1. Clone o repositório:
   ```bash
   git clone https://github.com/andersonr/daily.git
   cd daily
   ```

2. Instale as dependências:
   ```bash
   bun install
   ```

## 🚀 Executando o Projeto

### Modo de Desenvolvimento
```bash
bun run tauri dev
```

### Build para Produção
```bash
bun run tauri build
```

### Apenas Frontend (desenvolvimento web)
```bash
bun run dev
```

## 🎯 Como Usar

1. **Iniciar Timer**: Clique no botão ▶️ para iniciar uma sessão de 25 minutos
2. **Pausar**: Clique no botão ⏸️ para pausar o timer
3. **Pular**: Clique no botão ⏭️ para pular para a próxima sessão
4. **Notificações**: O app emitirá um som quando a sessão terminar

## ⚙️ Configurações

O timer está configurado com os intervalos padrão da técnica Pomodoro:
- **Trabalho**: 25 minutos
- **Pausa Curta**: 5 minutos
- **Pausa Longa**: 15 minutos (a cada 4 sessões)

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Rust + Tauri
- **Gerenciador de Pacotes**: Bun
- **Estilização**: CSS3 com variáveis customizadas

## 📁 Estrutura do Projeto

```
daily/
├── src/                    # Código React/TypeScript
│   ├── App.tsx            # Componente principal
│   ├── App.css            # Estilos principais
│   └── main.tsx           # Ponto de entrada
├── src-tauri/             # Código Rust/Tauri
│   ├── src/               # Código fonte Rust
│   ├── Cargo.toml         # Dependências Rust
│   └── tauri.conf.json    # Configuração do Tauri
├── package.json           # Dependências e scripts
└── README.md              # Este arquivo
```

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📚 Sobre a Técnica Pomodoro

A Técnica Pomodoro é um método de gerenciamento de tempo desenvolvido por Francesco Cirillo no final dos anos 1980. A técnica usa um cronômetro para dividir o trabalho em intervalos, tradicionalmente de 25 minutos, separados por pausas curtas.

---

Desenvolvido com ❤️ usando Tauri + React + Bun
