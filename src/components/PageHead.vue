<template>
  <div class="page-head">
    <p class="page-title">{{ props.title }}</p>
    <div class="action-btn">
      <slot name="buttons"></slot>
    </div>
  </div>
</template>

<script lang="ts" setup name="page-head">
 const props = defineProps({
  title: {
    type: String,
    default: '知识文章'
  }
})
</script>

<style lang="scss" scoped>
.page-head{
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;

.page-title{
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}
.action-btn{
  display: flex;
  align-items: center;
  justify-content: center;
}
}
</style>