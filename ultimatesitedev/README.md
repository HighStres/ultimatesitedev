# Portfólio — Thales “Strong” Figueredo

Portfólio estático, responsivo e mobile-first para apresentação de serviços de programação e TI.

## Estrutura

- `index.html` — estrutura semântica, projetos, contato e acessibilidade.
- `styles.css` — tokens visuais, layout responsivo, carrosséis e lightbox.
- `script.js` — Lenis, GSAP/ScrollTrigger, menu mobile, carrosséis e zoom.
- `public/uploads/profile/` — foto profissional.
- `public/uploads/screenshots/` — capturas organizadas por projeto.

As imagens são carregadas preservando a proporção original. As capturas dos carrosséis de CompraSystem, SystemFila e CEC 2000 usam navegação por setas; VisitaSystem e Infraestrutura Local são apresentações estáticas. O lightbox abre qualquer captura em tela cheia e fecha com clique fora ou `Esc`.

## Executar no Pop!_OS / Linux

```bash
cd /caminho/para/o/projeto
python3 -m http.server 8000
```

Abra `http://localhost:8000` no navegador. Como GSAP, ScrollTrigger, Lenis e a fonte Inter são carregados por CDN, mantenha conexão com a internet durante os testes. Sem os CDNs, o conteúdo continua visível e o site mantém uma degradação funcional básica.

Alternativa com Node.js:

```bash
npx serve .
```
