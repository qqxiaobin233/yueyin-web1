# 倾下讲下 - 粤语学习网站

这是从微信小程序转换而来的粤语学习网站项目。

## 技术栈

- Vue 3
- Vite
- Vue Router
- Element Plus
- Axios

## 项目结构

```
yueyin-网站/
├── src/
│   ├── api/          # API 封装
│   ├── components/   # 公共组件
│   ├── views/        # 页面组件
│   ├── router/       # 路由配置
│   ├── utils/        # 工具函数
│   ├── assets/       # 静态资源
│   ├── App.vue       # 根组件
│   └── main.js       # 入口文件
├── public/           # 公共资源
├── index.html        # HTML 模板
└── vite.config.js    # Vite 配置
```

## 安装和运行

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 构建生产版本：
```bash
npm run build
```

## 功能说明

- **首页**：地区探索、IP形象展示、文化介绍
- **翻译**：普通话和粤语互译
- **聊天**：AI助手对话
- **学习**：发音、词汇、语法等学习功能
- **其他**：商城、订单、个人中心等

## 注意事项

- 后端 API 地址配置在 `src/api/index.js` 中
- 开发环境通过 Vite 代理转发到 `http://localhost:8080`
- 生产环境需要配置正确的 API 地址
