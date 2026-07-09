<template>
  <div class="order-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>运单列表</span>
          <el-button type="primary" @click="$router.push('/orders/create')">
            <el-icon><Plus /></el-icon>
            新增运单
          </el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="运单号/货物名称/城市" clearable />
        </el-form-item>
        <el-form-item label="司机">
          <el-input v-model="searchForm.driverName" placeholder="司机姓名" clearable />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="orderNo" label="运单号" width="140" />
        <el-table-column prop="shipDate" label="发货日期" width="110" />
        <el-table-column prop="driverName" label="司机" width="100" />
        <el-table-column label="路线" width="200">
          <template #default="{ row }">
            {{ row.originCity }} → {{ row.destCity }}
          </template>
        </el-table-column>
        <el-table-column prop="goodsName" label="货物" width="120" />
        <el-table-column prop="goodsWeight" label="重量(吨)" width="90" />
        <el-table-column label="运费" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ row.freight }}</span>
          </template>
        </el-table-column>
        <el-table-column label="总金额" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="回单照片" width="120">
          <template #default="{ row }">
            <div v-if="getImageCount(row) > 0" class="image-preview">
              <el-image
                :src="getFirstImage(row)"
                :preview-src-list="getImageList(row)"
                fit="cover"
                style="width: 60px; height: 60px; border-radius: 4px; cursor: pointer;"
              >
                <template #error>
                  <div class="image-slot">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <span v-if="getImageCount(row) > 1" class="image-count">
                +{{ getImageCount(row) - 1 }}
              </span>
            </div>
            <span v-else style="color: #909399;">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
            <el-button 
              v-if="getImageCount(row) > 0" 
              type="success" 
              size="small" 
              @click="handleViewImages(row)"
            >
              查看图片
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        style="margin-top: 20px; justify-content: flex-end;"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import request from '../utils/request'

const router = useRouter()
const loading = ref(false)
const tableData = ref([])

const uploadUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

const searchForm = reactive({
  keyword: '',
  driverName: '',
  dateRange: []
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 获取图片数量
const getImageCount = (row) => {
  if (!row.images) return 0
  try {
    const images = JSON.parse(row.images)
    return Array.isArray(images) ? images.length : 0
  } catch (e) {
    return 0
  }
}

// 获取第一张图片
const getFirstImage = (row) => {
  if (!row.images) return ''
  try {
    const images = JSON.parse(row.images)
    return images.length > 0 ? `${uploadUrl}${images[0]}` : ''
  } catch (e) {
    return ''
  }
}

// 获取所有图片列表
const getImageList = (row) => {
  if (!row.images) return []
  try {
    const images = JSON.parse(row.images)
    return images.map(img => `${uploadUrl}${img}`)
  } catch (e) {
    return []
  }
}

// 查看图片
const handleViewImages = (row) => {
  const images = getImageList(row)
  if (images.length > 0) {
    // 触发第一张图片的预览
    const firstImg = document.querySelector(`[src="${images[0]}"]`)
    if (firstImg) {
      firstImg.click()
    }
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      driverName: searchForm.driverName
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const res = await request.get('/orders', { params })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.driverName = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleEdit = (row) => {
  router.push(`/orders/edit/${row.id}`)
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除这条运单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await request.delete(`/orders/${row.id}`)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.image-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
}

.image-count {
  position: absolute;
  top: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 12px;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  font-size: 24px;
}
</style>
