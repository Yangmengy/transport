const express = require('express')
const router = express.Router()
const { get, all } = require('../database/db')

/**
 * 获取概览统计
 */
router.get('/overview', async (req, res) => {
  try {
    // 总运单数
    const totalOrders = await get('SELECT COUNT(*) as count FROM orders')
    
    // 今日运单数
    const todayOrders = await get(`
      SELECT COUNT(*) as count FROM orders 
      WHERE DATE(shipDate) = DATE('now', 'localtime')
    `)
    
    // 本月运单数
    const monthOrders = await get(`
      SELECT COUNT(*) as count FROM orders 
      WHERE strftime('%Y-%m', shipDate) = strftime('%Y-%m', 'now', 'localtime')
    `)
    
    // 本月总金额
    const monthAmount = await get(`
      SELECT SUM(totalAmount) as total FROM orders 
      WHERE strftime('%Y-%m', shipDate) = strftime('%Y-%m', 'now', 'localtime')
    `)

    res.json({
      code: 0,
      data: {
        totalOrders: totalOrders.count,
        todayOrders: todayOrders.count,
        monthOrders: monthOrders.count,
        monthAmount: monthAmount.total || 0
      }
    })
  } catch (err) {
    console.error('获取概览统计失败:', err)
    res.json({
      code: 1,
      message: '获取统计数据失败'
    })
  }
})

/**
 * 按日期统计
 */
router.get('/by-date', async (req, res) => {
  try {
    const { startDate, endDate } = req.query

    let sql = `
      SELECT 
        DATE(shipDate) as date,
        COUNT(*) as count,
        SUM(totalAmount) as totalAmount,
        SUM(goodsWeight) as totalWeight
      FROM orders
      WHERE 1=1
    `
    const params = []

    if (startDate) {
      sql += ' AND shipDate >= ?'
      params.push(startDate)
    }
    if (endDate) {
      sql += ' AND shipDate <= ?'
      params.push(endDate)
    }

    sql += ' GROUP BY DATE(shipDate) ORDER BY date DESC'

    const stats = await all(sql, params)

    res.json({
      code: 0,
      data: stats
    })
  } catch (err) {
    console.error('按日期统计失败:', err)
    res.json({
      code: 1,
      message: '统计失败'
    })
  }
})

/**
 * 按司机统计
 */
router.get('/by-driver', async (req, res) => {
  try {
    const { startDate, endDate } = req.query

    let sql = `
      SELECT 
        driverName,
        COUNT(*) as count,
        SUM(totalAmount) as totalAmount,
        SUM(goodsWeight) as totalWeight
      FROM orders
      WHERE 1=1
    `
    const params = []

    if (startDate) {
      sql += ' AND shipDate >= ?'
      params.push(startDate)
    }
    if (endDate) {
      sql += ' AND shipDate <= ?'
      params.push(endDate)
    }

    sql += ' GROUP BY driverName ORDER BY count DESC'

    const stats = await all(sql, params)

    res.json({
      code: 0,
      data: stats
    })
  } catch (err) {
    console.error('按司机统计失败:', err)
    res.json({
      code: 1,
      message: '统计失败'
    })
  }
})

/**
 * 按路线统计
 */
router.get('/by-route', async (req, res) => {
  try {
    const { startDate, endDate } = req.query

    let sql = `
      SELECT 
        originCity || ' → ' || destCity as route,
        COUNT(*) as count,
        SUM(totalAmount) as totalAmount
      FROM orders
      WHERE 1=1
    `
    const params = []

    if (startDate) {
      sql += ' AND shipDate >= ?'
      params.push(startDate)
    }
    if (endDate) {
      sql += ' AND shipDate <= ?'
      params.push(endDate)
    }

    sql += ' GROUP BY originCity, destCity ORDER BY count DESC LIMIT 10'

    const stats = await all(sql, params)

    res.json({
      code: 0,
      data: stats
    })
  } catch (err) {
    console.error('按路线统计失败:', err)
    res.json({
      code: 1,
      message: '统计失败'
    })
  }
})

module.exports = router
