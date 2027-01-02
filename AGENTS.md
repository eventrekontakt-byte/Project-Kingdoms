# Project Kingdoms — instrukcje dla kolejnych sesji produkcyjnych

1. Rozpocznij od [CHAT_HANDOVER](docs/memory/CHAT_HANDOVER.md) i [WORK_RULES](docs/memory/WORK_RULES.md); sprawdź aktualny HEAD, nie zakładaj stanu z poprzedniego czatu.
2. Przed planowaniem lub wdrażaniem przeczytaj właściwą sekcję [zatwierdzonego harmonogramu produkcyjnego D029](docs/PRODUCTION-ROADMAP-1.0.md) i aktualny [backlog](docs/memory/BACKLOG.md). Rozbudowuj istniejące mechaniki — nie duplikuj ich.
3. Stosuj obowiązujące GDD, GMS, MDS, MFS i Lore Bible. D029 zastępuje starszą kolejność wydawniczą, nie wymagania techniczne, kanon ani bramki odbioru.
4. Najpierw regresje krytyczne; każda partia testowalna, zachowuj zgodność zapisów, wersjonowanie, PC/Android i offline. Wykorzystuj wspólny Poligon DEV; nie przypisuj sobie niewykonanych testów. Wersje 0.9.X tylko QA, poprawki, korekty statystyk, balans i optymalizacja — żadnych nowych funkcji lub zawartości.
5. Stosuj [szybszy proces produkcji](docs/PRODUCTION-WORKFLOW-FAST.md): większy, spójny pakiet zamiast drobnych publikacji; niezależne zadania deleguj równolegle (zgodnie z zaakceptowanym modelem pracy) z rozdzieleniem plików i jednym koordynatorem. Testuj źródła celowo (`node scripts/qa.mjs`), a pełne wydanie z niezmiennymi aliasami przygotuj raz po integracji (`node scripts/prepare-release.mjs … --apply`). Zachowaj pełne bramki CI, wymagania Android/PWA i krytyczne regresje.
6. Aktualizuj pamięć produkcyjną raz na zintegrowany pakiet lub checkpoint WIP według WORK_RULES; sprawdzaj publikację. Nie zamieniaj planu w deklarację wdrożenia.
