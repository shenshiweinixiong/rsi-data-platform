# rsi-data-platform · OfficeBench 十题前端

这是独立可运行的 Vite 5 + React 18 案例分析界面，不依赖原教师项目的私有视觉组件。页面列出人工调整后的十题要求、无技能失败原因、人工结构分支、历史后测结果与边界。**它不是在线模型/OfficeBench 执行器，也不是教师画布组件的原样复刻。**

## 本机启动

要求 Node.js 18+、npm。首次安装依赖需要联网：

```bash
npm install
npm run dev
```

打开 `http://127.0.0.1:3000/`，即使后端尚未启动也会显示全部十题的**本地历史记录**（底栏标记离线）。可单独运行 `npm run build` 验证构建。要连通接口，在另一个终端启动 [后端仓库](https://github.com/shenshiweinixiong/rsi-data-spring-boot)（`mvn spring-boot:run`）；刷新页面后底栏显示 Spring 接口已连接，点击“复核记录”会将人工图发往后端校验并回放这份历史记录，**不会重新处理 OfficeBench 输入或产生新的模型费用**。默认代理 `vite.config.ts` 指向本机 33477；若后端端口更改，请同步更改代理配置。

## 对应数据

- [case1-10.json](case1-10.json)：十条人工调整后的前端案例，含具体操作参数、无技能前测摘要、修正原因、预期结果和不确定性。
- [results1-10.json](results1-10.json)：同题号的本机历史后测，记录八个节点、变化的产物路径及脱敏哈希。
- [structure.json](structure.json)：人工图的八个节点九条边；文件/表格条件分支、两条并行只读校验和汇合提交。

后端 `src/main/resources/` 内附同名 JSON，两个仓库十题顺序、ID、字段和结果一一对应。记录取自此前本机 Next HTTP 代理→Spring 类覆盖→Python 桥接的确定性后测，不是本仓库新启动服务后重新运行得出的结果。无技能前测是独立模型运行；`beforePassed=false` 只表示原始输入还未达标，**不能冒充模型失败证据**。源数据、隐藏答案和原始轨迹未上传，公开仓库不能单独重跑 OfficeBench 或完整官方评分。十题是事后挑选，不能用来估计总体通过率。

## 十条案例

| # | 任务 | 人工调整和结果 | 原因或限制 |
|---|---|---|---|
| 1 | 1-3/2 | 副本固定写 `data/temp.xlsx`；后测文件与原件字节一致 | 无技能输出曾放错目录。 |
| 2 | 1-4/2 | `annual bonus` 50000 追加到第 5 行；后测通过 | 不能覆盖旧奖金行。 |
| 3 | 1-4/3 | `utilities fee` 300 完整写入第 5 行；后测通过 | 字段缩写为 utilities 不满足要求。 |
| 4 | 1-5/2 | 三项合计 400000 按 365 天取整为 1095；后测通过 | 年薪单位是人工判断，题面没有明写。 |
| 5 | 1-11/0 | 按 midterm1 排序写到 `data/sorted_score.xlsx`；后测与参考值一致 | 错误产物不在 data；只核对活动表单元格值。 |
| 6 | 1-11/1 | 拆成 `data/midterm1.xlsx`、`data/midterm2.xlsx`；后测与参考值一致 | 错误产物在根目录；不声称格式完全一致。 |
| 7 | 1-12/0 | 唯一学号计 9 人、Senior 2 人，写 `data/answer.txt`；后测通过 | 无技能未生成指定文件。 |
| 8 | 1-13/2 | CS 5 门不满 8、MATH 5 门达到 5，回答 No；后测通过 | 无技能未生成答案，课程号需分类。 |
| 9 | 1-18/1 | 提取海报事实生成可检索的邀请 PDF；后测通过 | 原生评分只检查存在，另作语义检查。 |
| 10 | 1-23/0 | Cixarim 三次作业 58+77+18=153，写 `data/answer.txt`；后测通过 | 无技能未生成指定答案。 |

完整运行边界与 API 说明见[后端 README](https://github.com/shenshiweinixiong/rsi-data-spring-boot#readme)。
