<template>
  <div>
    <PageHead title="知识文章">
      <template #buttons>
        <el-button @click="handleEdit()" type="primary">新增</el-button>
      </template>
    </PageHead>

    <TableSearch :formItem="formItem" @search="handleSearch" />

    <el-table :data="tableData" style="width:100%; margin-top: 25px;">
      <el-table-column label="文章标题" width="450" fixed="left">
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <el-icon><Document /></el-icon>
            <span style="margin-left: 8px;">{{ scope.row.title }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="分类" width="200">
        <template #default="scope">
          <span>{{ categoryMap[scope.row.categoryId] }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="authorName" label="作者" width="150" />
      <el-table-column prop="readCount" label="阅读量" width="150" />
      <el-table-column prop="updatedAt" label="发布时间" width="150" />

      <el-table-column label="操作" fixed="right" width="240">
        <template #default="scope">
          <el-button @click="handleEdit(scope.row)" text type="primary">编辑</el-button>
          <el-button
            v-if="scope.row.status === 0 || scope.row.status === 2"
            @click="handlePublish(scope.row)"
            text
            type="success"
          >发布</el-button>
          <el-button
            v-if="scope.row.status === 1"
            @click="handleUnpublish(scope.row)"
            text
            type="warning"
          >下线</el-button>
          <el-button @click="handleDelete(scope.row)" text type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      style="margin-top:25px"
      :page-size="pagination.pageSize"
      :total="pagination.total"
      layout="prev, pager, next"
      @change="handlechange"
    />

    <ArticleDialog
      v-model="dialogVisible"
      :categories="categories"
      :article="currentArticle"
      @success="handleSuccess"
    />
  </div>
</template>

<script setup name="knowledge">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import ArticleDialog from '@/components/ArticleDialog.vue'
import {
  categoryTree,
  articlePage,
  getArticleDetail,
  changeArticleStatus,
  deleteArticle
} from '@/api/admin'

// 搜索表单配置
const formItem = reactive([
  { comp: 'input', prop: 'title', label: '文章标题', placeholder: '请输入文章标题' },
  { comp: 'select', prop: 'categoryId', label: '分类', placeholder: '请选择分类', options: [] },
  {
    comp: 'select',
    prop: 'status',
    label: '状态',
    placeholder: '请选择状态',
    options: [
      { label: '草稿', value: '0' },
      { label: '已发布', value: '1' },
      { label: '已下线', value: '2' }
    ]
  }
])

// 分页配置
const pagination = reactive({
  total: 0,
  pageSize: 10,
  currentPage: 1
})

const tableData = ref([])
const categories = ref([])
const categoryMap = reactive({})
const dialogVisible = ref(false)
const currentArticle = ref(null)

// 加载分类
const loadCategories = async () => {
  const data = await categoryTree()
  const options = data.map(item => {
    categoryMap[item.id] = item.categoryName
    return { label: item.categoryName, value: item.id }
  })
  formItem[1].options = options
  categories.value = options
}

// 加载文章列表
const handleSearch = async (formData = {}) => {
  const params = { ...pagination, ...formData }
  const data = await articlePage(params)
  tableData.value = data.records
  pagination.total = data.total
}

const handlechange = (page) => {
  pagination.currentPage = page
  handleSearch()
}

// 弹窗成功回调:关闭 + 刷新列表
const handleSuccess = () => {
  dialogVisible.value = false
  handleSearch()
}

// 编辑/新增:无 row 为新增,有 row 为编辑
const handleEdit = (row) => {
  if (!row || !row.id) {
    currentArticle.value = null
    dialogVisible.value = true
  } else {
    getArticleDetail(row.id).then(res => {
      console.log(res, '编辑详情')
      currentArticle.value = res
      dialogVisible.value = true
    })
  }
}

// 发布
const handlePublish = (row) => {
  ElMessageBox.confirm(
    `确定要发布文章《${row.title}》吗?`,
    '发布确认',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    changeArticleStatus(row.id,  1 ).then(() => {
      ElMessage.success('文章已发布')
      handleSearch()
    })
  }).catch(() => {})  // 用户取消时不报错
}

// 下线
const handleUnpublish = (row) => {
  ElMessageBox.confirm(
    `确定要下线文章《${row.title}》吗?`,
    '下线确认',
    { confirmButtonText: '确定下线', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    changeArticleStatus(row.id,  2 ).then(() => {
      ElMessage.success('文章已下线')
      handleSearch()
    })
  }).catch(() => {})
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除文章《${row.title}》吗?`,
    '删除确认',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    deleteArticle(row.id).then(() => {
      ElMessage.success('删除成功')
      handleSearch()
    })
  }).catch(() => {})
}

// 初始化
onMounted(async () => {
  await loadCategories()
  await handleSearch()
})
</script>