# 0.5.13 地图分层补充

- OpenFreeMap 公共矢量瓦片：https://openfreemap.org/ 明确允许免费商用，无 API key；无 SLA。数据来自 OpenStreetMap，页面保留 © OpenMapTiles 与 © OpenStreetMap contributors。仅按当前可见区域请求，不打包全球地图；metadata 使用官方 https://tiles.openfreemap.org/planet 。2026-09-22核查。
- Natural Earth II：Cesium自带的低精度世界底图，随静态包提供，public domain：https://www.naturalearthdata.com/about/terms-of-use/ 。仅作低精度降级显示，不冒充详细地图或卫星影像。
- @mapbox/vector-tile 3.0.0（BSD-3-Clause）、@mapbox/point-geometry 1.1.0（ISC）、pbf 5.1.2（BSD-3-Clause）；浏览器解码bundle及完整上游许可证在 public/vendor/vector-codec.mjs、vector-codec-LICENSE.txt。esbuild 0.28.2仅构建工具（MIT），不随浏览器发布。
- 自编简化地图样式，中文地名优先，屏幕标签与底图分层，不使用外部字体。原OSM栅格仅用于独立选点弹窗，仍遵守原公共瓦片政策。

---

> 迁移前实验文档，保留供追溯。当前说明以 [独立仓库文档](../../docs/INDEX.md)、根目录 README 和 AGENTS 为准；旧路径、旧状态和旧关机指令不再生效。

# 2026-09-16 模型与预览补充

新模型由 processing/create_pigeon_model.py 在 Blender 4.5.9 LTS 中构建，未引入第三方网格、付费特效或额外网页引擎。Blender 只作为本机制作工具，不分发至网页。用户参考图仅打包在可编辑 .blend 中，网页 GLB 不含原图；其图片权利仍由原来源决定。模型是几何重建样例，不能宣称照片级复刻。静态包保留 Cesium LICENSE、ThirdParty 清单和 Build 内第三方内容，地图/数据署名沿用下文。
# 0.5.2 许可与署名清单

本实验没有增加付费三维引擎、天气特效插件或商业天气 API。下列已选技术和数据允许依其许可免费商用；“免费商用”仍要求保留适用的版权、许可和数据署名，并不承诺公共服务器无限用量。联网资源和服务条款与数据版权是两件事。

0.5.2 的三维鸽子由 public/pigeon-actor.mjs 原创程序几何生成；气流使用 CesiumJS PolylineCollection 和本项目 GLSL。没有引入 Terrain Occlusion 品牌软件、Windy 代码、外购模型或新第三方许可证；Terrain Occlusion 在本项目指地形深度遮挡这一效果要求。

| 内容 | 版本 / 许可 | 本实验中的处理 |
| --- | --- | --- |
| CesiumJS | 1.133.0，Apache-2.0；含各自许可的第三方依赖 | 从本目录 `node_modules/cesium/Build/Cesium/` 提供引擎；归档保留完整 npm 依赖中的 LICENSE、NOTICE、ThirdParty 等原始文件。 |
| ECMWF 官方 Python 客户端 | `ecmwf-opendata` 0.3.34，Apache-2.0 | 由本目录 `processing/requirements.txt` 固定版本安装。 |
| ecCodes Python / 原生解码组件 | `eccodes` 2.48.0，Apache-2.0 | 官方包用于本地 GRIB 解码，保留安装包中的许可证；不在浏览器中分发。 |
| NumPy | 2.5.3，BSD-3-Clause，并包含其第三方声明 | 用于裁剪网格；Python 安装环境的 `.dist-info` / `licenses` 保留原始声明。 |
| 其他 Python 依赖 | 版本固定于 `processing/requirements.txt`；各包分别采用 Apache、MIT、BSD、MPL、ISC 等开放许可 | 安装器保留包内许可文件。归档不分发虚拟环境，重新安装时取得对应包和声明；如另外分发打包运行时，必须同时带上全部依赖声明。 |
| ECMWF Open Data / IFS | CC BY 4.0 | 快照保存来源、起报 / 读取时间、许可及署名；包含裁剪、插值、单位转换与累计差分，不暗示 ECMWF 对本应用背书。 |
| GeoNames 城市数据 | CC BY 4.0 | 从官方 `cities1000.zip` 建本地搜索索引；页面与本文署名 GeoNames。 |
| Re:Earth Terrain / Mapterhorn | Mapterhorn 地形数据 CC BY 4.0；Re:Earth 提供公共地形服务 | 页面保留地形和 EGM2008 相关署名。服务可能限流或不可用，数据许可不等于免费托管容量保证。 |
| OpenStreetMap 可选栅格底图 | 数据 ODbL 1.0；瓦片访问另受 OSM 公共服务政策约束 | 显示“© OpenStreetMap contributors”。只请求当前交互视口，不预取全球瓦片、不制作公共瓦片离线包。 |
| 字体 | 使用用户系统已有字体和通用字体回退 | 本版没有 Google Fonts 网络导入，也不随包分发商业字体文件。 |
| 鸽子 SVG、天气着色器和项目界面代码 | 本实验自行编写的素材与代码 | 没有购买或复制付费特效素材。其产权和对外发布方式沿用本项目权利人的决定；此清单不擅自给整个项目添加新的开源许可证。 |

