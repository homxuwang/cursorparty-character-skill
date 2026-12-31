# 从蓝莓狐、青团到新伙伴

## 哪些东西需要复用

Fox Lab 在制作时用归一化时间和朝向算姿势，把骨架控制点投影到二维，保留深度来画遮挡、轮廓和表情。CursorParty 社区文件只保存图像和说明。把每个动作在制作阶段画成连续帧，交给客户端控制跟随、切换、镜像和播放。保留 JSON、绘制脚本或原画用于下次改版。用户只需导入一个 .cursorparty 文件，无需安装工作台。

| 设计问题 | 蓝莓狐 | 小剑龙青团 |
|---|---|---|
| 缩到桌面尺寸靠什么认出 | 尖耳、颊毛、深色袜子、蓬松白尾尖 | 圆口鼻、浅腹、珊瑚色背板和渐细长尾 |
| 特征绑在哪 | 耳廓跟头部，尾尖跟 11 段尾链末端，额斑只在正面可见 | 去掉耳廓，三块背板跟脊柱，另四块跟 14 段尾链的第 0、3、6、9 号节点 |
| 哪些动作要改 | 继承基础动作，为待机、走、跑、坐、三种出爪、翻滚、叫声做九处特化。耳朵偶尔抖动，尾尖滞后 | 逐项适配十六种基础动作，限制长尾抬升和卷曲，趴下和翻滚时让背板跟随身体转动 |
| 指针 | 用主色和深色袜子配色画爪印 | 用腹部和斑点配色画蛋 |

先做待机、跑步、睡眠和背面四种极端姿势。看耳尖是否裁切、支撑脚是否滑动、长尾是否穿头、背面是否仍画正脸。再补其他动作。新物种先定义骨架上的附着点，再加随时间变化的偏移。硬质配件跟随父节点，柔软部件从根到尖依次滞后。

## 从文字或参考图得到设计

- “淡紫狐狸，耳朵灵敏，跑起来尾巴蓬松”可从 assets/fox.json 开始。把“灵敏”映射到 twitch，把“蓬松”落实到尾巴轮廓，tail 只控制长度。无额斑时关闭 star。
- 参考红狐图时观察耳高与头宽之比、尾尖白色占比、脸颊与腹部的分界，取主体内部颜色，避开半透明描边。比如橙色毛、奶油尾尖、深棕脚可写为下列参数。对照渲染后的 card.png 修改。若参考图有围巾，需要额外画围巾，光改颜色不足以保留特征。

```json
{"version":1,"name":"小赤","base":"fox","colors":{"fur":"#F57222","rim":"#AD4324","light":"#FFF4D9","point":"#442529","eye":"#FFBE35"},"params":{"tail":1.09,"ear":1.02,"twitch":0.6}}
```

## 路线一 · 已有 Fox Lab

优先检查当前工作区的 studio/ 或相邻 CursorCat/studio/。分发包不含外部运行时。base 可选 fox、dino、cat、dog、hamster、rabbit、mouse、jumping。看 creator.js 的 PetStudio.preset(base) 确认可用字段。颜色写 #RRGGBB。参数 head 0.8–1.2、body 0.8–1.25、ear 0.72–1.3、crest 0.65–1.3、tail 0.6–1.4、sway 0–1.8、nod 0–1.6、twitch 0–1。不同物种开放的字段不同。speed 仅用于工作台预览。

需要二次编程时在 W/hooks.js 中按需定义下面的函数。studioHooks 会替换 star 预设，需保留额斑时显式组合 starHooks。shape 修改复制后的形态，animate 修改每个基础动作姿势，paint 参考 studio/star.js 按深度画局部装饰。alterPose 在跳跃合成后也生效。指针可单独定义 drawToken(ctx,spec)。

```js
const studioHooks = {
  animate(p,{name,phase}) {
    if (name === 'idle') p.head.roll += 0.1 * Math.sin(phase)
  }
}
function alterPose(p,{name,t,back},spec) {
  if (name === 'jump') p.tail.lift += 0.16 * Math.sin(Math.PI*t)
}
```

## 路线二 · 独立创作

打开 assets/sprout.js。实现全局函数 drawPet(ctx,{row,col,name,t,phase,back},spec)。row 和 col 从 0 开始，phase 为 2πt，back 表示最后三行。脚底原点 (0,0)，右和下为正。建议站姿高 100–140，左右各留约 100 单位。绘制顺序通常为远侧肢体、尾巴、身体、近侧肢体、头和五官。背面重画后脑和背部。指针函数 drawToken(ctx,spec) 在 96×96 画布上绘制，中心为 (48,48)。

scripts/atlas.js 会先测量再绘制，使用统一缩放并为极端姿态留边。两遍必须得到相同结果，避免随机数、系统时钟与跨帧可变状态。循环用 col/12，趴下、醒来、晕眩和跳跃用 col/11。跳跃先蹲、伸展、腾空收腿、落地缓冲。睡眠要有可辨认的闭眼、呼吸和放松姿态。对照 scripts/atlas.js 顶端的动作名逐行实现。

## 路线三 · 原画和既有素材

按 poses.md 生成五批分镜。四列输入每帧保持三个时间格，十二列输入逐格使用。检查每一格的四边留白，消除背景和跨格残片。已有标准尺寸素材可直接用标准库打包，省略不需要的可选项。

    python "$S/scripts/cursorparty.py" 小伙伴 "$W/card.png" --pointer "$W/pointer.png" --atlas "$W/atlas.png" -o "$W/伙伴.cursorparty"

Windows 也可用 PowerShell 和 Python 3.9+ 增量制作。base 仅立绘，draft 用立绘填缺失批次，full 要求全部五批。可加 -Pixel 和 -Credit。输出在 W/output，同阶段重跑会覆盖。

    & "$S/scripts/build.ps1" -Work $W -Name "小伙伴" -Stage base
    & "$S/scripts/build.ps1" -Work $W -Name "小伙伴" -Stage draft
    & "$S/scripts/build.ps1" -Work $W -Name "小伙伴" -Stage full

## 失败时

- Empty frame 或边缘报错时按行列检查。图集行号减 1 后整除 4 加 1 得批次，余数加 1 得批内行。四列输入把列号减 1 整除 3 后加 1。只修失败批次。
- Static rows 表示整行动作完全相同。补真实动作或按用户意愿交付静态版。格式允许重复帧，默认动画构建要求每行至少两种画面。
- 超过 12 MiB 时简化细碎噪点、纹理与半透明阴影，保留透明通道和规定像素尺寸。CRC 错误时从源文件重新构建。
