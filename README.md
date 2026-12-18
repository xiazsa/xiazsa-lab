# xiazsa Lab

[作品集首页](https://xiazsa.github.io/xiazsa-lab/) · [映序项目笔记](https://xiazsa.github.io/xiazsa-lab/frameweave.html) · [《寄居蟹》放映室](https://xiazsa.github.io/xiazsa-lab/frameweave.html#film) · [打开制作画布](https://xiazsa.github.io/xiazsa-lab/workflow.html)

我做了三件工具，分别用来制作短片、检查代码和撰写演示讲稿。这里从一部短片讲起。你可以看成片，也可以挑一镜，沿着画布找回当时用过的图像和声音。

[![《寄居蟹》第 6 镜。海底，一只寄居蟹背着整栋住宅楼。](assets/workflow/57.webp)](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n124)

## 如果只看一个镜头

打开[第 6 镜「楼下竟然是蟹」](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n124)，播放画面，再沿着上游列表寻找三条线索。

| 线索 | 可以看到什么 |
| --- | --- |
| [首帧](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n57)与[尾帧](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n58) | 旧楼和寄居蟹在画面中逐渐变小，周围的海床露出来。 |
| [房东的旁白](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n164) | 一句关于地段的解释，和海底的画面形成反差。 |
| [下一镜「背楼横行」](https://xiazsa.github.io/xiazsa-lab/workflow.html?node=n125) | 第 6 镜的尾帧也连到了下一镜。修改参考图时，可以沿线索检查受影响的镜头。 |

完整画布保留 241 个节点和 652 条连线。157 个图像节点、47 个视频节点和 37 个声音节点分布在六个制作阶段。四个画风参考节点只保留位置与连线。页面支持搜索、拖动、缩放、上下游跳转和按需播放，浏览时不会发起生成请求。

## 三个项目

| 项目 | 我想解决的问题 | 入口 |
| --- | --- | --- |
| 映序 FrameWeave | 让图像、视频、声音和任务记录在分镜之间接得上。 | [案例](https://xiazsa.github.io/xiazsa-lab/frameweave.html) · [源码](https://github.com/xiazsa/frameweave) |
| ClaudeBrainDuel | 长时间运行的开发任务，怎样逐轮检查改动和测试结果？ | [源码与使用说明](https://github.com/xiazsa/ClaudeBrainDuel) |
| PPTX-TO-SPEECH | 演示稿改完后，怎样把讲稿和对应页面一起交付？ | [源码](https://github.com/xiazsa/PPTX-TO-SPEECH) |

## 本机预览

这是一个静态站点。克隆仓库后，在包含 `index.html` 的目录运行以下命令。

```sh
python -m http.server 8765 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8765/](http://127.0.0.1:8765/)。工作流浏览器通过 HTTP 请求读取 `graph.json`，直接双击 HTML 文件可能无法载入画布。

- [index.html](index.html) 展示项目目录和设计实践。
- [frameweave.html](frameweave.html) 串联产品取舍、镜头对照、实际界面、短片与验证记录。
- [workflow.html](workflow.html) 与 [workflow.js](workflow.js) 读取[公开图数据](assets/workflow/graph.json)。将节点 ID 写进 `?node=n124` 可以直接打开某一镜。
- [assets/screens](assets/screens) 存放界面截图，[assets/workflow](assets/workflow) 存放网页播放副本。画布采用只读展示界面，不能在这里编辑或运行原项目。

## 作品与来源

短片、图像和声音仅供浏览与交流。转载、改编或用于其他项目请先取得作者许可。各软件项目的上游归属和许可见对应仓库。
