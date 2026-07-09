import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue'),
      meta: { title: '登录' }
    },
    {
      path: '/',
      component: () => import('../views/Layout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/Dashboard.vue'),
          meta: { title: '数据看板' }
        },
        {
          path: 'orders',
          name: 'Orders',
          component: () => import('../views/OrderList.vue'),
          meta: { title: '运单列表' }
        },
        {
          path: 'orders/create',
          name: 'OrderCreate',
          component: () => import('../views/OrderForm.vue'),
          meta: { title: '新增运单' }
        },
        {
          path: 'orders/edit/:id',
          name: 'OrderEdit',
          component: () => import('../views/OrderForm.vue'),
          meta: { title: '编辑运单' }
        },
        {
          path: 'statistics',
          name: 'Statistics',
          component: () => import('../views/Statistics.vue'),
          meta: { title: '数据统计' }
        }
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.path !== '/login' && !userStore.token) {
    next('/login')
  } else if (to.path === '/login' && userStore.token) {
    next('/')
  } else {
    next()
  }
})

export default router
