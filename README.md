# Portfólio de Francisco Anderson

Site estático, sem etapa de build, em inglês e português. Publicado em https://andersonndiass.github.io/Portfolio/

As cenas são desenhadas em tempo real com letras, números e símbolos (WebGL): a rede neural da abertura, a arte de cada projeto, a faixa do Rio, as imagens dos cases e o nome no rodapé. Sem WebGL, todo o texto continua lá.

- `index.html`: abertura, experiência, projetos em destaque, como os agentes funcionam, habilidades, formação, sobre e contato.
- `projects.html`: os 9 projetos, com filtros, busca e um case por projeto.
- As duas línguas ficam no mesmo arquivo, em blocos `data-lang="en"` e `data-lang="pt"`. O seletor EN/PT troca sem recarregar, e um link com `#pt-...` (por exemplo `projects.html#pt-case-somniphobia`) já abre em português.
- Os endereços da versão anterior (`about.html`, `experience.html`, `projects/*.html` e tudo em `pt/`) só redirecionam para a seção equivalente.

## Ver no computador
```
python -m http.server 8000
```
Abra http://localhost:8000

## Onde mexer
Um texto alterado precisa ser trocado nos dois blocos de língua.

| O quê | Onde |
|---|---|
| Currículo em português | `assets/curriculo-francisco-anderson.pdf` (o PDF original) |
| Currículo em inglês | `assets/resume-francisco-anderson.pdf`, gerado de `fontes/curriculo/cv-en.html` (abra no navegador e imprima em PDF, A4) |
| Foto e imagens dos cases | `assets/img/` |
| Imagem de prévia dos links | `assets/img/share-en.jpg` e `assets/img/share.jpg` (1200 × 630) |
| Fontes | `assets/fonts/`: JetBrains Mono e Host Grotesk, licença SIL OFL |

`fontes/filme/` guarda a fonte do filme antigo da fábrica, que o site atual não usa.
