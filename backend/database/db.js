const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const bcrypt = require('bcryptjs')
const config = require('../config')

// 确保database目录存在
const dbDir = path.dirname(config.dbPath)
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

// 创建数据库连接
let db
try {
  db = new Database(config.dbPath, { verbose: console.log })
  console.log('✅ 数据库连接成功')
} catch (err) {
  console.error('数据库连接失败:', err)
  process.exit(1)
}

// 封装数据库操作
const run = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql)
    const result = stmt.run(...params)
    return result
  } catch (err) {
    console.error('SQL执行失败:', sql, params, err)
    throw err
  }
}

const get = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql)
    return stmt.get(...params)
  } catch (err) {
    console.error('SQL查询失败:', sql, params, err)
    throw err
  }
}

const all = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql)
    return stmt.all(...params)
  } catch (err) {
    console.error('SQL查询失败:', sql, params, err)
    throw err
  }
}

// 初始化数据库表
async function init() {
  try {
    // 用户表
    await run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(50),
        createTime DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 运单表
    await run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderNo VARCHAR(50) UNIQUE NOT NULL,
        shipDate DATE NOT NULL,
        driverName VARCHAR(50) NOT NULL,
        originCity VARCHAR(50) NOT NULL,
        originAddress VARCHAR(200),
        destCity VARCHAR(50) NOT NULL,
        destAddress VARCHAR(200),
        goodsName VARCHAR(100) NOT NULL,
        goodsWeight DECIMAL(10,2),
        freight DECIMAL(10,2) NOT NULL,
        otherFee DECIMAL(10,2) DEFAULT 0,
        totalAmount DECIMAL(10,2),
        images TEXT,
        remark TEXT,
        createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
        updateTime DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 检查是否存在默认管理员
    const admin = await get('SELECT * FROM users WHERE username = ?', [config.defaultAdmin.username])
    
    if (!admin) {
      // 创建默认管理员
      const hashedPassword = await bcrypt.hash(config.defaultAdmin.password, 10)
      await run(
        'INSERT INTO users (username, password, name) VALUES (?, ?, ?)',
        [config.defaultAdmin.username, hashedPassword, '管理员']
      )
      console.log('✅ 默认管理员账号创建成功')
    }

    console.log('✅ 数据库初始化完成')
  } catch (err) {
    console.error('❌ 数据库初始化失败:', err)
    throw err
  }
}

module.exports = {
  db,
  run,
  get,
  all,
  init
}
