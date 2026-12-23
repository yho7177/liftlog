/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt', // 작성 중 자동 새로고침 방지, 갱신은 UpdatePrompt에서 사용자가 결정
      manifest: {
        id: '/',
        name: 'HealthLog 운동 기록',
        short_name: 'HealthLog',
        description: '세트 단위 운동 기록과 성장 지표 시각화',
        lang: 'ko',
        start_url: '/',
        display: 'standalone',
        background_color: '#f8fafc',
        theme_color: '#f8fafc',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: '운동 기록하기', short_name: '기록하기', url: '/workouts/new' },
          { name: '루틴', url: '/routines' },
        ],
      },
      workbox: {
        // 앱 셸만 캐시. 개인 기록이 기기에 남지 않도록 API 응답은 캐시하지 않는다
        globPatterns: ['**/*.{js,css,html,svg}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    // 개발 서버에서 /api를 백엔드로 프록시해 같은 오리진으로 동작 (Refresh 쿠키 포함)
    proxy: { '/api': 'http://localhost:8080' },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
