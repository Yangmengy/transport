const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const config = require('../config')

// 配置multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // 按日期分类存储
    const date = new Date()
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    const uploadPath = path.join(config.uploadDir, dateStr)
    
    // 创建目录
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true })
    }
    
    cb(null, uploadPath)
  },
  filename: function (req, file, cb) {
    // 生成唯一文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const ext = path.extname(file.originalname)
    cb(null, uniqueSuffix + ext)
  }
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.maxFileSize
  },
  fileFilter: function (req, file, cb) {
    // 只允许图片
    const allowedTypes = /jpeg|jpg|png|gif|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (extname && mimetype) {
      return cb(null, true)
    } else {
      cb(new Error('只允许上传图片文件'))
    }
  }
})

/**
 * 单文件上传（兼容前端 /upload 路径）
 */
router.post('/', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        success: false,
        message: '请选择文件'
      })
    }

    // 返回文件访问URL
    const fileUrl = `/uploads/${path.basename(path.dirname(req.file.path))}/${req.file.filename}`

    res.json({
      success: true,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size
      },
      message: '上传成功'
    })
  } catch (err) {
    console.error('上传失败:', err)
    res.json({
      success: false,
      message: '上传失败，请重试'
    })
  }
})

/**
 * 上传图片（保留旧接口）
 */
router.post('/image', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        code: 1,
        message: '请选择文件'
      })
    }

    // 返回文件访问URL
    const fileUrl = `/uploads/${path.basename(path.dirname(req.file.path))}/${req.file.filename}`

    res.json({
      code: 0,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size
      },
      message: '上传成功'
    })
  } catch (err) {
    console.error('上传失败:', err)
    res.json({
      code: 1,
      message: '上传失败，请重试'
    })
  }
})

/**
 * 批量上传图片
 */
router.post('/images', upload.array('files', 9), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.json({
        code: 1,
        message: '请选择文件'
      })
    }

    const files = req.files.map(file => ({
      url: `/uploads/${path.basename(path.dirname(file.path))}/${file.filename}`,
      filename: file.filename,
      size: file.size
    }))

    res.json({
      code: 0,
      data: files,
      message: '上传成功'
    })
  } catch (err) {
    console.error('批量上传失败:', err)
    res.json({
      code: 1,
      message: '上传失败，请重试'
    })
  }
})

module.exports = router
