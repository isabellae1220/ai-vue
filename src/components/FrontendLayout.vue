<template>
  <div class="frontend-layout">
    <!-- 导航栏 -->
    <div class="nav-container">
      <div class="brand-section">
        <!-- 改动:el-img → el-image -->
        <el-image :src="robotImage" class="brand-logo" style="width:50px; height:50px;" />
        <h1 class="brand-name">心理健康AI助手</h1>
      </div>
      <div class="nav-section">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/consultations" class="nav-link" v-if="isLoggedIn">AI咨询</router-link>
        <router-link to="/emotion-diary" class="nav-link" v-if="isLoggedIn">情绪日记</router-link>
        <router-link to="/front-knowledge" class="nav-link">知识库</router-link>
        <el-button class="logout-btn" v-if="isLoggedIn" @click="handleLogout">退出登录</el-button>
        <template v-else>
          <router-link to="/auth/login" class="nav-link">登录</router-link>
          <router-link to="/auth/register" class="nav-link">
            <el-button type="primary">注册</el-button>
          </router-link>
        </template>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="main-container">
      <router-view></router-view>
    </div>

    <!-- 底部 -->
    <div class="footer-container">
      <div class="footer-bottom">© 2026 心理健康AI助手. 版权所有.</div>
    </div>
  </div>
</template>

<!-- 改动:lang="ts" 删掉,name 删掉,误导入删掉 -->
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const robotImage = new URL('@/assets/images/机器人.png', import.meta.url).href

const isLoggedIn = ref(false)

onMounted(() => {
  isLoggedIn.value = !!localStorage.getItem('token')
})

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '退出登录', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    isLoggedIn.value = false
    router.push('/auth/login')
    ElMessage.success('已退出登录')
  }).catch(() => {})
}
</script>

<!-- 改动:
  1. lang="scss" 补上
  2. .navbar-container → .nav-container(和模板对齐)
  3. CSS 嵌套结构对齐
-->
<style lang="scss" scoped>
.frontend-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #fff;

  .nav-container {
    max-width: 100%;
    height: 64px;
    padding: 0 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e5e7eb;
    background-color: #fff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

    .brand-section {
      display: flex;
      align-items: center;

      .brand-name {
        margin-left: 10px;
        font-size: 20px;
        font-weight: 600;
        color: #333;
      }
    }

    .nav-section {
      display: flex;
      align-items: center;
      gap: 32px;

      .nav-link {
        color: #4b5563;
        font-size: 15px;
        font-weight: 500;
        text-decoration: none;

        &:hover {
          color: #4a90e2;
        }

        &.router-link-active {
          color: #4a90e2;
        }
      }
    }
  }

  .main-container {
    flex: 1;
  }

  .footer-container {
    background: #1f2937;
    color: white;
    padding: 20px 0;

    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 10px;
      text-align: center;
      font-size: 14px;
      color: #9ca3af;
    }
  }
}
</style>