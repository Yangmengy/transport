/**
 * 数据库迁移脚本：添加 images 字段
 * 运行方式：node backend/database/add-images-column.js
 */

const Database = require('better-sqlite3')
const path = require('path')

const dbPath = path.join(__dirname, 'data.db')
console.log('📁 数据库路径:', dbPath)

try {
  const db = new Database(dbPath)
  
  console.log('\n🔍 检查 orders 表结构...')
  
  // 查询表结构
  const columns = db.prepare("PRAGMA table_info(orders)").all()
  
  console.log('\n当前字段列表:')
  columns.forEach(col => {
    console.log(`  - ${col.name} (${col.type})`)
  })
  
  // 检查是否已有 images 字段
  const hasImages = columns.some(col => col.name === 'images')
  
  if (hasImages) {
    console.log('\n✅ images 字段已存在，无需添加')
  } else {
    console.log('\n⚠️  images 字段不存在，开始添加...')
    
    // 添加 images 字段
    db.prepare(`
      ALTER TABLE orders 
      ADD COLUMN images TEXT
    `).run()
    
    console.log('✅ images 字段添加成功！')
    
    // 再次查询确认
    const newColumns = db.prepare("PRAGMA table_info(orders)").all()
    console.log('\n更新后的字段列表:')
    newColumns.forEach(col => {
      console.log(`  - ${col.name} (${col.type})`)
    })
  }
  
  db.close()
  console.log('\n🎉 数据库迁移完成！\n')
  
} catch (error) {
  console.error('\n❌ 迁移失败:', error.message)
  process.exit(1)
}
