import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '../stores/user';
import HomePage from '../pages/HomePage.vue';
import RegisterPage from '../pages/RegisterPage.vue';
import LoginPage from '../pages/LoginPage.vue';
import LogoutPage from '../pages/LogoutPage.vue';
import ProductsPage from '../pages/ProductsPage.vue';
import ProductDetailsPage from '../pages/ProductDetailsPage.vue';
import CartPage from '../pages/CartPage.vue';
import OrdersPage from '../pages/OrdersPage.vue';
import ErrorPage from '../pages/ErrorPage.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: HomePage },
    { path: '/register', name: 'Register', component: RegisterPage },
    { path: '/login', name: 'Login', component: LoginPage },
    { path: '/logout', name: 'Logout', component: LogoutPage },
    { path: '/products', name: 'Products', component: ProductsPage },
    { path: '/products/:productId', name: 'ProductDetails', component: ProductDetailsPage },
    { path: '/cart', name: 'Cart', component: CartPage },
    { path: '/orders', name: 'Orders', component: OrdersPage },
    // Catch-all 404 — must stay last.
    { path: '/:pathMatch(.*)*', name: 'Error404', component: ErrorPage },
  ],
});

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  if (to.name === 'Orders') {
    if (!userStore.id) return next({ name: 'Login' });
    if (userStore.isAdmin) return next({ name: 'Products' });
  }
  if (to.name === 'Cart') {
    if (!userStore.id) return next({ name: 'Login' });
    if (userStore.isAdmin) return next({ name: 'Products' });
  }
  if ((to.name === 'Register' || to.name === 'Login') && userStore.id) {
    return next({ name: 'Products' });
  }
  next();
});

export default router;
