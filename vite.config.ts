import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'Bequeath',
      shortName: 'Bequeath',
      description: 'Every card you finish passes all it holds to an heir.',
      bar: '#7a5714',
      paper: '#faf9f5',
    }),
  ],
})
