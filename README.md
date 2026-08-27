# BLADE 47 — Barbearia de Precisão

Landing page premium de alta conversão para a barbearia fictícia **BLADE 47**.

Identidade masculina, sofisticada e contemporânea — sem caricatura vintage.
Foco principal: **agendar horários**.

## Stack

- HTML5 semântico
- CSS3 (variáveis, grid, animações de scroll via IntersectionObserver)
- Vanilla JavaScript (zero dependências)
- Fontes: Cormorant Garamond (display) + Manrope (sans)

## Seções

1. Navbar fixa com menu mobile (drawer) e CTA de agendamento sempre visível
2. Hero cinematográfico
3. Marquee de marca
4. Serviços
5. Preços (com duração — sem surpresas)
6. Barbeiros (perfis individuais)
7. Experiência da barbearia
8. Galeria
9. Avaliações (social proof)
10. Localização + Horários
11. CTA final
12. Modal de agendamento (booking on-site, sem redirect)

## Conceito & conversão

Baseado nas melhores práticas de barbearias premium de alta conversão:

- **Agendamento on-site em modal** — o visitante nunca sai do site (fator nº 1 de conversão)
- **Preços + duração expostos** antes de agendar
- **Perfis de barbeiros** com personalidade (as pessoas agendam com pessoas, não com horários)
- **Social proof** embutida (classificação 4.9, avaliações nominais)
- **Identidade sophiste** — preto profundo, tons neutros e destaque bronze/âmbar
- Microinterações e animações de scroll elegantes via IntersectionObserver

## Rodando localmente

```bash
# em qualquer servidor estático
python3 -m http.server 8123
# ou
npx serve .
```

Abra `http://localhost:8123`.

## Testes

A lógica de interação (drawer, modal, validação do formulário) é coberta por um
harness de teste com jsdom em `test/test.js`.

```bash
cd test && npm install && node test.js
```

## Licença

Projeto fictício para demonstração. Imagens via Unsplash.
