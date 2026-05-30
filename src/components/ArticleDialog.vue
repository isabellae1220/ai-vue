<template>
  <el-dialog
    :title="isEdit ? '编辑文章' : '新增文章'"
    v-model="dialogVisible"
    width="50%"
    @close="handleClose"
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="文章标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable />
      </el-form-item>

      <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择分类">
          <el-option v-for="item in props.categories" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="文章摘要" prop="summary">
        <el-input type="textarea" v-model="formData.summary" placeholder="请输入摘要" maxlength="1000" show-word-limit :rows="4" />
      </el-form-item>

      <el-form-item label="标签" prop="tagArray">
        <el-select v-model="formData.tagArray" placeholder="请输入文章标签" multiple filterable allow-create style="width: 100%">
          <el-option v-for="item in commonTags" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="封面图片">
        <div class="cover-upload">
          <el-upload class="avatar-uploader" action="#" :before-upload="beforeUpload" :http-request="handleUploadRequest" accept="image/jpeg" :show-file-list="false">
            <div v-if="!imgUrl" class="cover-placeholder">
              <p>点击上传封面</p>
            </div>
            <img v-else :src="imgUrl" alt="封面图片" class="cover-image" />
          </el-upload>
          <div v-if="imgUrl" class="cover-remove">
            <el-button type="danger" size="small" @click="handleRemove">移除封面</el-button>
          </div>
        </div>
      </el-form-item>

      <el-form-item label="文章内容" prop="content">
        <RichTextEditor
          v-model="formData.content"
          placeholder="请输入文章内容,支持富文本格式"
          :max-char-count="5000"
          @change="handleContentchange"
          @created="handleEditorCreated"
          min-height="400px"
        />
      </el-form-item>
    </el-form>

    <div v-if="btnPreview">
      <h3>内容预览</h3>
      <div v-html="formData.content"></div>
    </div>

    <template #footer>
      <el-button @click="btnPreview = !btnPreview">{{ btnPreview ? '隐藏预览' : '预览效果' }}</el-button>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">
        {{ isEdit ? '更新文章' : '创建文章' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, createArticle, updateArticle } from '@/api/admin'
import { fileBaseUrl } from '@/config/index'
import RichTextEditor from './RichTextEditor.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  categories: { type: Array, default: () => [] },
  article: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 加可选链,防止 props.article 为 null 时崩
const isEdit = computed(() => !!props.article?.id)

const formData = reactive({
  title: '',
  content: '',
  coverImage: '',
  categoryId: '',
  summary: '',
  tags: '',
  tagArray: [],
  id: ''
})

const rules = reactive({
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { max: 200, message: '文章标题最多200个字符', trigger: 'blur' }
  ],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
    { max: 5000, message: '文章内容最多5000个字符', trigger: 'blur' }
  ]
})

const commonTags = [
  '情绪管理', '焦虑', '抑郁', '压力', '睡眠',
  '冥想', '正念', '放松', '心理健康', '自我成长',
  '人际关系', '工作压力', '学习方法', '生活技巧'
]

const imgUrl = ref('')
const businessId = ref(null)
const editorInstance = shallowRef(null)
const btnPreview = ref(false)
const loading = ref(false)
const formRef = ref(null)

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isImage) {
    ElMessage.error('请上传图片格式的文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB')
    return false
  }
  return isImage
}

const handleUploadRequest = async ({ file }) => {
  try {
    businessId.value = crypto.randomUUID()
    const fileRes = await uploadFile(file, { businessId: businessId.value })
    imgUrl.value = fileBaseUrl + fileRes.filePath
    formData.coverImage = imgUrl.value
    ElMessage.success('上传成功')
  } catch (err) {
    ElMessage.error('上传失败')
  }
}

const handleRemove = () => {
  imgUrl.value = ''
  formData.coverImage = ''
}

const handleContentchange = (data) => {
  formData.content = data.html
}

const handleEditorCreated = (editor) => {
  editorInstance.value = editor
  if (formData.content && editor) {
    editor.setHtml(formData.content)
  }
}

// 监听父组件传入的 article,同步到本地表单
watch(() => props.modelValue, (val) => {
  if (val) {
    // 弹窗打开了 → 根据是否有 article 决定填还是清
    if (props.article) {
      nextTick(() => {
        Object.assign(formData, props.article)
        formData.tagArray = props.article.tags ? props.article.tags.split(',') : []
        businessId.value = props.article.id
        if (props.article.coverImage) {
          imgUrl.value = props.article.coverImage.startsWith('http')
            ? props.article.coverImage
            : fileBaseUrl + props.article.coverImage
        }
        if (editorInstance.value && props.article.content) {
          editorInstance.value.setHtml(props.article.content)
        }
      })
    } else {
      // 新增模式 → 清空
      Object.assign(formData, {
        title: '', content: '', coverImage: '', categoryId: '',
        summary: '', tags: '', tagArray: [], id: ''
      })
      imgUrl.value = ''
      businessId.value = null
      if (editorInstance.value) {
        editorInstance.value.setHtml('')
      }
    }
  }
})

// 关闭弹窗:清空所有状态,避免下次打开有残留
const handleClose = () => {
  emit('update:modelValue', false)
}

// 提交:根据 isEdit 区分新增 / 编辑接口
const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      loading.value = true
      const submitData = {
        ...formData,
        tags: formData.tagArray.join(',')
      }
      delete submitData.tagArray

      if (isEdit.value) {
  await updateArticle(submitData.id, submitData)   // ← 传两个参数
  ElMessage.success('更新成功')
} else {
  submitData.id = businessId.value
  await createArticle(submitData)
  ElMessage.success('创建成功')
}
      emit('success')
    } catch (err) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      loading.value = false
    }
  })
}
</script>

<style lang="scss" scoped>
.cover-placeholder {
  width: 200px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8b949e;
  background-color: #f6f8fa;
}

.cover-image {
  width: 200px;
  height: 120px;
  display: block;
}
</style>