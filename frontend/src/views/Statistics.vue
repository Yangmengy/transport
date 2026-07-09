<template>
  <div class="statistics">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>数据统计</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="按日期统计" name="date">
          <el-form :inline="true">
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                @change="loadDateStats"
              />
            </el-form-item>
          </el-form>
          
          <el-table :data="dateStats" border stripe v-loading="loading">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="count" label="运单数" width="100" />
            <el-table-column label="总重量(吨)" width="120">
              <template #default="{ row }">
                {{ row.totalWeight ? row.totalWeight.toFixed(2) : '0.00' }}
              </template>
            </el-table-column>
            <el-table-column label="总金额(元)">
              <template #default="{ row }">
                <span style="color: #f56c6c; font-weight: bold;">
                  ¥{{ row.totalAmount ? row.totalAmount.toFixed(2) : '0.00' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="按司机统计" name="driver">
          <el-table :data="driverStats" border stripe v-loading="loading">
            <el-table-column prop="driverName" label="司机" width="120" />
            <el-table-column prop="count" label="运单数" width="100" />
            <el-table-column label="总重量(吨)" width="120">
              <template #default="{ row }">
                {{ row.totalWeight ? row.totalWeight.toFixed(2) : '0.00' }}
              </template>
            </el-table-column>
            <el-table-column label="总金额(元)">
              <template #default="{ row }">
                <span style="color: #f56c6c; font-weight: bold;">
                  ¥{{ row.totalAmount ? row.totalAmount.toFixed(2) : '0.00' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="按路线统计" name="route">
          <el-table :data="routeStats" border stripe v-loading="loading">
            <el-table-column prop="route" label="路线" width="200" />
            <el-table-column prop="count" label="运单数" width="100" />
            <el-table-column label="总金额(元)">
              <template #default="{ row }">
                <span style="color: #f56c6c; font-weight: bold;">
                  ¥{{ row.totalAmount ? row.totalAmount.toFixed(2) : '0.00' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '../utils/request'

const activeTab = ref('date')
const loading = ref(false)
const dateRange = ref([])
const dateStats = ref([])
const driverStats = ref([])
const routeStats = ref([])

const loadDateStats = async () => {
  loading.value = true
  try {
    const params = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const res = await request.get('/stats/by-date', { params })
    dateStats.value = res.data
  } catch (error) {
    console.error('加载日期统计失败:', error)
  } finally {
    loading.value = false
  }
}

const loadDriverStats = async () => {
  loading.value = true
  try {
    const res = await request.get('/stats/by-driver')
    driverStats.value = res.data
  } catch (error) {
    console.error('加载司机统计失败:', error)
  } finally {
    loading.value = false
  }
}

const loadRouteStats = async () => {
  loading.value = true
  try {
    const res = await request.get('/stats/by-route')
    routeStats.value = res.data
  } catch (error) {
    console.error('加载路线统计失败:', error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = (name) => {
  if (name === 'date') {
    loadDateStats()
  } else if (name === 'driver') {
    loadDriverStats()
  } else if (name === 'route') {
    loadRouteStats()
  }
}

onMounted(() => {
  loadDateStats()
})
</script>

<style scoped>
.card-header {
  font-weight: bold;
  font-size: 16px;
}
</style>
