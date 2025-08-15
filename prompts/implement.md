# IMPLEMENT REQUEST (Output: unified diff only)

현재 코드 기반에서 **핵심 게임 로직(점수/타이머/스폰/노출시간/콤보)** 을
`src/game.js`, `src/utils.js`, `src/storage.js`에 구현하고,
UI 그리드 상호작용은 `src/grid.js`, 입력은 `src/controls.js`에 반영하세요.
- 테스트가능성을 위해 순수 로직은 DOM 의존 제거
- 난이도 변경 시 즉시 반영
- localStorage로 최고 점수 저장

출력은 **unified diff**만. 불필요한 설명 금지.

참고 SPEC:
---SPEC---
{{SPEC.md}}
---END---
