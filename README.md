# BikeBoard: testes E2E com Playwright

![E2E Tests](https://github.com/XvKmaxXv/bikeboard-playwright/actions/workflows/e2e-tests.yml/badge.svg?branch=main)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

Automação de **testes E2E** com Playwright para o BikeBoard, uma plataforma de classificados para compra e venda de bicicletas.

> Projeto de estudo desenvolvido no curso **[One Click Testing](https://www.udemy.com/course/one-click-testing)** (Udemy). A aplicação testada e a base do projeto vêm do curso; a automação foi feita por mim. A mesma aplicação também está automatizada com Cypress e Robot Framework (ver [Outras versões](#outras-versões)).

## Sumário

- [Stack](#stack)
- [Cenários cobertos](#cenários-cobertos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como rodar](#como-rodar)
- [CI/CD](#cicd)
- [Boas práticas aplicadas](#boas-práticas-aplicadas)
- [Além do curso](#além-do-curso)
- [Outras versões](#outras-versões)

## Stack

| Ferramenta | Uso |
| --- | --- |
| Playwright | Testes E2E em Chromium, Firefox e WebKit |
| JavaScript | Linguagem dos testes |
| serve | Servidor estático da aplicação |
| dotenv | Configuração por variáveis de ambiente |

## Cenários cobertos

**6 testes E2E** do cadastro de anúncio, cada um executado nos 3 navegadores. A aplicação não tem back-end, então as respostas da API são simuladas com `page.route`.

| Funcionalidade | Cenários |
| --- | --- |
| Cadastro de anúncio | Cadastro com sucesso · todos os campos obrigatórios vazios · WhatsApp com formato inválido · WhatsApp com menos de 10 dígitos · descrição com menos de 30 caracteres · preço abaixo de R$ 100 |

## Estrutura do projeto

```
bikeboard-playwright/
├── playwright/
│   ├── e2e/
│   │   └── ads.spec.js    # Cadastro de anúncio
│   └── support/
│       ├── actions/       # Ações da página (abrir, preencher, enviar)
│       ├── fixtures/      # Massa de dados
│       └── mocks/         # Respostas simuladas da API
├── src/                   # Build da aplicação (vem do curso)
├── .github/workflows/     # Pipeline de CI
├── .env.example
└── playwright.config.js
```

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22 ou superior
- [Yarn](https://yarnpkg.com/)

### Instalação

```bash
git clone https://github.com/XvKmaxXv/bikeboard-playwright.git
cd bikeboard-playwright
yarn install
yarn playwright install
cp .env.example .env
```

### Testes

A aplicação sobe sozinha em `http://localhost:3000` antes dos testes.

```bash
# Todos os testes, nos 3 navegadores
yarn test

# Só um navegador
yarn playwright test --project=chromium

# Abrir o relatório HTML
yarn report
```

### Variáveis de ambiente

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `BASE_URL` | URL da aplicação | `http://localhost:3000` |

## CI/CD

Os testes rodam no **GitHub Actions** a cada push e pull request na `main`, nos 3 navegadores. Pela aba **Actions** também dá para rodar manualmente e escolher um navegador. O relatório HTML fica disponível como artefato de cada execução.

## Boas práticas aplicadas

- **Camada de ações** (`support/actions/`): os testes chamam `fillAdForm()` e `submitAdForm()` em vez de repetir locators
- **Locators por papel e rótulo** (`getByRole`, `getByLabel`), como o usuário enxerga a página
- **Mock da API** com `page.route`, já que a aplicação não tem back-end
- **Massa de dados centralizada** em `fixtures/`, com variações por cenário (`{ ...myBike, price: 99 }`)
- **Execução em 3 navegadores** com projetos do Playwright
- URL da aplicação fora do código, em variável de ambiente

## Além do curso

_Em construção._

## Outras versões

_Em construção._

---

Feito por **Matheus Peyerl** · [LinkedIn](https://www.linkedin.com/in/matheus-peyerl) · [GitHub](https://github.com/XvKmaxXv)
