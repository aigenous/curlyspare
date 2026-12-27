import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/app.css'
import './styles/shell.css'
import './styles/linia.css'
import './styles/stage-a.css'
import './styles/stage-b.css'
import './styles/button.css'
import './styles/table.css'
import './styles/forms.css'
import './styles/banner.css'

export const createApp = ViteSSG(App, { routes, scrollBehavior: () => ({ top: 0 }) }, () => {}, {
  hydration: true,
})
