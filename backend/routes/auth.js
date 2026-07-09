const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { get } = require('../database/db')
const config = require('../config')

/**
 * 登录
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    // 查询用户
    const user = await get('SELECT * FROM users WHERE username = ?', [username])

    if (!user) {
      return res.json({
        code: 1,
        message: '用户名或密码错误'
      })
    }

    // 验证密码
    const isValid = await bcrypt.compare(password, user.password)

    if (!isValid) {
      return res.json({
        code: 1,
        message: '用户名或密码错误'
      })
    }

    // 生成Token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      config.jwtSecret,
      { expiresIn: config.jwtExpires }
    )

    res.json({
      code: 0,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name
        }
      },
      message: '登录成功'
    })
  } catch (err) {
    console.error('登录失败:', err)
    res.json({
      code: 1,
      message: '登录失败，请重试'
    })
  }
})

/**
 * 验证Token
 */
router.get('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.json({
        code: 1,
        message: '未登录'
      })
    }

    const decoded = jwt.verify(token, config.jwtSecret)

    res.json({
      code: 0,
      data: decoded
    })
  } catch (err) {
    res.json({
      code: 1,
      message: 'Token无效或已过期'
    })
  }
})

module.exports = router
