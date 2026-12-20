# 邢家唐诗馆

[在线选读](https://neathosalo.github.io/tang-poetry/) · [下载版本](https://github.com/neathosalo/tang-poetry/releases/latest)

离线唐诗阅读器，支持检索、名句、收藏、字词注解、分段音频、变速及按目录连播。公开示例含三首古诗与自编简注，不含录音和插画。

下载 Source code (zip)，解压后双击 index.html，无须安装。点带虚线的字词看注释。收藏保存在当前浏览器，清除网站数据会一起清除。

## 自建书库

在本地副本编辑 library.js，只使用自己有权使用的材料。每篇的 lines 按半句排列，notes 的每项依次为从零开始的半句编号、字位、字数和说明。quotes 的第二项是从零开始的篇目编号。

将自己的 WAV 放入 audio 文件夹，为相应篇目设置 `tracks: [["1.wav",31.5],["1_1.wav",12]]`，数字为每段秒数。画作放入 art，文件名写入 gallery 数组及篇目 art 字段。仅加载可信的本地脚本。请勿将私人素材提交到公开仓库。

[反馈问题](https://github.com/neathosalo/tang-poetry/issues)，请附浏览器版本和复现步骤，勿附私人文件。
