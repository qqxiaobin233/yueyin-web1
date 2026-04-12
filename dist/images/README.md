# 粤地探索页面静态资源说明

## 需要准备的图片文件

请将以下图片文件放在 `public/images/` 目录下：

### 1. 背景图片
- **region-explore-bg.png** (或 .jpg/.jpeg)
  - 横版地图背景图
  - 建议尺寸：1920x1080 或更大（横版比例）
  - 包含：天空、水域、陆地、9个地区的标记位置

### 2. IP角色图片
- **ip-character.png** (或 .jpg/.jpeg)
  - IP角色（卡通女孩）图片
  - 建议尺寸：300x400 左右
  - 透明背景PNG格式更佳

### 3. 地标建筑图片（9个地区）
- **landmark-zhaoqing.png** - 肇庆地标
- **landmark-guangzhou.png** - 广州地标
- **landmark-foshan.png** - 佛山地标
- **landmark-dongguan.png** - 东莞地标
- **landmark-shenzhen.png** - 深圳地标
- **landmark-jiangmen.png** - 江门地标
- **landmark-zhuhai.png** - 珠海地标
- **landmark-macau.png** - 澳门地标
- **landmark-hongkong.png** - 香港地标

### 4. 城市名称图片（9个地区）
- **name-zhaoqing.png** - 肇庆名称
- **name-guangzhou.png** - 广州名称
- **name-foshan.png** - 佛山名称
- **name-dongguan.png** - 东莞名称
- **name-shenzhen.png** - 深圳名称
- **name-jiangmen.png** - 江门名称
- **name-zhuhai.png** - 珠海名称
- **name-macau.png** - 澳门名称
- **name-hongkong.png** - 香港名称

## 图片位置调整

如果图片位置需要调整，请修改 `src/views/RegionExplore.vue` 文件中的 `regions` 数组，调整每个地区的 `left` 和 `top` 百分比值。

## 注意事项

1. 所有图片路径都是相对于 `public/images/` 目录的
2. 图片格式支持：.png, .jpg, .jpeg
3. 建议使用PNG格式以获得更好的透明效果
4. 图片命名请严格按照上述命名规则
5. 如果某些图片暂时没有，可以先使用占位图片

## 后续迁移到后端

当需要将图片迁移到后端时：
1. 取消注释 `src/api/index.js` 中的 `getRegionExploreImages()` 方法
2. 取消注释 `src/views/RegionExplore.vue` 中的 API 调用代码
3. 将图片上传到后端服务器
4. 确保后端API返回正确的图片URL
