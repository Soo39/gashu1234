# 가슈 GASHU 🛴

> 안전하게 타슈~ · 헬멧·음주 검증까지 챙기는 **대전 시민공용 안심 킥보드 공유 앱** 프로토타입

React + Vite 단일 파일(SPA) 프로토타입입니다. 로그인부터 지도·대여(QR·안전검증)·마일리지·지갑·마이페이지까지 실제로 동작하는 인터랙티브 데모예유.

---

## 🧩 기술 스택

- **React 18** + **Vite 5**
- 외부 UI 라이브러리 없이 커스텀 디자인 토큰/CSS 시스템으로 구현
- 상태는 React `useState` 기반 (별도 백엔드 없이 목데이터로 동작)

## 🚀 로컬에서 실행하기

> Node.js 18 이상 필요

```bash
# 1) 의존성 설치
npm install

# 2) 개발 서버 실행 (http://localhost:5173)
npm run dev

# 3) 프로덕션 빌드
npm run build

# 4) 빌드 결과 미리보기
npm run preview
```

## 📁 프로젝트 구조

```
gashu-app/
├─ .github/workflows/deploy.yml   # GitHub Pages 자동 배포 워크플로
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ App.jsx                     # 앱 전체 (화면·컴포넌트·스타일)
│  └─ main.jsx                    # 엔트리
├─ index.html
├─ vite.config.js                 # base: './' (GitHub Pages 대응)
├─ package.json
└─ README.md
```

## 🌐 GitHub Pages로 배포하기 (자동)

이 저장소에는 **GitHub Actions 자동 배포**가 포함되어 있어유. 아래 3단계면 끝납니다.

1. **새 저장소 생성 후 코드 푸시**
   ```bash
   git init
   git add .
   git commit -m "init: 가슈 GASHU"
   git branch -M main
   git remote add origin https://github.com/<사용자명>/<저장소명>.git
   git push -u origin main
   ```

2. **GitHub Pages 소스를 Actions로 설정**
   저장소 → **Settings → Pages → Build and deployment → Source** 에서
   **GitHub Actions** 를 선택합니다.

3. **끝!** `main` 브랜치에 푸시할 때마다 워크플로가 자동으로 빌드·배포해유.
   배포 주소: `https://<사용자명>.github.io/<저장소명>/`

> `vite.config.js` 의 `base: './'` 설정 덕분에 저장소 이름에 상관없이 에셋 경로가 깨지지 않아유.
> 커스텀 도메인이나 루트(`<user>.github.io`) 배포 시에는 `base` 를 `'/'` 로 바꾸면 됩니다.

## ▲ 다른 곳에 배포 (선택)

- **Vercel / Netlify**: 저장소를 임포트하면 프레임워크(Vite) 자동 감지 →
  빌드 명령 `npm run build`, 출력 디렉터리 `dist` 로 그대로 배포돼유.
  (이 경우 `vite.config.js` 의 `base` 를 `'/'` 로 두는 걸 권장)

## 📝 라이선스

MIT © 2026 GASHU — 자세한 내용은 [LICENSE](./LICENSE) 참고.

---

*본 앱은 디자인·기획 프로토타입으로, 결제·위치 등은 목(mock) 데이터로 동작해유.*
