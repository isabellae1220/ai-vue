import axios from 'axios'
import { ElMention, ElMessage } from 'element-plus'
import router from '@/router'


const service=axios.create({
  baseURL:'/api',
  timeout:5000
})
//请求拦截器
service.interceptors.request.use(
  config=>{
    const token=localStorage.getItem('token')
    if(token){
      config.headers['token']=token
    }
    return config
  },
  error=>{
    return Promise.reject(error)
  }
)
//响应拦截器
service.interceptors.response.use(
  response => {
    const { data, config } = response
    if (data.code == 200) {
      return data.data
    }
    // 真正的登录过期才跳登录
    if (data.code == -1 && /登录|token|未授权|unauthorized/i.test(data.msg || '')) {
      if (!config.url?.includes('/login')) {
        ElMessage.error('登录过期，请重新登录')
        localStorage.removeItem('token')
        router.push('/auth/login')
      }
      return Promise.reject(data)
    }
    // 其他业务错误：弹真实错误信息，但不跳登录
    ElMessage.error(data.msg || '请求失败')
    return Promise.reject(data)
  },
  error => {
    return Promise.reject(error)
  }
)
export default service