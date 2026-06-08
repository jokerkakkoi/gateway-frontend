# Pulsehub Frontend

Pulsehub 前端是一个 Vite + React 状态墙，用于展示后端产出的原子能力巡检快照、事件流和调度时间线。

## Scripts

- `npm run dev`：启动本地开发服务器
- `npm run build`：构建生产产物
- `npm test`：运行 Vitest 测试
- `npm run preview`：预览构建产物

## Structure

```text
src/
  App.jsx                 # 应用根组件
  main.jsx                # Vite 入口
  styles.css              # 全局样式
  hooks/                  # 复用 Hook
  layouts/                # 页面布局外壳
  pages/Dashboard/        # Dashboard 页面与页面内组件
  services/               # API 请求封装
  services/mock/          # Mock 后端数据与假接口数据源
  utils/                  # 纯函数模型、格式化与分页工具
```

## Mock API

页面通过 `src/services/pulsehubApi.js` 访问数据。当前实现使用 Mock 数据模拟后端接口，后续接入真实接口时优先替换 service 层，页面组件不直接读取 Mock 种子数据。

当前 Mock service 为同步返回，目的是保留状态墙首屏直接渲染的行为；接入真实后端前再在 service/page 边界补充 loading 与 error 状态。

## Tests

`src/App.test.jsx` 覆盖页面行为，并保留少量 CSS 断言作为视觉回归护栏。浏览器烟测用于补充真实渲染、控制交互和响应式布局验证。
