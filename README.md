# Cockpit Manager

Uma aplicação web moderna para gerenciar e estratégias de corrida em um simulador de Fórmula 1. Construída com React e Vite.

## 📋 Sobre o Projeto

O Cockpit Manager é um gerenciador de cockpit completo que permite:
- Gerenciar pilotos e garagens
- Configurar estratégias de corrida
- Monitorar finanças da equipe
- Gerenciar patrocinadores
- Acompanhar noticias e posições
- Configurar setups para as provas

## 🚀 Tecnologias

- **React** 18.2.0 - Biblioteca para UI
- **Vite** 5.1.0 - Build tool e dev server
- **Node.js** - Runtime

## 📦 Instalação

### Pré-requisitos
- Node.js 16+
- npm ou yarn

### Passos

1. Clone o repositório:
```bash
git clone https://github.com/lucas94lbrdf/CockpitManager.git
cd CockpitManager
```

2. Instale as dependências:
```bash
npm install
```

## 🏃 Como Executar

### Desenvolvimento
```bash
npm run dev
```
A aplicação estará disponível em `http://localhost:5173`

### Build para Produção
```bash
npm run build
```

### Preview da Build
```bash
npm run preview
```

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── ui/             # Componentes de interface reutilizáveis
│   ├── DriverMarket.jsx
│   ├── Factory.jsx
│   ├── Garage.jsx
│   ├── News.jsx
│   ├── Office.jsx
│   ├── PitWall.jsx
│   ├── SeasonEnd.jsx
│   ├── Standings.jsx
│   ├── StrategySetup.jsx
│   └── TeamSelect.jsx
├── constants/          # Constantes da aplicação
│   ├── colors.js
│   ├── data.js
│   └── messages.js
├── utils/              # Funções utilitárias
│   ├── finance.js
│   ├── helpers.js
│   ├── negotiation.js
│   ├── sponsors.js
│   └── state.js
├── App.jsx
└── main.jsx
```

## 🎮 Funcionalidades Principais

- **Driver Market**: Mercado de pilotos
- **Factory**: Gerenciamento de fábrica
- **Garage**: Gerenciamento de garagens
- **News**: Notícias e atualizações
- **Office**: Escritório da equipe
- **Pit Wall**: Parede de pit com informações em tempo real
- **Season End**: Encerramento de temporada
- **Standings**: Classificações
- **Strategy Setup**: Configuração de estratégias
- **Team Select**: Seleção de equipe

## 🔧 Configuração

O projeto usa Vite como build tool. A configuração está em `vite.config.js`.

## 📄 Licença

Este projeto é privado.

## 👤 Autor

Lucas - [@lucas94lbrdf](https://github.com/lucas94lbrdf)

---

**Desenvolvido com ❤️**
