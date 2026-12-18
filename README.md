# Portfólio de Francisco Anderson

Site estático, sem etapa de build, em inglês e português. Publicado em https://andersonndiass.github.io/Portfolio/

- Inglês (padrão): `index.html` e `projects.html`, na raiz.
- Português: `pt/index.html` e `pt/projetos.html`.
- O seletor EN/PT no topo leva para a mesma seção na outra língua.

## Ver no computador
```
python -m http.server 8000
```
Abra http://localhost:8000 (inglês) ou http://localhost:8000/pt/ (português).

## Onde mexer
Um texto alterado precisa ser trocado nas duas línguas.

| O quê | Inglês | Português |
|---|---|---|
| Abertura, experiência, sobre e contato | `index.html` | `pt/index.html` |
| Aba Projetos | `projects.html` | `pt/projetos.html` |
| Perguntas da abertura, exercício, filme e terminal | `assets/js/main.js` (bloco `EN`) | `assets/js/main.js` (bloco em português) |
| Status dos agentes e botão de pausa | `assets/js/efeitos.js` | `assets/js/efeitos.js` |
| Currículo em PDF | `assets/resume-francisco-anderson.pdf` | `assets/curriculo-francisco-anderson.pdf` |
| Fonte do currículo (abra no navegador e imprima em PDF) | `fontes/curriculo/cv-en.html` | `fontes/curriculo/cv.html` |
| Filme da fábrica | `assets/video/factory*.mp4`, fonte em `fontes/filme/*-en/` | `assets/video/fabrica*.mp4`, fonte em `fontes/filme/horizontal` e `vertical` |

| O quê | Arquivo |
|---|---|
| Cores, fonte e espaçamento | variáveis no início de `assets/css/style.css` |
| Efeitos (rede, orb, pulsos, luz do cursor, nome "hacker", contadores) | `assets/css/efeitos.css` e `assets/js/efeitos.js` |
| Foto | `assets/img/francisco.webp` (quadrada) |
| Imagem de prévia dos links | `assets/img/share-en.jpg` e `assets/img/share.jpg` |

## Efeitos
- Tudo roda num só laço de animação e para quando sai da tela.
- O filme da fábrica tem botão próprio de reproduzir e pausar.
- Com "reduzir movimento" ligado no sistema, o site mostra direto o estado final, sem animação.
- Sem WebGL, o orb vira uma versão em CSS.
- No terminal: `sudo hack` liga o modo alerta, `reset` desfaz e `reboot` reinicia.

## Projetos do estágio
Na aba Projetos aparecem em versão anônima, por causa da LGPD e do sigilo da empresa: sem fornecedor nem clientes, e com dados fictícios nas demonstrações. Os valores reais da simulação de custo ficam na seção Experiência da página inicial.

Links antigos como `#projetos` ou `#fabrica` na página inicial abrem a aba Projetos.

## Créditos
- Fonte Host Grotesk, licença SIL Open Font (`assets/fonts/`).
- O orb adapta o efeito orb-sphere do taste-skill (licença MIT, © 2026 Leonxlnx), com crédito no início de `assets/js/efeitos.js`.

## Páginas (dezembro de 2026) / Pages

| Página | EN | PT |
|---|---|---|
| Início | `index.html` | `pt/index.html` |
| Projetos (grade com filtro e busca) | `projects.html` | `pt/projetos.html` |
| Um case por projeto | `projects/<slug>.html` | `pt/projetos/<slug>.html` |
| Experiência (capítulos) | `experience.html` | `pt/experiencia.html` |
| Sobre (inventário de skills) | `about.html` | `pt/sobre.html` |

Estilos das páginas novas em `assets/css/paginas.css`; filtro, capítulos, inventário e ilustrações dos capítulos em `assets/js/paginas.js`. As miniaturas ficam em `assets/img/thumbs/`.
