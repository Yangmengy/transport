const express = require('express')
const router = express.Router()
const { run, get, all } = require('../database/db')

/**
 * 创建运单
 */
router.post('/', async (req, res) => {
  try {
    const {
      orderNo,
      shipDate,
      driverName,
      originCity,
      originAddress,
      destCity,
      destAddress,
      goodsName,
      goodsWeight,
      freight,
      otherFee,
      images,
      remark
    } = req.body

    // 计算总金额
    const totalAmount = parseFloat(freight) + parseFloat(otherFee || 0)

    const result = await run(`
      INSERT INTO orders (
        orderNo, shipDate, driverName, originCity, originAddress,
        destCity, destAddress, goodsName, goodsWeight, freight,
        otherFee, totalAmount, images, remark
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      orderNo,
      shipDate,
      driverName,
      originCity,
      originAddress || '',
      destCity,
      destAddress || '',
      goodsName,
      goodsWeight || null,
      freight,
      otherFee || 0,
      totalAmount,
      JSON.stringify(images || []),
      remark || ''
    ])

    res.json({
      code: 0,
      data: {
        id: result.lastID
      },
      message: '创建成功'
    })
  } catch (err) {
    console.error('创建运单失败:', err)
    res.json({
      code: 1,
      message: err.message.includes('UNIQUE') ? '运单号已存在' : '创建失败，请重试'
    })
  }
})

/**
 * 获取运单列表
 */
router.get('/', async (req, res) => {
  try {
    const {
      keyword,
      driverName,
      startDate,
      endDate,
      page = 1,
      pageSize = 20
    } = req.query

    let sql = 'SELECT * FROM orders WHERE 1=1'
    let params = []

    // 关键词搜索
    if (keyword) {
      sql += ' AND (orderNo LIKE ? OR goodsName LIKE ? OR originCity LIKE ? OR destCity LIKE ?)'
      const kw = `%${keyword}%`
      params.push(kw, kw, kw, kw)
    }

    // 司机筛选
    if (driverName) {
      sql += ' AND driverName = ?'
      params.push(driverName)
    }

    // 日期范围
    if (startDate) {
      sql += ' AND shipDate >= ?'
      params.push(startDate)
    }
    if (endDate) {
      sql += ' AND shipDate <= ?'
      params.push(endDate)
    }

    // 查询总数
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total')
    const countResult = await get(countSql, params)
    const total = countResult.total

    // 分页查询
    sql += ' ORDER BY shipDate DESC, createTime DESC LIMIT ? OFFSET ?'
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize))

    const list = await all(sql, params)

    // 解析图片JSON
    const formattedList = list.map(item => ({
      ...item,
      images: item.images ? JSON.parse(item.images) : []
    }))

    res.json({
      code: 0,
      data: {
        list: formattedList,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(total / pageSize)
      }
    })
  } catch (err) {
    console.error('获取运单列表失败:', err)
    res.json({
      code: 1,
      message: '获取列表失败，请重试'
    })
  }
})

/**
 * 获取运单详情
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const order = await get('SELECT * FROM orders WHERE id = ?', [id])

    if (!order) {
      return res.json({
        code: 1,
        message: '运单不存在'
      })
    }

    // 解析图片JSON
    order.images = order.images ? JSON.parse(order.images) : []

    res.json({
      code: 0,
      data: order
    })
  } catch (err) {
    console.error('获取运单详情失败:', err)
    res.json({
      code: 1,
      message: '获取详情失败，请重试'
    })
  }
})

/**
 * 更新运单
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const {
      orderNo,
      shipDate,
      driverName,
      originCity,
      originAddress,
      destCity,
      destAddress,
      goodsName,
      goodsWeight,
      freight,
      otherFee,
      images,
      remark
    } = req.body

    // 计算总金额
    const totalAmount = parseFloat(freight) + parseFloat(otherFee || 0)

    await run(`
      UPDATE orders SET
        orderNo = ?,
        shipDate = ?,
        driverName = ?,
        originCity = ?,
        originAddress = ?,
        destCity = ?,
        destAddress = ?,
        goodsName = ?,
        goodsWeight = ?,
        freight = ?,
        otherFee = ?,
        totalAmount = ?,
        images = ?,
        remark = ?,
        updateTime = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      orderNo,
      shipDate,
      driverName,
      originCity,
      originAddress || '',
      destCity,
      destAddress || '',
      goodsName,
      goodsWeight || null,
      freight,
      otherFee || 0,
      totalAmount,
      JSON.stringify(images || []),
      remark || '',
      id
    ])

    res.json({
      code: 0,
      message: '更新成功'
    })
  } catch (err) {
    console.error('更新运单失败:', err)
    res.json({
      code: 1,
      message: err.message.includes('UNIQUE') ? '运单号已存在' : '更新失败，请重试'
    })
  }
})

/**
 * 删除运单
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    await run('DELETE FROM orders WHERE id = ?', [id])

    res.json({
      code: 0,
      message: '删除成功'
    })
  } catch (err) {
    console.error('删除运单失败:', err)
    res.json({
      code: 1,
      message: '删除失败，请重试'
    })
  }
})

/**
 * 获取司机列表
 */
router.get('/drivers/list', async (req, res) => {
  try {
    const drivers = await all(`
      SELECT DISTINCT driverName 
      FROM orders 
      ORDER BY driverName
    `)

    res.json({
      code: 0,
      data: drivers.map(d => d.driverName)
    })
  } catch (err) {
    console.error('获取司机列表失败:', err)
    res.json({
      code: 1,
      message: '获取司机列表失败'
    })
  }
})

module.exports = router
