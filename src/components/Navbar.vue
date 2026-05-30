<template>
  <div class="navbar">
    <div class="flex-box">
      <el-button @click="handleCollapse">
        <el-icon><Expand/></el-icon>
      </el-button>
      <p class="page-title">{{ route.meta.title }}</p>
    </div>
    <div class="flex-box"></div>
    <el-dropdown @command="handleCommand">
      <div class="flex-box">
        <el-avatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"/>
        <p class="user-name">{{ userName }}</p>
        <el-icon><ArrowDown/></el-icon>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
         <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script lang="ts" setup name="">
import { ref } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useRouter,useRoute } from 'vue-router'
import { ElMessageBox} from 'element-plus'
import{logout} from '@/api/admin'
const adminStore=useAdminStore()
 
const router=useRouter()
const route=useRoute()
const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
const userName = ref(userInfo?.nickname || userInfo?.username || '用户')

const handleCommand = (command: string) => {
  console.log(command)
  if(command==='logout'){
    ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出登录',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    ).then(() => {
     logout().then(()=>{
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
       router.push('/auth/login')
     })
    })
  }
}
const handleCollapse=()=>{
  adminStore.toggleCollapse()
}
</script>

<style lang="scss" scoped>
.navbar{
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  background-color: #f5f5f5;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  border-bottom: 1px solid #e5e7eb;

.flex-box{
  display: flex;
  align-items: center;
  justify-content: center;
}
.page-title{
  margin-left:20px;
  font-size: 26px;
  font-weight: bold;
  color: #1f2937;
}
}
</style>