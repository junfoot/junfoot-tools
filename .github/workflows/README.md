# junfoot 工具箱备用站

[花生壳主站](https://junfoot.gicp.fun/) · [GitHub Pages 备用站](https://junfoot.github.io/junfoot-tools/)

`mirror.yml` 每小时第 13 分和第 43 分检查主站发布清单。发现新版本时，下载并校验全部静态文件，确认发布期间清单没有变化后再更新备用站。主站中断或校验失败时，保留上一次成功的发布。

如需立即同步，可在 Actions 中选择 Mirror junfoot to GitHub Pages 并点击 Run workflow。两个域名各自使用浏览器本地存储，个人记录不跨站同步。
