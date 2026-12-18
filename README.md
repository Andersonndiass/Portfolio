# Portfólio de Francisco Anderson

Site estático, sem etapa de build. Publicado em https://andersonndiass.github.io/Portfolio/

## Ver no computador
```
python -m http.server 8000
```
Abra http://localhost:8000. Abrir o `index.html` direto também funciona.

## Onde mexer
| O quê | Arquivo |
|---|---|
| Textos e projetos | `index.html` |
| Cores, fonte e espaçamento | variáveis no início de `assets/css/style.css` |
| Efeitos (rede, orb, pulsos, luz do cursor, nome "hacker", contadores) | `assets/css/efeitos.css` e `assets/js/efeitos.js` |
| Perguntas da abertura, exercício e terminal | `assets/js/main.js` |
| Foto | `assets/img/francisco.webp` (quadrada) |
| Currículo | `assets/curriculo-francisco-anderson.pdf` |
| Filme da fábrica | `assets/video/`, com a fonte HyperFrames em `fontes/filme/` |
| Fonte do currículo | `fontes/curriculo/cv.html` (abra no navegador e imprima em PDF) |

## Efeitos
- Tudo roda num só laço de animação e para quando sai da tela.
- O botão de pausa no cabeçalho congela a rede, o orb, os pulsos, o anel da foto e o filme. A escolha fica salva no navegador.
- Com "reduzir movimento" ligado no sistema, o site mostra direto o estado final, sem animação.
- Sem WebGL, o orb vira uma versão em CSS.
- No terminal: `sudo hack` liga o modo alerta, `reset` desfaz e `reboot` reinicia.

## Projetos do estágio
Aparecem em versão anônima, por causa da LGPD e do sigilo da empresa: sem nome de empresa, fornecedor ou clientes, e com dados fictícios nas demonstrações. Os valores da simulação de custo são os reais, com essa ressalva no próprio site.

## Créditos
- Fonte Host Grotesk, licença SIL Open Font (`assets/fonts/`).
- O orb adapta o efeito orb-sphere do taste-skill (licença MIT, © 2026 Leonxlnx), com crédito no início de `assets/js/efeitos.js`.
