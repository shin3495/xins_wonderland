# Xin 的绘画创作者个人网站

这是一个可以直接打开并部署到静态托管服务的个人网站，适合展示首页主视觉、个人作品、接单排期、价目表和合作平台。

当前公开版本没有后台模式、密码入口或服务端依赖；所有访客看到的都是同一份静态页面。

页面结构：

- `index.html`：首页
- `works.html`：个人作品
- `services.html`：主营业务
- `contact.html`：联系方式
- `fufu.html`：家咪fufu

## 替换内容

- 文案、链接、价目表：编辑 `assets/js/site-content.js`
- 图片资源：替换 `assets/images/` 里的同名文件，或在 `site-content.js` 中改成新文件名。当前首页大图是 `assets/images/home-hero.png`，顶栏 Logo 是 `assets/images/avatar-hero.jpg`
- 页面样式：编辑 `assets/css/styles.css`

## 打开方式

直接用浏览器打开 `index.html` 即可。如果后续要部署到线上，把整个文件夹上传到任意静态网站托管服务即可。

## 部署方式

推荐和 Ronky 网站一样走 GitHub 仓库 + GitHub Pages：

1. 创建一个公开仓库，例如 `xins_wonderland`。
2. 把本目录推送到仓库的 `main` 分支。
3. GitHub Actions 会使用 `.github/workflows/pages.yml` 自动发布静态文件。
4. 发布地址通常是 `https://shin3495.github.io/xins_wonderland/`。

## 作品图增加方式

把新图片放入 `assets/images/`，然后在 `assets/js/site-content.js` 的 `works` 数组里新增：

```js
{
  title: "作品标题",
  category: "作品分类",
  image: "assets/images/your-image.png",
  description: "点击放大时显示的简短说明。",
}
```
