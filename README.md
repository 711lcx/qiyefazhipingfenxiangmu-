# “双碳”目标下企业社会责任的法治评价系统前端

“双碳”目标下企业社会责任的法治评价系统 Web 前端，提供企业评价、指标评分、评分记录和基础权限管理。

## 技术栈

- Vue 3
- Vite 5
- Element Plus
- Pinia
- Vue Router

## 本地运行

```bash
npm install
npm run dev
```

开发环境默认开启本地 Mock，无需启动后端即可预览页面。

## 构建

```bash
npm run build:prod
```

## 主要页面

- `/login`：登录
- `/index`：工作台
- `/evaluation/assessment`：开展评价
- `/evaluation/record`：评分记录
- `/evaluation/analysis`：评分分析
- `/system/user`：用户管理
- `/system/role`：角色管理
