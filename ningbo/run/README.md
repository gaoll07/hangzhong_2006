# 航中快跑！2006 · 放学铃大作战

[打开游戏](https://gaoll07.github.io/hangzhong_2006/HangzhongRun.html)　·　[单文件](../../HangzhongRun.html)

游戏使用 Canvas 2D 画校园与角色，Web Audio 合成音效和音乐。角色、路线和拖堂闹钟均为原创。校名、制服、仪容镜、教室、球场、开水房和主席台等细节参考项目中的宁波路校区模型。场景按横版游戏的跳跃距离重新编排。

| 关卡 | 过关要领 | 闪电目标 |
| --- | --- | --- |
| 宁波路校门 | 长按起跳，空中再跳一次。冲刺既能打怪也能飞过沟 | 21 秒 |
| 高三（2）班 | 粉笔台阶在踩到后约 0.64 秒碎掉，随后会恢复 | 24 秒 |
| 楼顶羽球场 | 从绿色拍面弹起，上层跳台可以再接一次空中冲刺 | 26 秒 |
| 食堂大作战 | 走进白汽，在最高处向前二段跳 | 27 秒 |
| 操场接力赛 | 移动平台会载着人走，篮球也可以踩 | 29 秒 |
| 决战主席台 | 躲开飞来的音符，趁闹钟不闪烁时冲撞或踩头，共三次 | 31 秒 |

角色的碰撞和能力相同。每关三颗心，接触旗子回满。本局失去全部体力会从最近的旗子或起点重新出发。关卡无超时淘汰，星章可以分几次跑完再集齐。通关时保存当前关卡的解锁进度、最佳时间、最高分及已拿到的星章。浏览器键名为 `hz.run.v1`，与 3D 版存档分开。选关页可生成本地 PNG 战绩卡。

## 构建与复测

在仓库根目录执行以下命令。浏览器直接打开生成的单文件即可。

```sh
(cd ningbo && npm ci && node run/build.mjs)
node --test ningbo/run.test.mjs
```

关卡在 `tracks.js`，每个坐标对应一个逻辑像素。碰撞和移动在 `engine.js`，物理每秒更新 120 次。美术由 `campus.js`、`sprites.js` 和 `paint.js` 绘制，`sound.js` 编排旋律，`ticket.js` 绘制战绩卡。菜单和触控由 `index.html` 与 `main.js` 管理。

可选的 Playwright 测试会按路线输入方向、跳跃、冲刺，验证能否无伤在目标时间内收齐 18 枚星章。浏览器用独立上下文，控制动画计时，不修改人物坐标。该测试不测真机帧率或真人难度。

```sh
QA_DIR=$(mktemp -d)
npm install --prefix "$QA_DIR" playwright
"$QA_DIR/node_modules/.bin/playwright" install chromium
NODE_PATH="$QA_DIR/node_modules" node qa/sprint.mjs
```

可设置 `GAME_URL` 复测发布的单文件，`RECORDS` 指定截图目录。调整物理或路线后，同步检查 `qa/run-paths.json` 的按键位置和 `qa/race-input.mjs` 的最终战操作。
