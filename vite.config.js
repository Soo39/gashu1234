import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 로 두면 GitHub Pages 프로젝트 페이지(https://<user>.github.io/<repo>/)에서도
// 에셋 경로가 깨지지 않아유. 커스텀 도메인/루트 배포 시 './' 를 '/' 로 바꾸면 됩니다.
export default defineConfig({
  base: './',
  plugins: [react()],
})
