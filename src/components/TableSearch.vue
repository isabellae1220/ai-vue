<template>
  <el-form ref="ruleFormRef" :model="formData">
    <el-row :gutter="24">
      <el-col v-for="item in formItemAttrs" :key="item.prop" v-bind="item.col">
        <el-form-item :label="item.label" :prop="item.prop">
          <component 
            v-model="formData[item.prop]" 
            :is="isComp(item.comp)" 
            :placeholder="item.placeholder"
          >
            <template v-if="item.comp === 'select'">
              <el-option label="全部" value="" />
              <el-option
                v-for="option in item.options"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </template>
          </component>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-row>
  </el-form>
</template>

<script setup name="TableSearch">
import { reactive, computed, ref } from 'vue'

const props = defineProps({
  formItem: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['search'])

const ruleFormRef = ref(null)
const formData = reactive({})

const formItemAttrs = computed(() => {
  return props.formItem.map(item => ({
    ...item,
    col: { xs:24, sm:12, md:8, lg:6, xl:4 }
  }))
})

const isComp = (comp) => {
  return {
    input: 'el-input',
    select: 'el-select'
  }[comp]
}

const handleSearch = () => {
  emit('search', formData)
}

const handleReset = () => {
  if (!ruleFormRef.value) return
  ruleFormRef.value.resetFields()
  emit('search', formData)
}
</script>