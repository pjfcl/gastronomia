# Caldo de Sabores — Gastronomia 
## (`gastronomia.paulolopes.org`)

> *«Enquanto a mão corta, a mente destila.»*

Arquivo estático de investigação gastronómica, auto-etnografia de cozinha profissional, estudo de matérias-primas e leitura de territórios, mantido em **Markdown** e servido no **GitHub Pages** sem *frameworks* pesados, publicidade ou rastreadores. Integra o ecossistema digital de **Paulo Furtado Lopes** (`paulolopes.org`).

---

## 1. Ecossistema e Arquitetura de Domínios

* **Portal (`paulolopes.org`)**: Ponto de entrada, manifesto e índice central do espólio.
* **Gastronomia (`gastronomia.paulolopes.org`)**: Este repositório (`pjfcl/gastronomia`), com interface em HTML, **W3.CSS** e motor estático em **JavaScript** (`app.js`).
* **Humanidades (`humanidades.paulolopes.org`)**: Arquivo de ensaios, teoria crítica, glossário e investigação (*Scriptorium Digital*).
* **Arquivo (`arquivo.paulolopes.org`)**: Repositório transversal de preservação.

---

## 2. Estrutura do Repositório

```text
/
├── .github/workflows/       # Pipeline de build (Chez Scheme) e deploy no GitHub Pages
├── img/                     # Imagens de capa e fotografia de apoio
├── md/
│   ├── oficio/              # Notas do artífice: códigos, crónicas, diários e técnicas
│   ├── receitas/            # Fichas técnicas em Markdown (metadados e ingredientes)
│   ├── produtos/            # Terroir, sazonalidade, conservas e aproveitamento integral
│   ├── locais/              # Territórios, rotas, casas, oficinas e paisagens
│   ├── fundamentos/         # Cânones (inclui princípios), métodos e Protocolo P.A.R.T.E.
│   └── sobre.md             # Página institucional avulsa (site e autor), ligada no rodapé
├── app.js                   # Roteador por hash, filtros, página #/sobre, pesquisa e renderização
├── CNAME                    # Domínio personalizado (gastronomia.paulolopes.org)
├── favicon.ico              # Ícone do site
├── generate_manifest.ss     # Gerador do índice JSON em Chez Scheme (R6RS)
├── index.html               # Estrutura principal (grelha de conteúdo, barra lateral e rodapé)
├── style.css                # Variáveis, grelha responsiva (desktop, horizontal e vertical) e estilos
└── README.md
