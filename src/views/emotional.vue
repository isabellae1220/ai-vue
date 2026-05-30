<template>
  <div>
    <PageHead title="情感日志" />
    <TableSearch :formItem="formItem" @search="handleSearch" />

    <!-- 列表数据 -->
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="id" label="用户ID" width="80" />
      <el-table-column label="昵称" width="80">
        <template #default="scope">
          <el-avatar>{{ scope.row.nickname?.charAt(0) }}</el-avatar>
        </template>
      </el-table-column>
      <el-table-column prop="diaryDate" label="记录日期" width="120" />
      <el-table-column label="情绪评分">
        <template #default="scope">
          <el-rate :model-value="scope.row.moodScore" :max="10" disabled />
        </template>
      </el-table-column>
      <el-table-column label="生活指标" width="100">
        <template #default="scope">
          <div>
            <p>睡眠:{{ scope.row.sleepQuality }}</p>
            <p>压力:{{ scope.row.stressLevel }}</p>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="emotionTriggers" label="情绪触发因素" width="120" />
      <el-table-column prop="diaryContent" label="日记内容" width="250" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <el-button @click="viewSessionDetail(scope.row)" text type="primary">详情</el-button>
          <el-button @click="handleDelete(scope.row)" text type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      style="margin-top: 25px;"
      :page-size="pagination.size"
      :current-page="pagination.currentPage"
      layout="prev,pager,next"
      :total="pagination.total"
      @current-change="handlePageChange"
    />

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="情感日志详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="detail-content" v-if="currentDetail">
        <div class="detail-section">
          <h4>用户信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户名">{{ currentDetail.username }}</el-descriptions-item>
            <el-descriptions-item label="昵称">{{ currentDetail.nickname }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ currentDetail.userId }}</el-descriptions-item>
            <el-descriptions-item label="记录日期">{{ currentDetail.diaryDate }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4>情绪状态</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="情绪评分">
              <el-rate :model-value="currentDetail.moodScore" :max="10" disabled />
            </el-descriptions-item>
            <el-descriptions-item label="主要情绪">
              <el-tag v-if="currentDetail.dominantEmotion" :type="getEmotionTagType(currentDetail.dominantEmotion)">
                {{ currentDetail.dominantEmotion }}
              </el-tag>
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="睡眠质量">{{ currentDetail.sleepQuality || '-' }}</el-descriptions-item>
            <el-descriptions-item label="压力水平">{{ currentDetail.stressLevel || '-' }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4>日记内容</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="情绪触发因素">{{ currentDetail.emotionTriggers || '无' }}</el-descriptions-item>
            <el-descriptions-item label="日记内容">{{ currentDetail.diaryContent || '-' }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4>AI情绪分析结果</h4>
          <div class="ai-analysis-result">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="主要情绪">
                <el-tag v-if="aiData.primaryEmotion" :type="getAiEmotionTagType(aiData.primaryEmotion)">
                  {{ aiData.primaryEmotion }}
                </el-tag>
                <span v-else>-</span>
              </el-descriptions-item>
              <el-descriptions-item label="情绪强度">
                <el-progress
                  v-if="aiData.emotionScore != null"
                  :percentage="aiData.emotionScore"
                  :color="getEmotionScoreColor(aiData.emotionScore)"
                  :stroke-width="8"
                />
                <span v-else>-</span>
              </el-descriptions-item>
              <el-descriptions-item label="风险等级">
                <el-tag :type="getRiskLevelTagType(aiData.riskLevel)">
                  {{ getRiskLevelText(aiData.riskLevel) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="情绪性质">
                <el-tag :type="aiData.isNegative ? 'danger' : 'success'">
                  {{ aiData.isNegative ? '负面情绪' : '正面情绪' }}
                </el-tag>
              </el-descriptions-item>
            </el-descriptions>

            <div class="ai-suggestion-section">
              <h5>专业建议</h5>
              <div class="suggestion-content">{{ aiData.suggestion || '无' }}</div>
            </div>
            <div class="ai-risk-section">
              <h5>风险描述</h5>
              <div class="risk-content">{{ aiData.riskDescription || '无' }}</div>
            </div>
            <div class="ai-improvements-section">
              <h5>改善建议</h5>
              <ul class="improvement-list">
                <li v-for="item in aiData.improvementSuggestions" :key="item">{{ item }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>时间信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="创建时间">{{ currentDetail.createdAt }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ currentDetail.updatedAt }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive } from 'vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
// 改动:函数名从 getEmotionPage/deleteEmotion → getEmotionalPage/deleteEmotional
import { getEmotionalPage, deleteEmotional } from '@/api/admin'
import { ElMessageBox, ElMessage } from 'element-plus'

// ===== 状态映射函数 =====
const getEmotionTagType = (emotion) => {
  const emotionTypes = {
    '快乐': 'success', '平静': 'info', '兴奋': 'warning',
    '愤怒': 'danger', '悲伤': 'info', '焦虑': 'warning'
  }
  return emotionTypes[emotion] || 'info'
}

const getAiEmotionTagType = (emotion) => {
  const emotionTagMap = {
    '快乐': 'success', '平静': 'success', '兴奋': 'warning', '满足': 'success',
    '愤怒': 'danger', '悲伤': 'info', '焦虑': 'warning', '恐惧': 'danger',
    '沮丧': 'info', '压力': 'warning'
  }
  return emotionTagMap[emotion] || 'info'
}

const getEmotionScoreColor = (score) => {
  if (score >= 80) return '#f56c6c'
  if (score >= 60) return '#e6a23c'
  if (score >= 40) return '#909399'
  return '#67c23a'
}

const getRiskLevelTagType = (riskLevel) => {
  const riskTagMap = { 0: 'success', 1: 'info', 2: 'warning', 3: 'danger' }
  return riskTagMap[riskLevel] || 'info'
}

const getRiskLevelText = (riskLevel) => {
  const riskTextMap = { 0: '正常', 1: '关注', 2: '预警', 3: '危机' }
  return riskTextMap[riskLevel] || '-'
}

// ===== 搜索配置 =====
const formItem = [
  { comp: 'input', prop: 'userId', label: '用户ID', placeholder: '请输入用户ID' },
  {
    comp: 'select',
    prop: 'moodScoreRange',  // 改动:moodScreRange → moodScoreRange(拼写)
    label: '情绪评分',
    placeholder: '请选择评分范围',
    options: [
      { label: '低分(1-3分)', value: '1-3' },
      { label: '中分(4-6分)', value: '4-6' },
      { label: '高分(7-10分)', value: '7-10' }
    ]
  }
]

const tableData = ref([])

const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0
})

const handlePageChange = (page) => {
  pagination.currentPage = page
  handleSearch()
}

// 改动:getEmotionPage → getEmotionalPage(关键修复)
const handleSearch = async (formData = {}) => {
  const params = { ...pagination, ...formData }
  const res = await getEmotionalPage(params)
  console.log('getEmotionalPage返回数据:', res)
  tableData.value = res.records
  pagination.total = res.total
}

// ===== 详情 =====
const detailDialogVisible = ref(false)
const currentDetail = ref(null)
const aiData = ref({})  // 改动:初始值改为 {},避免模板里 aiData.xxx 访问 null

const viewSessionDetail = (row) => {
  currentDetail.value = row
  // 改动:加 try-catch 防止 JSON 损坏导致页面崩
  if (row.aiEmotionAnalysis) {
    try {
      aiData.value = JSON.parse(row.aiEmotionAnalysis)
    } catch (e) {
      console.error('AI 情绪分析数据解析失败', e)
      aiData.value = {}
    }
  } else {
    aiData.value = {}
  }
  detailDialogVisible.value = true
}

// ===== 删除 =====
// 改动:deleteEmotion → deleteEmotional(关键修复)
const handleDelete = (row) => {
  ElMessageBox.confirm('确认删除该条记录吗?', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'  // 改动:'danger' 不是合法值,改成 warning
  }).then(async () => {
    await deleteEmotional(row.id)
    ElMessage.success('删除成功')
    handleSearch()
  }).catch(() => {
    // 用户取消时不做任何提示,避免打扰
  })
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.detail-content {
  .detail-section {
    margin-bottom: 24px;
    h4 {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 16px;
    }
  }
}

.ai-analysis-result {
  .ai-suggestion-section,
  .ai-risk-section,
  .ai-improvements-section {
    margin-top: 16px;
    padding: 12px;
    background-color: #f8f9fa;
    border-radius: 4px;

    h5 {
      margin: 0 0 8px 0;
      color: #606266;
      font-size: 14px;
      font-weight: 600;
    }
  }

  .suggestion-content,
  .risk-content {
    line-height: 1.6;
    color: #606266;
    background-color: white;
    padding: 8px;
    border-radius: 4px;
    border: 1px solid #ebeef5;
  }

  .improvement-list {
    margin: 0;
    padding-left: 20px;

    li {
      margin-bottom: 4px;
      color: #606266;
      line-height: 1.5;
    }
  }
}
</style>