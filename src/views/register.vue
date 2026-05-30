<template>
  <div class="container">
    <div class="title">
      <div class="title-text">
        <h2>创建您的账户</h2>
        <p>请填写注册信息</p>
      </div>
    </div>
    <div class="form-container">
      <el-form
        label-position="top"
        :model="formData"
        :rules="rules"
        ref="submitFormRef"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="formData.username"
            placeholder="请输入用户名"
            size="large"
          />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入邮箱"
            size="large"
          />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input
            v-model="formData.nickname"
            placeholder="请输入昵称(可选)"
            size="large"
          />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入手机号(可选)"
            size="large"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="formData.password"
            placeholder="请输入密码"
            size="large"
            type="password"
            show-password
          />
        </el-form-item>
        <!-- 改动:加了确认密码和两次密码一致的自定义校验 -->
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="formData.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            size="large"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <!-- 改动:不传参,直接在函数内部用 submitFormRef.value -->
          <el-button
            class="btn"
            type="primary"
            size="large"
            @click="submitForm"
          >注册</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { register } from '@/api/frontend'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

const formData = reactive({
  username: '',
  email: '',
  nickname: '',
  phone: '',
  password: '',
  confirmPassword: '',
  gender: 0,      // 0: 男, 1: 女
  userType: 1     // 1: 普通用户, 2: 管理员
})

// 改动:自定义校验函数 — 确认密码必须和密码一致
const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== formData.password) {
    callback(new Error('两次密码输入不一致'))
  } else {
    callback()
  }
}

const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }  // 改动:加邮箱格式校验
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }  // 改动:加最小长度
  ],
  confirmPassword: [
    { validator: validateConfirmPassword, trigger: 'blur' }  // 改动:自定义校验
  ]
})

const submitFormRef = ref(null)

// 改动:不传参,直接用 submitFormRef.value,避免传 ref 对象 vs .value 的混淆
const submitForm = async () => {
  if (!submitFormRef.value) return

  submitFormRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      await register(formData)
      // 能走到这里 = 拦截器没有 reject = 接口成功
      ElMessage.success('注册成功')
      router.push('/auth/login')
    } catch (error) {
      // 拦截器 reject 了 = 接口失败
      ElMessage.error(error?.msg || '注册失败,请稍后重试')
    }
  })
}
</script>

<style lang="scss" scoped>
.container {
  width: 384px;

  .title {
    .title-text {
      text-align: center;

      h2 {
        font-size: 36px;
        margin-bottom: 10px;
      }

      p {
        font-size: 18px;
        color: #6b7280;
      }
    }
  }

  .form-container {
    margin-top: 30px;

    .btn {
      margin-top: 40px;
      width: 100%;
    }

    .footer {
      padding: 30px;
      text-align: center;
    }
  }
}
</style>