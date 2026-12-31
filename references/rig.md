# 用原有体积骨架制作多视角角色

## 先固定画风

查看 [狐狸八方向](../assets/fox-views.svg) 和 [青团八方向](../assets/dino-views.svg)。本地有 CursorCat 时同时查看 build/fox-preview.png、build/Dino-preview.png。狐狸保留尖耳、外扩颊毛、长口鼻、奶油色胸毛、深色袜爪和中段蓬松的浅色尾尖。青团保留前倾体态、圆口鼻、小短腿、三块脊背板与四块尾板、渐细长尾。保留原有眼睛、细节线、色块和贴纸外沿。禁止用统一圆头、圆柱腿或平面拼片覆盖原角色。

1. 找到可信的 CursorCat/studio。在当前项目、同级 CursorCat、用户指定目录中检查 creator.js、dino.js、star.js 和 runtime/。选资产目录中相应的 fox.json 或 dino.json 作为起点。模板文件保留，复制到作品目录修改。需要工作台原始红狐时写入 `{"version":1,"base":"fox","name":"红狐"}`。
2. 对文字或照片先确定骨架和轮廓。将正脸宽高、侧面口鼻深度、背面臀宽等比例与示例比较，记录视角和推断。把设计变更落在 params、colors、校准椭圆和 shape/paint 钩子上。只有单视角时沿用同体型模板的未知面，先给用户看八方向图。不要逐帧重新设计脸。多张图先统一比例、相机朝向和脚底。
3. 先用同一命令加 --static 输出待机和 views.png。由左到右、先上后下依次为正面、右前、右侧、右后、背面、左后、左侧、左前。比对特征和遮挡后去掉 --static，换新目录输出完整图集。所有角度共用同一份物种定义和动作。不要把八方向图直接拼入社区角色包。

## 参考图怎样生效

脚本直接记录原引擎的投影路径、填色、描边和剪裁，输出 views.svg。原始姿势由工作台采样，依次完成物种动作修饰、骨架求解、体积投影、遮挡、外轮廓和面部彩绘。SVG 的八个 view 组可用于检查细节。重新输入时只读取 calibration 组的三个椭圆，忽略所有脚本和其他图形。不能从任意 SVG 路径自动推断完整骨架。

- 复制对应 SVG 到 W，保持 data-base、id、data-rx、data-ry 不变，直接改椭圆的 rx 和 ry。隐藏校准组可临时显示。不能用 transform 替代半径修改。
- measure-front 控制头宽及头高，measure-side 控制头深及头高，头高取两者倍率平均。measure-back 控制骨盆宽高并平滑过渡到躯干。相对原始半径限 0.75 到 1.25 倍。例如把狐狸的 measure-front 的 rx 乘 1.05 使头骨加宽 5%。原模板倍率均为 1。
- 外形改动通过 PetStudio.use 的 shape 作用于三维体积。尾巴、耳朵、背板、颜色参见 [物种参数](design.md)。更复杂的毛色和装饰通过 --hooks 添加，沿局部坐标绘制并检查背面遮挡。设计 JSON 保存倍率，可独立复现校准，--reference 优先。

## 两个动作来源

    python -B "$S/scripts/create.py" --spec "$W/design.json" --studio "$STUDIO" --reference "$W/views.svg" --out "$W/original"

使用工作台的原始动作与物种修饰。复现既有作品时使用这条命令。希望采用 CursorParty 动作时使用下面的命令，PARTY 为可信客户端源码目录，需要 C++20 编译器。编译器可用 CXX 指定。

    python -B "$S/scripts/create.py" --spec "$W/design.json" --studio "$STUDIO" --reference "$W/views.svg" --party "$PARTY" --out "$W/native"

--party 调用本地 CatClips.eval，按时间和方向取基础姿势，再经过物种专属动作及原有绘制器。物种完全覆盖的动作保留自己的实现。第 17 行在待机上加蓄力、收腿和落地。--native 是 macOS 的独立导入测试，和 --party 的职责不同。采样数据只在本机构建过程中使用。

## 交付前

- 检查待机、侧跑、坐下、闭眼呼吸、扑爪、翻滚和三个背面动作。尾尖、下巴、背板、耳朵不能被切断。检查背面没有正脸。原版重建时直接比对原 card.png、atlas.png，不能用动作行数量代替风格检查。
- 仓库根目录执行 `python -B scripts/test_reference.py`，检查 SVG 回读和八视角渲染误差。需要 Pillow、Playwright 和 Chromium 或 Chrome。用户自定义作品另与所给参考图对照。
- 找不到兼容工作台时明确说明依赖缺失。精确复现可交付现有示例包及其参数。只有用户接受其他画风时才改走独立绘制或分镜流程。不要对新造型承诺完全一致。
