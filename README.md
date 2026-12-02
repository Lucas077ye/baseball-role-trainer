# 九局 · 角色训练场

独立的单人棒球训练游戏，React + TypeScript + Vite。当前版本 **0.4.0-preview.1**。

[打开游戏](https://lucas077ye.github.io/baseball-role-trainer/) · [PVE随机挑战](https://lucas077ye.github.io/baseball-role-trainer/?mode=pve) · [三步教学](https://lucas077ye.github.io/baseball-role-trainer/?mode=learn)

PVE选择进攻或防守，应对内野地滚球、外野安打、高飞球、偏传续接。防守接稳后自动切换控制，进攻控制指定跑者。游戏中只保留球场、必要状态与操作；结束后再看复盘。原夹杀等专项训练仍在入口保留。

## 新增投打练习

[进入手机投打练习场](https://lucas077ye.github.io/baseball-role-trainer/?mode=duel)：普通/精准打击、三种球种选点与时机投球、逐球反馈。手机横屏触控，尚未衔接跑垒守备。详见 [本轮规范](docs/DUEL.md)。

## 原训练操作

- WASD/方向键、点击球场、手机摇杆移动。
- 防守：轻点传球使用推荐接应；拖动传球按钮或鼠标朝向后按E定向传球。Q切换自由球处理者。
- 跑者：Shift或进垒按钮，X返回，Z近垒滑垒。转身消耗体力并需要时间。
- 空格或右上角暂停；离开页面自动暂停。手机正式游戏仅横屏，转为竖屏会暂停，转回后手动继续。入口和设置可竖屏查看。
- 最近六局PVE复盘保存在当前浏览器，可导出分享、导入回看、按原种子再试。旧专项记录独立保留。

## 开发与验证

Node22 / pnpm10.11.0。运行 pnpm install --frozen-lockfile、pnpm test、pnpm run test:balance、pnpm run build。产物dist使用相对路径；GitHub Actions先测试构建再发布。

[当前PVE规范](docs/PVE.md) · [八轮累计验收](docs/PVE_ACCEPTANCE.md) · [脚本批量结果](docs/PVE_BALANCE.json)

## 边界

当前为单跑者实时训练，未覆盖所有棒球局面，不是完整九局比赛。未实现PVP、投打操作、完整规则裁判、离线缓存或云同步。数值为未校准训练预设。导入记录仅回放及重新挑战，不恢复进行中的局面。浏览器视口检查不能替代苹果/安卓真实触控验收。

[原战术板](https://lucas077ye.github.io/baseball-defense-trainer/)独立保留，本项目不改动其代码或浏览器存档。

## 三维动作样板（前三轮待用户验收）

[进入独立三维预览](https://lucas077ye.github.io/baseball-role-trainer/?mode=3d)：真实三维奶蛙/小龙、投球与挥棒、五镜头、慢放、拖动时间与步进。当前为固定动作样板，不是三维比赛。原二维投打仍可访问。详见 [3D_PREVIEW.md](docs/3D_PREVIEW.md)。
