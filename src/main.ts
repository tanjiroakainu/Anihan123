import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import './assets/css/main.css'

import App from './App.vue'
import { useAuthStore } from './stores/auth'

// Import views
import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import RegisterView from './views/RegisterView.vue'
import ProfileView from './views/ProfileView.vue'

// Admin views
import AdminDashboardView from './views/admin/DashboardView.vue'
import UserManagementView from './views/admin/UserManagementView.vue'
import WasteManagementView from './views/admin/WasteManagementView.vue'
import OrderManagementView from './views/admin/OrderManagementView.vue'
import ProductManagementView from './views/admin/ProductManagementView.vue'
import CategoryManagementView from './views/admin/CategoryManagementView.vue'
import DeliveryManagementView from './views/admin/DeliveryManagementView.vue'
import ReportsView from './views/admin/ReportsView.vue'
import AnalyticsView from './views/admin/AnalyticsView.vue'

// User views
import UserDashboardView from './views/user/DashboardView.vue'
import UserProductCatalogView from './views/user/ProductCatalogView.vue'
import UserOrderHistoryView from './views/user/OrderHistoryView.vue'

// Vendor views
import VendorDashboardView from './views/vendor/DashboardView.vue'
import InventoryView from './views/vendor/InventoryView.vue'
import VendorReportsView from './views/vendor/ReportsView.vue'
import WasteCategoryManagementView from './views/vendor/WasteCategoryManagementView.vue'
import SourceWasteSubmissionView from './views/vendor/SourceWasteSubmissionView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { requiresGuest: true }
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { requiresGuest: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => {
      const authStore = useAuthStore()
      if (authStore.isAdmin) return Promise.resolve(AdminDashboardView)
      if (authStore.isVendor) return Promise.resolve(VendorDashboardView)
      return Promise.resolve(UserDashboardView)
    },
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/dashboard',
    name: 'admin-dashboard',
    component: AdminDashboardView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/user/dashboard',
    name: 'user-dashboard',
    component: UserDashboardView,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { requiresAuth: true }
  },
  // Admin routes
  {
    path: '/admin/users',
    name: 'admin-users',
    component: UserManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/waste',
    name: 'admin-waste',
    component: WasteManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/orders',
    name: 'admin-orders',
    component: OrderManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/products',
    name: 'admin-products',
    component: ProductManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/categories',
    name: 'admin-categories',
    component: CategoryManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/delivery',
    name: 'admin-delivery',
    component: DeliveryManagementView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/reports',
    name: 'admin-reports',
    component: ReportsView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/admin/analytics',
    name: 'admin-analytics',
    component: AnalyticsView,
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  // User routes
  {
    path: '/user/products',
    name: 'user-products',
    component: UserProductCatalogView,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  {
    path: '/user/orders',
    name: 'user-orders',
    component: UserOrderHistoryView,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  // Vendor routes
  {
    path: '/vendor/source-submissions',
    name: 'vendor-source-submissions',
    component: SourceWasteSubmissionView,
    meta: { requiresAuth: true, roles: ['vendor'] }
  },
  {
    path: '/vendor/categories',
    name: 'vendor-categories',
    component: WasteCategoryManagementView,
    meta: { requiresAuth: true, roles: ['vendor'] }
  },
  {
    path: '/vendor/inventory',
    name: 'vendor-inventory',
    component: InventoryView,
    meta: { requiresAuth: true, roles: ['vendor'] }
  },
  {
    path: '/vendor/reports',
    name: 'vendor-reports',
    component: VendorReportsView,
    meta: { requiresAuth: true, roles: ['vendor'] }
  },
  // Catch-all routes for common paths
  {
    path: '/products',
    redirect: () => {
      const authStore = useAuthStore()
      if (authStore.isAdmin) return '/admin/products'
      if (authStore.isVendor) return '/vendor/inventory'
      return '/user/products'
    }
  },
  {
    path: '/orders',
    redirect: () => {
      const authStore = useAuthStore()
      if (authStore.isAdmin) return '/admin/orders'
      return '/user/orders'
    }
  },
  // Catch-all for unknown routes
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/dashboard')
  } else if (to.meta.roles && Array.isArray(to.meta.roles) && !to.meta.roles.includes(authStore.user?.role)) {
    next('/dashboard')
  } else {
    next()
  }
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Toast, {
  position: 'top-right',
  timeout: 3000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: 'button',
  icon: true,
  rtl: false
})

// Initialize stores
const authStore = useAuthStore()
authStore.initializeAuth()

// Initialize data persistence manager
import { dataPersistenceManager } from './utils/dataPersistence'
import { migrateBlobUrlsInStorage } from './utils/imageUtils'

// Migrate blob URLs in localStorage on app startup
migrateBlobUrlsInStorage()

// Initialize all stores and load data
dataPersistenceManager.initializeAllStores().catch(console.error)

app.mount('#app')
