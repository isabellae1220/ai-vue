<template>
  <div class="container">
    <div class="title">
      <div class="back-home">
        <el-icon><Back/></el-icon>
        <span>返回首页</span>
      </div>
      <div class="title-text"> 
        <h2>登陆您的账户</h2>
        <p>请输入您的账号和密码</p>
      </div>
    </div>
    <div class="form-container">
      <el-form 
       ref="ruleFormer"
       :model="formData"
       :rules="rules"
       label-position="top"
       >
       <el-form-item label="用户名和邮箱" prop="username">
        <el-input v-model="formData.username" size="large" placeholder="请输入账号"></el-input>
       </el-form-item>
       <el-form-item label="密码" prop="password">
        <el-input v-model="formData.password" size="large" type="password" show-password placeholder="请输入密码"></el-input>
       </el-form-item>
       <el-button class="btn" size="large" type="primary" @click="submitForm(ruleFormer)">登陆</el-button>
      </el-form>

      <div class="footer">
        <p> 还没有账户？<router-link to="/auth/register">去注册</router-link></p>
      </div>


    </div>
  </div>
</template>

<script lang="ts" setup name="">
import { ref,reactive } from 'vue'
import { login } from '@/api/admin'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'



const ruleFormer=ref(null)
const formData= reactive({
  username:'',
  password:''
})
const rules= reactive({
  username:[{    required:true,
    message:'请输入账号',
    trigger:'blur'
  }],
  password:[{
    required:true,
    message:'请输入密码',
    trigger:'blur'
  }]
})
const router = useRouter()
const submitForm = async () => {
  if (!ruleFormer.value) return
  
  try {
    await ruleFormer.value.validate()
    // 校验通过，调登录接口
    const data = await login(formData)
    if (!data.token) {
      return ElMessage.error('账号或密码错误')
    }
    localStorage.setItem('token', data.token)
    localStorage.setItem('userInfo', JSON.stringify(data.userInfo))
    ElMessage.success('登录成功')
    if(data.userInfo.userType===2){
      router.push('/back/dashboard')
    }
    else{
      router.push('/auth/register')
    }
  } catch (err) {
    console.log('校验失败或登录失败', err)
  }
}

</script>

<style lang="scss" scoped>
.container{
  width:384px;
  .title{
    .back-home{
      margin-bottom: 60px;
    }
    .title-text{
      text-align: center;
      h2{
        font-size:36px;
        margin-bottom:10px
      }
      p{
        font-size:20px;
        color:#6b7280;
      }
      
    }
   
  }
  .form-container{
    margin-top:30px;
    .btn{
      margin-top:40px;
      width:100%
    }
    .footer{
      text-align: center;
      padding:30px;
    }
  }
}
</style>