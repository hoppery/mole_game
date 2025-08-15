# Web Game Spec — Whac-A-Mole (Vanilla JS)

## 1. 목표
브라우저에서 실행되는 가벼운 두더지 잡기 게임을 제작한다.
- **플랫폼**: 최신 Chrome/Edge/Firefox/Safari(모바일 포함)
- **의존성**: 프레임워크 미사용(HTML/CSS/JS만)
- **배포**: 정적 호스팅(예: GitHub Pages)

## 2. 핵심 기능
- 3x3 또는 4x4 그리드에서 두더지가 랜덤 등장
- 제한시간(기본 45초) 동안 클릭 시 점수 +1, 놓치면 페널티 없음
- 연속 성공 시 콤보 및 보너스(예: 5연속마다 +3)
- 난이도: Easy/Normal/Hard (스폰 주기·지속 시간 차등)
- 사운드 온/오프, 접근성(키보드 조작/스크린리더 라벨)

## 3. 화면/UX
- 상단 HUD: 점수, 시간, 난이도, 사운드 토글
- 메인 영역: 그리드(반응형), 탭/클릭으로 적중
- 하단: 시작/일시정지/다시 시작 버튼
- 결과 모달: 최종 점수, 최고 점수(로컬 스토리지), 재시작 버튼

## 4. 규칙/로직
- 게임 루프는 requestAnimationFrame 또는 setInterval(명확성 우선)
- 두더지 스폰 인터벌: 난이도별로 900ms/700ms/500ms
- 두더지 노출 시간(타임아웃): 난이도별 800/600/400ms
- 동시에 최대 N마리 등장(N=1~2, 난이도에 비례)
- 중복 클릭 방지(한 번 친 칸은 해당 노출 동안 1회만 카운트)
- 콤보: 연속 적중 시 combo++(미스/빈칸 클릭 시 0으로 리셋)

## 5. 데이터/저장
- localStorage에 최고 점수 저장 `{ bestScore: number, timestamp: number }`
- 설정(난이도, 사운드) 저장 `{ difficulty: 'easy'|'normal'|'hard', sound: boolean }`

## 6. 접근성(A11y)
- 키보드: 방향키로 셀 포커스, Space/Enter로 타격
- `aria-live="polite"`로 점수 변화 알리기
- 대비 기준 WCAG AA 준수(텍스트/배경)

## 7. 성능/품질
- Lighthouse 성능 90+ (이미지최소화/레이아웃 안정성)
- ESLint/Prettier 기본 규칙
- TTI 2s 이내(데스크톱 기준)
- 모바일 360×640에서 터치 정확도 보장

## 8. 파일 구조(희망안)
/ (project root)
index.html
src/
main.js
game.js # 상태·루프
grid.js # UI 그리드 구성
audio.js # 효과음
storage.js # localStorage 헬퍼
controls.js # 키보드/터치 입력
utils.js
styles/
main.css
theme.css
assets/
sfx/hit.mp3
sfx/miss.mp3
img/mole.png
img/hole.png
tests/
game.test.js
utils.test.js
README.md
LICENSE

## 9. 테스트(수용 기준)
- 점수 계산: 적중 시 +1, 5연속마다 +3 보너스 → 단위테스트
- 제한 시간 종료 후 입력 무시 → 단위테스트
- 난이도 변경 시 스폰/지속 시간이 즉시 반영
- 최고 점수 갱신 및 표시
- 접근성: 키보드로 두더지 타격 가능, 스크린리더 라벨 확인

## 10. 배포
- GitHub Actions로 `push` 시 빌드/린트/테스트
- `gh-pages` 브랜치로 정적 배포

## 11. 라이선스
- MIT (코드), 에셋은 주석에 출처/라이선스를 명시
