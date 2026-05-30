<template>
  <div>
    <PageHead title="咨询记录" />

    <el-table :data="tableData" style="width:100%">
      <el-table-column label="会话ID" width="100">
        <template #default="scope">
          <el-avatar>{{ scope.row.userNickname }}</el-avatar>
        </template>
      </el-table-column>

      <el-table-column label="会话标题">
        <template #default="scope">
          <div class="session-title">{{ scope.row.sessionTitle }}</div>
          <div class="session-preview">{{ scope.row.lastMessageContent }}</div>
        </template>
      </el-table-column>

      <el-table-column prop="messageCount" label="消息数" width="100" />
      <el-table-column prop="lastMessageTime" label="时间" width="180" />

      <el-table-column label="操作" width="100">
        <template #default="scope">
          <el-button type="primary" text @click="viewSessionDetail(scope.row)">详情</el-button>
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

    <el-dialog v-model="showDetailDialog" title="会话详情" width="70%" :close-on-click-modal="false">
      <div class="session-detail">
        <div class="detail-header">
          <div class="detail-row">
            <div class="detail-label">用户</div>
            <div class="detail-value">{{ sessionDetail?.userNickname }}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">开始时间</div>
            <div class="detail-value">{{ sessionDetail?.startedAt }}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">消息数</div>
            <div class="detail-value">{{ sessionDetail?.messageCount }}</div>
          </div>
        </div>

        <div class="messages-container">
          <div class="messages-header">
            <h4>对话记录</h4>
          </div>

          <div class="messages-list" v-loading="loadingMessage">
            <!-- 修复:meaasge→message; :key 用当前项的 id; senderType 字段统一 -->
            <div
              v-for="message in sessionMessage"
              :key="message.id"
              class="message-item"
              :class="message.senderType === 1 ? 'user-message' : 'ai-message'"
            >
              <div class="message-header">
                <span class="sender">{{ message.senderType === 1 ? '用户' : 'AI助手' }}</span>
                <span class="time">{{ message.createdAt }}</span>
              </div>
              <div class="message-content">{{ message.content }}</div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="showDetailDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import PageHead from '@/components/PageHead.vue'
import { getConsultationPage, getSessionDetail } from '@/api/admin'
// 删除误导入的 import { el } from 'element-plus/es/locales.mjs'

// 表格数据 — 提到前面声明,避免 handleSearch 用到时还没初始化
const tableData = ref([])

const pagination = reactive({
  total: 0,
  pageSize: 10,
  currentPage: 1
})

// 弹窗相关
const showDetailDialog = ref(false)
const sessionDetail = ref(null)
const sessionMessage = ref([])
const loadingMessage = ref(false)

// 拉列表
const handleSearch = () => {
  getConsultationPage(pagination).then(res => {
    const { records, total } = res
    pagination.total = total
    tableData.value = records
  })
}

const handlechange = (page) => {
  pagination.currentPage = page
  handleSearch()
}

// 查看详情
const viewSessionDetail = (row) => {
  sessionDetail.value = row
  showDetailDialog.value = true
  loadingMessage.value = true

  getSessionDetail(row.id).then(res => {
    sessionMessage.value = res
  }).finally(() => {
    loadingMessage.value = false
  })
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped>
.session-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}
.session-preview {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.session-detail {
  max-height: 70vh;
  overflow-y: auto;
}
.detail-header {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}
.detail-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.detail-row:last-child {
  margin-bottom: 0;
}
.detail-label {
  font-weight: 500;
  color: #495057;
  min-width: 80px;
  margin-right: 8px;
}
.detail-value {
  color: #333;
}
.messages-container {
  margin-top: 20px;
}
.messages-header {
  margin-bottom: 16px;
}
.messages-header h4 {
  margin: 0;
  color: #333;
  font-size: 16px;
  font-weight: 500;
}
.messages-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #fff;
}
.message-item {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
}
.message-item:last-child {
  margin-bottom: 0;
}
.message-item.user-message {
  background: #e8f4fd;
}
.message-item.ai-message {
  background: #f0f9f0;
}
.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.sender {
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 4px;
}
.time {
  font-size: 12px;
  color: #999;
}
.message-content {
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
  margin-top: 8px;
  font-size: 14px;
}
</style>