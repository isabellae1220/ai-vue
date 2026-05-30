<template>
  <el-aside :width="isCollapse ? '64px' : '264px'" class="sidebar">
    <el-menu
    :collapse="isCollapse"
    :collapse-transition="false"
    default-active="2"
    class="menu-style"
    >
    <div class="brand">
      <el-image style="width:36px;height:36px;margin-right:10px;" :src="iconUrl" alt="logo"></el-image>
      <div v-show="!isCollapse" class="info-card">
        <h1 class="brand-title">心理健康AI助手</h1>
        <p class="brand-subtitle">管理后台</p>
      </div>
    </div>
      <el-menu-item @click="selectMenu" v-for="item in router.options.routes[0].children" :key="item.path" :index="item.path">
        <el-icon><component :is="item.meta.icon"></component></el-icon>
        <span>{{item.meta.title}}</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script lang="ts" setup name="">
import {useRouter} from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import { computed } from 'vue'
const router = useRouter()
const iconUrl = new URL('@/assets/images/机器人.png', import.meta.url).href
const adminStore=useAdminStore()
const isCollapse=computed(()=>adminStore.isCollapse)
const handleOpen = (key:any) => { console.log(key); };
const handleClose = (key:any) => { console.log(key); };
const selectMenu = (key:any) => {
   const currentRoute = router.options.routes[0]
   router.push({path: `${currentRoute.path}/${key.index}`})
  };

</script>

<style lang="scss" scoped>
.sidebar {
  height: 100%;
  background-color: #fff;
  border-right: 1px solid #e5e7eb;

  .brand {
    display: flex;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #e5e7eb;

    .info-card {
      .brand-title {
        font-size: 16px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 2px;
      }
      .brand-subtitle {
        font-size: 12px;
        color: #6b7280;
      }
    }
  }

  :deep(.el-menu) {
    border-right: none;
  }

  :deep(.el-menu-item) {
    height: 44px;
    line-height: 44px;
    font-size: 14px;
  }
}
</style>