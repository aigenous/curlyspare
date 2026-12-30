import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router'
import './styles/v2.css'
import './styles/v2-compat.css'
import './styles/tool-template.css'
import './styles/anatomy.css'
import './styles/banner.css'
import './styles/stage-a.css'
import './tools/converters/tool.css'
import './tools/qa/qa.css'
import './tools/dev/tool.css'

export const createApp = ViteSSG(App, { routes, scrollBehavior: () => ({ top: 0 }) }, () => {}, {
  hydration: true,
})
