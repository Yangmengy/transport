const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const config = require('./config')
const db = require('./database/db')

const app = express()

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态文件服务（图片访问）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// 确保上传目录存在
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true })
}

// 路由
app.use('/api/auth', require('./routes/auth'))
app.use('/api/orders', require('./routes/orders'))
app.use('/api/stats', require('./routes/stats'))
app.use('/api/upload', require('./routes/upload'))
app.use('/upload', require('./routes/upload'))  // 添加这行，兼容前端直接调用

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  })
})

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    code: 1,
    message: err.message || '服务器错误'
  })
})

// 初始化数据库
db.init().then(() => {
  // 启动服务器
  app.listen(config.port, () => {
    console.log(`\n🚀 服务器启动成功！`)
    console.log(`📍 地址: http://localhost:${config.port}`)
    console.log(`📁 数据库: ${config.dbPath}`)
    console.log(`📷 上传目录: ${config.uploadDir}`)
    console.log(`\n默认账号: ${config.defaultAdmin.username}`)
    console.log(`默认密码: ${config.defaultAdmin.password}\n`)
  })
}).catch(err => {
  console.error('数据库初始化失败:', err)
  process.exit(1)
})
