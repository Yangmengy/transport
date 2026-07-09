<template>
  <div class="order-form">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑运单' : '新增运单' }}</span>
          <el-button @click="$router.back()">返回</el-button>
        </div>
      </template>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运单号" prop="orderNo">
              <el-input v-model="form.orderNo" placeholder="请输入运单号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货日期" prop="shipDate">
              <el-date-picker
                v-model="form.shipDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="司机姓名" prop="driverName">
              <el-input v-model="form.driverName" placeholder="请输入司机姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="货物名称" prop="goodsName">
              <el-input v-model="form.goodsName" placeholder="请输入货物名称" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发货地" prop="originCity">
              <el-input v-model="form.originCity" placeholder="请输入发货地" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货详细地址">
              <el-input v-model="form.originAddress" placeholder="详细地址（可选）" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="到达地" prop="destCity">
              <el-input v-model="form.destCity" placeholder="请输入到达地" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到达详细地址">
              <el-input v-model="form.destAddress" placeholder="详细地址（可选）" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="货物重量(吨)">
              <el-input-number v-model="form.goodsWeight" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运费(元)" prop="freight">
              <el-input-number v-model="form.freight" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="其他费用(元)">
              <el-input-number v-model="form.otherFee" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="备注信息（可选）" />
        </el-form-item>

        <el-form-item label="回单照片">
          <div 
            class="upload-area" 
            @drop.prevent="handleDrop"
            @dragover.prevent
            @paste="handlePaste"
            tabindex="0"
            ref="uploadAreaRef"
          >
            <el-upload
              :action="`${uploadUrl}/upload`"
              :headers="uploadHeaders"
              list-type="picture-card"
              :file-list="fileList"
              :on-success="handleUploadSuccess"
              :on-remove="handleRemove"
              :on-preview="handlePreview"
              accept="image/*"
              multiple
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
            <div class="upload-tip">
              💡 支持拖拽、粘贴（Ctrl+V）或点击上传图片
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图片预览对话框 -->
    <el-dialog v-model="previewVisible" title="图片预览" width="800px">
      <img :src="previewImage" style="width: 100%" alt="预览图片" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import request from '../utils/request'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const uploadAreaRef = ref()
const submitting = ref(false)
const previewVisible = ref(false)
const previewImage = ref('')
const fileList = ref([])

const isEdit = computed(() => !!route.params.id)

// 上传配置
const uploadUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
})

const form = reactive({
  orderNo: '',
  shipDate: '',
  driverName: '',
  originCity: '',
  originAddress: '',
  destCity: '',
  destAddress: '',
  goodsName: '',
  goodsWeight: null,
  freight: null,
  otherFee: 0,
  remark: ''
})

const rules = {
  orderNo: [{ required: true, message: '请输入运单号', trigger: 'blur' }],
  shipDate: [{ required: true, message: '请选择发货日期', trigger: 'change' }],
  driverName: [{ required: true, message: '请输入司机姓名', trigger: 'blur' }],
  originCity: [{ required: true, message: '请输入发货地', trigger: 'blur' }],
  destCity: [{ required: true, message: '请输入到达地', trigger: 'blur' }],
  goodsName: [{ required: true, message: '请输入货物名称', trigger: 'blur' }],
  freight: [{ required: true, message: '请输入运费', trigger: 'blur' }]
}

const loadData = async () => {
  if (!isEdit.value) return
  
  try {
    const res = await request.get(`/orders/${route.params.id}`)
    Object.assign(form, res.data)
    
    // 加载图片列表
    if (res.data.images) {
      try {
        const images = JSON.parse(res.data.images)
        fileList.value = images.map((url, index) => ({
          name: `图片${index + 1}`,
          url: `${uploadUrl}${url}`
        }))
      } catch (e) {
        console.error('解析图片列表失败:', e)
      }
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

// 上传成功回调
const handleUploadSuccess = (response, file) => {
  if (response.success && response.data) {
    fileList.value.push({
      name: file.name,
      url: `${uploadUrl}${response.data.url}`
    })
    ElMessage.success('上传成功')
  } else {
    ElMessage.error('上传失败')
  }
}

// 移除图片
const handleRemove = (file) => {
  const index = fileList.value.findIndex(item => item.url === file.url)
  if (index > -1) {
    fileList.value.splice(index, 1)
  }
}

// 预览图片
const handlePreview = (file) => {
  previewImage.value = file.url
  previewVisible.value = true
}

// 拖拽上传
const handleDrop = async (e) => {
  const files = Array.from(e.dataTransfer.files).filter(file => 
    file.type.startsWith('image/')
  )
  
  if (files.length === 0) {
    ElMessage.warning('请拖拽图片文件')
    return
  }
  
  for (const file of files) {
    await uploadFile(file)
  }
}

// 粘贴上传
const handlePaste = async (e) => {
  const items = e.clipboardData.items
  
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) {
        await uploadFile(file)
      }
    }
  }
}

// 通用上传方法
const uploadFile = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${uploadUrl}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    })
    
    const result = await response.json()
    
    if (result.success && result.data) {
      fileList.value.push({
        name: file.name,
        url: `${uploadUrl}${result.data.url}`
      })
      ElMessage.success(`${file.name} 上传成功`)
    } else {
      ElMessage.error(`${file.name} 上传失败`)
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error(`${file.name} 上传失败`)
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      // 处理图片列表
      const images = fileList.value.map(file => {
        // 移除 uploadUrl 前缀，只保存相对路径
        return file.url.replace(uploadUrl, '')
      })
      
      const submitData = {
        ...form,
        images: JSON.stringify(images)
      }
      
      if (isEdit.value) {
        await request.put(`/orders/${route.params.id}`, submitData)
        ElMessage.success('更新成功')
      } else {
        await request.post('/orders', submitData)
        ElMessage.success('创建成功')
      }
      router.push('/orders')
    } catch (error) {
      console.error('保存失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

onMounted(() => {
  loadData()
  
  // 自动聚焦上传区域以支持粘贴
  if (uploadAreaRef.value) {
    uploadAreaRef.value.focus()
  }
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.upload-area {
  width: 100%;
  padding: 20px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  background-color: #fafafa;
  transition: all 0.3s;
  outline: none;
}

.upload-area:hover,
.upload-area:focus {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.upload-tip {
  margin-top: 10px;
  font-size: 14px;
  color: #909399;
  text-align: center;
}

:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
