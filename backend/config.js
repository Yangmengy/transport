module.exports = {
  // 服务器配置
  port: 3000,
  
  // 数据库配置
  dbPath: './database/data.db',
  
  // 文件上传配置
  uploadDir: './uploads',
  maxFileSize: 10 * 1024 * 1024, // 10MB
  
  // JWT配置
  jwtSecret: 'transport-manager-secret-key-2024',
  jwtExpires: '7d',
  
  // 默认管理员账号
  defaultAdmin: {
    username: 'admin',
    password: '123456'
  }
}