## 原始许可与官方来源

- [CesiumJS LICENSE](https://github.com/CesiumGS/cesium/blob/main/LICENSE.md)；本地 `node_modules/cesium/LICENSE.md` 和 `ThirdParty.json`。
- [ECMWF Open Data 数据规格与 CC BY 4.0](https://www.ecmwf.int/en/forecasts/datasets/open-data)。建议随快照保留原有署名：`Contains modified Copernicus/ECMWF forecast data. ECMWF Open Data, CC BY 4.0.`
- [ecmwf-opendata](https://github.com/ecmwf/ecmwf-opendata)、[ecCodes Python](https://github.com/ecmwf/eccodes-python)、[NumPy 许可证](https://numpy.org/doc/stable/license.html)。
- [GeoNames 数据导出与许可](https://www.geonames.org/export/)、[官方城市数据目录](https://download.geonames.org/export/dump/)。
- [Re:Earth Terrain](https://terrain.reearth.land/)、[Mapterhorn attribution](https://mapterhorn.com/attribution)。
- [OpenStreetMap 版权与署名](https://www.openstreetmap.org/copyright)、[OSM 公共瓦片政策](https://operations.osmfoundation.org/policies/tiles/)。

## 费用和再分发

按本版已选组件和数据许可，软件授权费、数据许可费为 **0**；没有启用付费 API Key、订阅或自动扣费。磁盘、GPU / CPU、电力、流量和未来独立托管费用另计。公共 ECMWF 下载、Re:Earth 和 OSM 可能限流，不提供本实验的无限额度或服务等级保证。

`processing/archive.py` 保留完整 npm 依赖及其原始许可文件，并带上本清单和天气来源字段。Python 虚拟环境不随包复制，以避免解释器路径失效和不完整运行时分发；新机器用固定依赖安装器重建。归档不包含 Node.js、Python 解释器、操作系统字体或全球地形。将来发布在线版、嵌入第三方网站或分发单文件运行时前，应按实际新增内容补齐对应声明与服务容量安排。

## 公开OM格点读取（本地开发）

天气地图可按区域读取Open-Meteo公开AWS数据库（CC BY 4.0），保留Open-Meteo、ECMWF及许可署名；这与仅非商业用途的免费托管API不同。原ECMWF下载路径保留。独立Python worker安装`omfiles==1.2.0`（GPLv2），未向浏览器分发读取器，未把虚拟环境/二进制加入Git。原许可及本批说明见[读取器声明](processing/licenses/omfiles-NOTICE.md)、[GPLv2原文](processing/licenses/omfiles-LICENSE.txt)。将来分发读取器或组合程序时须按实际集成履行相关许可/源码义务，不擅自改变项目总体许可证。

## MET Norway地点预报（本地开发）

独立地点卡读取MET Norway Locationforecast，数据按CC BY 4.0提供，保留MET署名、许可链接并说明字段摘取与区间平均。服务可在遵守条款及容量要求下商用；身份标识、至少3小时/Expires缓存、条件请求和限流保护在本机后端执行。条款由用户本人接受；真实联系信息不随Git或静态包分发。未部署公共代理，也未承诺SLA；地点预报不作为格点或飞行高度实况。参见[官方许可FAQ](https://docs.api.met.no/doc/FAQ.html)、[服务条款](https://docs.api.met.no/doc/TermsOfService)及[本批接续](../../docs/WEATHER_TWO_SOURCE_2026-11-11.md)。
