import { defineConfig, mergeConfig } from 'vitest/config'
import baseConfig from '../../vite.config'

// Configuracion aislada de auditoria: no modifica la configuracion del proyecto.
// Incluye todo el codigo fuente TypeScript/TSX para reportar cobertura real,
// incluyendo los modulos que ninguna prueba importa (quedan en 0 %).
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.test.ts',
          'src/test/**',
          'src/main.tsx',
          'src/vite-env.d.ts',
        ],
        reporter: ['text', 'json-summary', 'json', 'html'],
        reportsDirectory: 'auditoria-semana15/evidencias/cobertura',
        all: true,
      },
    },
  }),
)
