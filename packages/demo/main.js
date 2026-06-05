import { createApp } from 'vue'
import { createEliteUI } from 'vue-elite-ui'
import App from './App.vue'

import 'vue-elite-ui/style.css'

const app = createApp(App)

const eliteUI = createEliteUI({
  theme: 'light',
  button: {
    size: 'medium',
  },
})

app.use(eliteUI)
app.mount('#app')
