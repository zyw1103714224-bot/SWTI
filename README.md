# SWTI 摇摆舞人格测试

静态网页项目，包含封面、14 题测试、图片形式的结果展示、长按或点击保存结果图片及重新测试。题目、选项、结果和计分映射保存在 `data.js`。计分遵循 `source/SWTI完整计分规则V2.0.docx`；第 8 题 E 为不计分的中立选项。

## 上传 GitHub 并部署

1. 解压本压缩包，打开解压后的文件夹。
2. 把文件夹内的所有文件和子文件夹上传到 GitHub 仓库的根目录，确认 `index.html` 位于仓库根目录。
3. 在仓库 Settings → Pages 中，选择从分支部署（Deploy from a branch），分支选择 `main`，目录选择 `/ (root)`，保存。
4. 等待 GitHub Pages 部署完成，在 Pages 设置页查看网站链接。

本网站使用相对路径，也可部署在其他静态网站托管服务。网站在浏览器中运行，无需数据库或服务器端服务。

## 本地预览

在本目录打开终端，运行 `python -m http.server 8000`，然后访问 http://localhost:8000/。也可以使用其他静态服务器。建议通过本地服务器预览。

## 项目文件

- `index.html`、`app.js`、`data.js`、`design.css`：网站入口、交互和计分、题库与结果、样式。
- `cover/`：首页素材与页面；`cover/OFL.txt` 是随封面字体提供的许可文件。
- `portraits/`：12 张人格透明形象图。
- `html2canvas.min.js`：保存结果图片所用的第三方组件（html2canvas 1.4.1，MIT 许可证，见 `html2canvas-LICENSE.txt`）。
- `source/`：题库 Word 与结果 Excel 源文件。请在公开仓库前自行确认愿意公开这些源文件和网站素材。
- `test.cjs`：计分逻辑检查，使用 Node.js 运行 `node test.cjs`。
- `extract.py`：根据 `source/` 中的 Word 与 Excel 重新生成 `data.js`；需要安装 `python-docx` 和 `openpyxl`。运行前请先备份已有数据。
- `update_stories.py`：根据 `source/Swing类型.xlsx` 更新 `data.js` 中的详细解读；需要安装 `openpyxl`。

本项目为娱乐性质的人格测试。

## 结果图片维护

`posters/` 保存 12 种单人结果及可能出现的双结果图片，`poster-manifest.js` 将测试结果对应到图片。微信中点击保存按钮会提示长按结果图片保存；普通浏览器可点击按钮下载。

如果修改结果文案、人物图片或结果页样式，需要重新生成图片：在项目目录运行 `node tools/prepare-posters.cjs`，然后运行 `python tools/poster-server.py`，使用宽度为 390 像素的浏览器打开 http://127.0.0.1:4182/tools/poster-builder.html 并点击生成。完成后运行 `node tools/verify-posters.cjs` 检查。若修改计分规则，请先运行 `node enumerate-cases.cjs` 更新结果组合，再重新生成并验证图片。
