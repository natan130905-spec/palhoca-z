# Palhoça Z — instruções para o Claude Code

1. **Antes de alterar qualquer coisa, leia `docs/PROJECT_STATE.md`.** Ele é a memória do projeto (estado, decisões, testes, pendências).
2. Responda em **português simples e curto**. O usuário prefere respostas objetivas, sem perder qualidade de testes.
3. **Não avance para outra mecânica sem autorização explícita** do usuário. Implemente só a etapa pedida.
4. **Antes de modificar o jogo, crie um ponto de restauração:** `git tag <nome>` + cópia `tar czf /home/user/palhoca-z-backups/<nome>.tgz` (excluindo `tools/node_modules`, `tools/r19`, `tools/r21`, `tools/tiles`, `test/audit/out`).
5. Sem autorização, **não altere**: geografia de Palhoça (`game/data/map.json`, `ground.jpg`), ciclo de dia e noite, zumbis, destruição, física/carregamento por setores, LOD. Nada de texturas/modelos pesados nem dependências novas.
6. **Teste sempre** (navegador e tamanho de celular) com `test/audit` — veja "Testes" no PROJECT_STATE. Rode as regressões dos sistemas tocados. Nunca afirme que algo funciona sem teste.
7. **Ao concluir cada etapa:** atualize `docs/PROJECT_STATE.md` (o que mudou, testes e resultados, bugs, próximos passos, versão publicada, ponto de restauração), faça commit com tag e republique o jogo (ver "Publicação").
8. Não grave senhas, tokens ou chaves em nenhum arquivo.
9. Diferencie sempre: **implementado e testado** × **implementado sem teste** × **planejado**.
10. Este ambiente de nuvem é **temporário**: o git local some. A cópia durável é o artifact publicado (inclui `CLAUDE.md` e `docs/`) — e, se o usuário quiser, um repositório no GitHub dele.
11. Testes de navegador são lentos aqui (sem GPU, ~5 min por aparelho): rode **um por vez**, com log em arquivo; teste que não terminou ou estourou o tempo **não** conta como aprovado. Investigue a causa antes de aumentar tempo limite.
12. HUD: mexa em `ui.js` / `interact.js` / `icons.js` / CSS do `index.html`; rode f1 (Redmi e iPhone), f2, f3 e as regressões d1/d2/e1/e2/a6/c2.
