# 架构

- `src/engine.ts`：无浏览器依赖的确定性状态机。状态就地更新供固定步循环调用；createGame以种子构造全新状态，不共享可变角色位置。
- `src/App.tsx`：输入适配、requestAnimationFrame累积步、SVG渲染、布局、教程、本地记录与回放。状态引用保持在useRef，界面最多约30Hz刷新。
- `src/style.css`：电脑侧栏、手机上下布局、横屏与跟随镜头。无需外部字体、图片或CDN依赖。
- `tests/engine.test.ts`：解析速度、共享时钟、传球阶段、输入隔离、记录校验和跨种子练习验证。

新游戏版本、网址和localStorage命名空间独立于旧战术板；不注册旧站范围的Service Worker，不读取或修改旧局面记录。
GitHub Actions在干净Node22环境安装锁定依赖，测试通过后构建与部署。发布包仅包含静态dist，不包含node_modules、用户记录、凭证和工作区工具。
