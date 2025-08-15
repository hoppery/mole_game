# DEPLOY REQUEST (Output: unified diff only)

GitHub Pages로 배포할 수 있도록
- README.md에 배포 지침 추가(gh-pages, settings → Pages)
- GitHub Actions 워크플로우 `.github/workflows/ci.yml` 생성:
  - lint(형식 점검), 테스트 실행, Pages 배포 준비
- index.html에 기본 SEO 메타/OG 태그

출력은 **unified diff**만.

---SPEC---
{{SPEC.md}}
---END---
