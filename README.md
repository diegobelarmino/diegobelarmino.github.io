# diegobelarmino.github.io

Site pessoal e portfólio de **Diego Belarmino** — Senior Full Stack Engineer & Systems Analyst.

Estático, sem framework, sem build. Um `index.html`, um CSS e um JS.

**No ar em:** https://diegobelarmino.github.io

---

## Estrutura

```
.
├── index.html               # página única, conteúdo em HTML (bom para SEO)
├── assets/
│   ├── css/style.css        # tema, layout, animações
│   ├── js/main.js           # reveal, contadores, tilt, formulário
│   ├── img/favicon.svg
│   └── data/profile.json    # fonte dos dados (usada pelos geradores de SVG)
├── tools/
│   └── build-assets.mjs     # gera os SVGs do README a partir do profile.json
└── README.md
```

## Rodar localmente

Qualquer servidor estático serve. Com Python:

```bash
python -m http.server 8000
```

Depois abra http://localhost:8000.

## Editar conteúdo

1. **Site:** o texto está direto no `index.html` (blocos `HERO`, `SOBRE`, `STACK`, `PROJETOS`, `CERTIFICAÇÕES`, `CONTATO`).
2. **Dados compartilhados:** `assets/data/profile.json` — usado para gerar os SVGs do README.
3. **Contato do formulário:** em `assets/js/main.js`, preencha `CONTACT_EMAIL` **ou** `CONTACT_WHATSAPP`. Enquanto estiverem vazios, o formulário copia a mensagem para a área de transferência.

## Deploy

GitHub Pages, branch `main`, pasta raiz. Cada `push` publica em segundos.

```bash
git add .
git commit -m "site: nova versão"
git push
```

## Acessibilidade

- `prefers-reduced-motion` desliga digitação, contadores e tilt
- Skip link, foco visível, `aria-live` no status do formulário
- Contraste mínimo AA no texto principal

## Licença

MIT — veja [LICENSE](LICENSE).
