import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/design-tokens.css';
import './assets/base.css';

import { SHOP_NAME } from './config';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useUserStore } from './stores/user';

const pinia = createPinia();
document.title = SHOP_NAME;

const app = createApp(App);

app.use(pinia);

const userStore = useUserStore(pinia);

// Wait for the logged-in user to load before mounting, so a refresh
// never bounces a logged-in user (router guards see a populated store).
userStore.loadUser().then(() => {
  app.use(router);
  app.mount('#app');
});
