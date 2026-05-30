import { createRouter, createWebHistory } from "vue-router";
import BackendLayout from "../components/BackendLayout.vue";
import AuthLayout from "../components/AuthLayout.vue";
import FrontendLayout from "../components/FrontendLayout.vue";

// 后台路由
const backendRoute = [
  {
    path: '/back',
    component: BackendLayout,
    redirect: '/back/dashboard',
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard.vue'),
        meta: { title: '数据分析', icon: 'PieChart' }
      },
      {
        path: 'knowledge',   // ← 修正拼写(原 knowledage)
        component: () => import('@/views/knowledge.vue'),
        meta: { title: '知识文章', icon: 'ChatLineSquare' }
      },
      {
        path: 'consultation',
        component: () => import('@/views/consultation.vue'),
        meta: { title: '咨询记录', icon: 'Message' }
      },
      {
        path: 'emotional',
        component: () => import('@/views/emotional.vue'),
        meta: { title: '情绪日志', icon: 'User' }
      }
    ]
  }
];

// 登录注册路由(从 backendRoute 里独立出来,归属清晰)
const authRoute = [
  {
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        component: () => import('@/views/login.vue'),
        meta: { title: '登录', icon: 'Login' }
      },
      {
        path: 'register',
        component: () => import('@/views/register.vue'),
        meta: { title: '注册', icon: 'User' }
      }
    ]
  }
];

// 前台路由
const frontendRoute = [
  {
    path: '/',
    component: FrontendLayout,
    children: [
      { path: '', component: () => import('@/views/home.vue') },
      { path: 'consultations', component: () => import('@/views/consultations.vue') },
      { path: 'emotion-diary', component: () => import('@/views/emotionDiary.vue') },
      { path: 'front-knowledge', component: () => import('@/views/frontendKnowledge.vue') },
      {
        path: 'knowledge/article/:id',
        component: () => import('@/views/articleDetail.vue'),
        props: true
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: [...backendRoute, ...authRoute, ...frontendRoute],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  // ① 未登录
  if (!token) {
    if (to.path.startsWith('/back')) {
      next('/auth/login');   // 想进后台 → 踢去登录
    } else {
      next();                // 前台/登录页放行
    }
    return;
  }

  // ② 已登录:解析用户信息(防御 null,避免白屏)
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const userType = userInfo.userType;

  if (userType === 2) {
    // 管理员:锁在后台
    if (to.path.startsWith('/back')) {
      next();
    } else {
      next('/back/dashboard');
    }
  } else if (userType === 1) {
    // 普通用户:不能进后台和登录页
    if (to.path.startsWith('/back') || to.path.startsWith('/auth')) {
      next('/');
    } else {
      next();
    }
  } else {
    // ③ 兜底:userType 是脏数据 → 清掉登录态,踢去登录(避免路由挂起)
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    next('/auth/login');
  }
});

export default router;