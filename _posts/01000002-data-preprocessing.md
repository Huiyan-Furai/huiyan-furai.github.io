---
lang: zh-CN
translation_key: "01000002"
slug: data-preprocessing-for-machine-learning
title: 机器学习与深度学习中的数据预处理
date: 2026-11-23 00:00:00 +0800
categories: [学习笔记, 机器学习]
tags: [机器学习, 深度学习, 数据预处理, 特征工程]
description: 从数据划分与防止泄漏出发，梳理表格、图像、文本、时间序列、音频和推荐任务中的常见预处理方法。
toc: true
math: true
---

数据预处理（Data Preprocessing）是把原始数据整理为模型可用输入的过程，包括质量检查、缺失值处理、数值变换、类别编码和按任务构造输入。

在机器学习（Machine Learning，ML）和深度学习（Deep Learning，DL）中，它影响模型能利用什么信息，也影响评估结果能否反映实际应用。[^preprocessing][^pitfalls]

预处理没有一套适合所有任务的固定配方。预测房价时要关注数值尺度与类别特征，识别图片时要处理尺寸与标注，预测未来销量时则必须守住时间边界。本文先建立通用流程，再按数据和任务说明主要方法、具体例子及使用限制。

## 一、数据预处理的内容与任务边界

### 1. 数据预处理包含哪些内容

数据预处理通常包含以下内容。它们分别解决数据质量、表示方式和样本组织等问题，实际任务中按需要选择，并不是每次都要全部执行。

| 内容 | 主要做什么 | 例子 |
| --- | --- | --- |
| 数据清洗（Data Cleaning） | 检查和处理缺失、重复、格式错误、异常记录及标注问题 | 核查负数年龄，用训练集的年龄中位数填补缺失值 |
| 数据整合（Data Integration） | 合并不同来源的数据，统一字段、单位与对应关系 | 按用户标识合并基本资料与历史订单，统一金额单位 |
| 数据变换（Data Transformation） | 把原始取值转换为适合模型处理的表示 | 标准化收入、编码城市类别、转换图像像素范围 |
| 特征构造（Feature Construction） | 从已有数据提取或组合出与任务相关的输入 | 根据历史订单计算预测时点之前7天的购买次数 |
| 特征选择（Feature Selection）与降维（Dimensionality Reduction） | 筛选有用字段，或用更少的维度表达原有信息 | 删除始终不变的字段，用少数主成分概括相关传感器读数 |
| 样本构造（Sample Construction） | 按任务组织输入和目标，处理长度与对齐关系 | 用过去24小时的记录组成输入，对应未来6小时的预测目标 |
| 数据增强（Data Augmentation） | 在保持标签含义合理的前提下，增加训练样本的变化 | 对动物分类的训练图片进行适当的随机裁剪或水平翻转 |

这些内容可以交叉。例如缺失值填补既是在改善数据质量，也是一种数据变换。后文会按数据类型展开具体方法。[^preprocessing][^imputation][^feature-selection][^decomposition][^time-series][^vision]

数据划分则为这些操作确定使用边界：先分清训练、验证和测试数据，再从训练数据计算填补值、缩放统计量等，避免把评估数据的信息提前带入训练。[^pitfalls]

### 2. 先确定任务、样本与预测时点

数据清洗之前，先写清三个问题：**一个样本是什么，模型要预测什么，预测时能获得哪些信息？**

例如，预测用户明天是否购买商品：

- 一个样本可以是“某个用户在某一天的状态”。
- 标签是这个用户第二天是否购买。
- 输入可以包含截至当天的历史浏览和购买记录。
- 第二天才产生的支付状态属于未来信息，不能作为当天预测的输入。

这种提前使用预测时不可获得信息的情况，称为**数据泄漏（Data Leakage）**。即使模型没有直接读到标签，全量数据计算的统计量、跨集合的重复样本和未来汇总记录，也可能使评估过于乐观。[^pitfalls]

不同任务首先要保护的边界并不相同：

| 数据／任务 | 样本示例 | 预处理重点 | 划分时要注意什么 |
| --- | --- | --- | --- |
| 表格分类、回归 | 一笔订单、一套房屋 | 缺失值、类别、尺度、可用字段 | 同一用户、房屋或业务事件是否重复出现 |
| 聚类、异常检测 | 一名客户、一条设备记录 | 距离、尺度、噪声与特征含义 | 是否需要评估对新样本的效果 |
| 图像分类 | 一张动物图片 | 解码、尺寸、通道、像素范围、增强 | 同一原图及其变体放在同一集合 |
| 目标检测、图像分割 | 图片及框或像素标注 | 图像与标注同步变换 | 同一场景、病人或视频来源是否跨集合 |
| 文本分类、生成 | 一条评论、一段对话 | 去重、分词、长度、输入与标签对齐 | 同一文档、对话或近重复文本是否跨集合 |
| 时间序列预测 | 一段历史用电量 | 时间对齐、历史窗口、因果填补 | 训练早于验证，验证早于测试 |
| 音频识别、分类 | 一段语音或环境声音 | 采样率、长度、声学表示、转写对齐 | 同一录音来源或说话人是否跨集合 |
| 推荐、排序 | 用户与物品的一次交互 | 标识映射、历史序列、候选与负样本 | 交互时间、用户和物品的可见范围 |

## 二、通用流程

可以把整个过程组织为：

```text
明确任务、标签和预测时点
  ↓
保留原始数据，检查格式、来源与重复关系
  ↓
按独立样本、分组或时间划分训练／验证／测试集
  ↓
根据训练数据选择预处理方法，计算所需的填补值、均值等
  ↓
按确定的规则处理训练数据，再用处理后的数据训练模型
  ↓
验证数据沿用相同的处理规则，再交给训练好的模型预测
  ↓
根据验证结果调整预处理方案、模型训练设置和分类判定阈值
  ↓
确定最终方案后，按相同规则处理测试数据并评估模型
  ↓
保存预处理规则、计算得到的统计量、字段说明和模型
```

![预处理的数据边界：只有训练数据用于拟合填补值、缩放参数和词表，训练、验证和测试数据共用同一套已拟合的变换规则，每个交叉验证训练折单独拟合](/assets/img/posts/01000002/01000002-001.svg)

_**图1｜预处理的拟合与复用边界。** **a.** 仅从训练数据拟合预处理状态。**b.** 训练、验证和测试数据复用同一状态执行变换，不能分别重新估计统计量。交叉验证时，每个训练折都需重新拟合。图中不包含训练专用的随机增强或重采样。_

这里的“沿用相同的处理规则”，就是让训练集、验证集、测试集，以及部署后的新数据，使用同一套确定好的基础预处理方法和数值。例如训练集用某个中位数填补年龄，验证集和测试集也使用这个中位数，而不是各自重新计算。[^pitfalls]

数据增强和类别重采样等专门用于训练的操作是例外，不应原样施加到验证集和测试集。调整预处理方案或模型训练设置后，需要重新处理训练数据、训练模型，再比较验证结果。[^vision][^sampling-pitfalls]

### 1. 区分固定规则与从数据中学习的规则

固定规则不需要从当前数据分布估计参数，例如把米转换为厘米、按明确格式解析日期、把损坏文件标记为无效。这类操作可以作为统一的数据接入规则。

另一类操作需要**拟合（Fit）**，即从数据估计参数。例如中位数填补需要计算中位数，标准化需要计算均值与标准差。随后用这些已确定的参数进行**变换（Transform）**。[^compose]

以标准化为例，假设训练集某字段的均值为50、标准差为10，验证样本中的70应变成`(70 - 50) / 10 = 2`。验证集虽然有自己的均值，并不意味着应该重新拟合一个缩放器，否则输入坐标系就改变了。[^standard-scaler]

### 2. 数据集划分方式

数据之间的关系决定数据集划分方式。

- **随机划分（Random Split）**：适合样本近似独立、没有必须保留的时间顺序的情况。例如从独立采集的商品记录中留出测试样本。
- **分层划分（Stratified Split）**：尽量维持分类标签比例。例如正类约占10%时，在样本量允许的情况下让各集合都包含足够的正类。
- **分组划分（Group Split）**：按用户、病人、设备等整体分组。例如研究对新病人的泛化时，同一病人的多张影像不能分散到训练和测试中。
- **时间划分（Temporal Split）**：按时间先后切分。例如用较早月份训练、之后月份验证、最后一段时间测试。[^validation]

“训练+验证80%、测试20%”只是比例，不足以说明划分是否合理。应优先满足独立性、分组和时间约束，再考虑比例。

**交叉验证（Cross-validation，CV）**通过多次划分训练折和验证折比较方案。每个训练折都要独立拟合填补、编码、缩放和特征选择。先在全量数据上预处理，再做交叉验证，会把验证折的信息提前带入训练。[^pitfalls][^validation]

### 3. 数据去重和数据探索也要区分目的

划分前可以依据样本标识、文件内容或来源关系识别重复与近重复，把同源样本安排在同一集合。不要机械地删除所有“特征相同”的行，相同特征可能对应真实发生的不同事件。

划分后，主要用训练集探索分布、选择处理方法和调节异常阈值。测试集可以按预定规则检查结构完整性，但不应用来反复挑选最有利的清洗方案。[^pitfalls]

### 4. 验证集用于调整模型训练过程

可以把验证集的作用理解为：**根据模型在未参与本轮训练的数据上的表现，判断预处理和训练设置是否合适，再据此调整方案。**主要包括：

- **预处理方案**：例如比较均值填补和中位数填补，判断哪种方式配合当前模型更合适。
- **模型训练设置**：通常称为**超参数（Hyperparameters）**，例如学习率、训练轮数和树的最大深度。可以尝试不同设置，每次用训练集训练，再根据验证结果选择。[^hyperparameters]
- **分类判定阈值（Decision Threshold）**：决定怎样把模型输出的分数或概率转成类别。例如将“购买概率达到0.5判为会购买”改为“达到0.7才判为会购买”。它是输出的判定规则，不等同于模型的训练设置。[^threshold]

**验证集指导方案和训练设置的选择，模型内部参数则由训练数据学习。**例如神经网络的权重和偏置属于**模型参数（Model Parameters）**，验证集用于检查模型表现，不直接参与这些参数的更新。测试集留到方案确定之后做最终评估。[^hyperparameters][^validation]

## 三、表格数据：分类、回归与无监督任务

表格数据通常同时包含连续数值、类别、日期和缺失记录。下面按处理目的说明常见方法。

### 1. 先处理类型、单位和明显错误

这一步主要依据数据定义，而不是模型分数：

- **类型统一**：把`"12.5"`解析为数值，把`"2026-11-01"`解析为日期。解析失败的值要记录原因。
- **单位统一**：把混用的米和厘米统一。`1.75米`与`175厘米`应表示相同身高。
- **类别规范化**：在业务含义一致的前提下合并`"Beijing"`与`"北京"`，并清理多余空白。
- **范围检查**：年龄为`-3`可能是录入错误，应核查来源或标为缺失。
- **标签检查**：统一类别映射，核查相同样本的冲突标注。不能根据模型是否容易预测来随意修改标签。

要区分“数据错误”和“罕见但真实的记录”。对于设备故障检测，极端温度可能就是需要保留的异常信号。以上是数据规则示例，具体合法范围应由数据说明和任务背景决定。

### 2. 缺失值：删除、填补与缺失指示

**缺失值填补（Missing-value Imputation）**用某个规则或估计值补齐空缺。主要选择如下。[^imputation]

| 方法 | 具体例子 | 适用与限制 |
| --- | --- | --- |
| 删除记录或字段 | 少量记录的目标标签缺失，无法用于当前监督训练 | 需记录删除比例，检查是否集中在某类样本 |
| 均值／中位数填补 | 训练集已知年龄为`20、30、100`，中位数填补使用`30` | 简单可复现，但会压缩缺失部分的差异 |
| 众数／固定值填补 | 把未知城市填为`"未知"` | 适合类别字段，要区分未知值与真实类别 |
| 缺失指示（Missing Indicator） | 收入缺失时额外记录`income_missing = 1` | 让模型有机会利用缺失模式，需检查该模式是否稳定 |
| K近邻填补（K-nearest Neighbors Imputation，KNN Imputation） | 用年龄、职业等相近的训练样本估计缺失收入 | 相似性依赖特征尺度，高维或大量缺失时效果可能受限 |
| 迭代填补（Iterative Imputation） | 轮流用其他字段预测缺失的收入、年龄 | 能利用字段关系，但计算和验证成本更高 |

填补值必须来自训练集。缺失指示也不是自动有用，例如某字段在训练时总能采集、上线后却经常缺失，模型仍可能失效。没有标签的记录可以另作利用，但不能随意填一个类别当成真实标签。

### 3. 异常值：先判断原因，再选择处理

**异常值（Outlier）**指相对当前数据分布或领域预期显著偏离的记录。它可能是错误，也可能是重要样本。

常用的初步检查包括：

- **分位数与四分位距（Interquartile Range，IQR）**：若第一四分位数（25%分位数）和第三四分位数（75%分位数）分别为10和20，则`IQR = 10`。用`[Q1 - 1.5 × IQR, Q3 + 1.5 × IQR]`检查时，候选范围为`[-5, 35]`。可以绘制箱型图进行观察。这是筛查规则，不是自动删除依据。[^boxplot]
- **标准分数（Z-score）**：在均值50、标准差10的字段中，90的标准分数为4。偏态或重尾数据中，简单阈值可能把真实长尾误判为错误。
- **截尾／缩尾（Winsorization）**：例如把超过训练集99%分位数的值压到该边界。它保留记录，但损失尾部差异。
- **保留并变换**：例如交易金额跨越多个数量级，可以先保留大额交易，再尝试对数变换或稳健缩放。[^robust-scaler][^power]

这些筛查例子不意味着所有数据都要裁剪。对欺诈或故障检测，应特别检查裁剪是否会消除目标信号。阈值由训练数据估计时，也要在每个训练折内重新计算。

### 4. 数值尺度处理

中文里“归一化”有时泛指多种缩放操作。实际使用时，最好说清具体公式和沿哪个维度处理。实际使用中进行操作可称为“特征缩放”。

| 方法 | 做什么 | 计算示例 | 主要注意点 |
| --- | --- | --- | --- |
| 标准化（Standardization） | 每个特征减训练均值，再除以训练标准差 | 均值50、标准差10时，70变成2 | 不会把数据变成正态分布，只是进行线性变换，对极端值敏感 |
| 最小—最大缩放（Min-max Scaling） | 把训练特征范围映射到指定区间 | 训练最小10、最大30时，20映射到0.5 | 测试值40会映射到1.5，不保证新数据仍在`[0, 1]` |
| 稳健缩放（Robust Scaling） | 用中位数与IQR等稳健统计量缩放 | 中位数20、IQR为10时，40变成2 | 减弱极端值对缩放参数的影响，不等于删除异常值 |
| 向量归一化（Vector Normalization） | 对单个样本的整个向量调整长度 | 向量`(3, 4)`按欧几里得长度归一化后为`(0.6, 0.8)` | 保留方向、舍弃长度信息，只适合长度不是关键信息的场景 |

标准化公式为：

$$
z = \frac{x - \mu_{\mathrm{train}}}{\sigma_{\mathrm{train}}}
$$

这里的$x$是某一个特征的取值，$\mu_{\mathrm{train}}$和$\sigma_{\mathrm{train}}$分别是该特征在训练集上的均值与标准差。标准差为零的常量特征应单独处理。[^standard-scaler][^preprocessing][^robust-scaler][^normalizer]

尺度选择要考虑模型：

- **K近邻（K-nearest Neighbors，KNN）**、**K均值聚类（K-means Clustering）**等依赖距离的方法，可能被量纲较大的特征主导。例如“年收入”的数值差距可能远大于“年龄”的差距。
- **支持向量机（Support Vector Machine，SVM）**、带正则化的线性模型及许多神经网络，通常值得比较缩放后的结果。
- 基于单特征阈值分裂的**决策树（Decision Tree）**通常不需要仅为统一量纲而标准化，但仍需按实现处理缺失值与类别。[^scaling-example]

稀疏矩阵还要注意内存：直接减均值可能把大量零变成非零值。对这类输入使用`StandardScaler`时，应根据需要关闭中心化，而不是先无条件转成稠密矩阵。[^standard-scaler]

### 5. 分布变换

**对数变换（Log Transformation）**常用于非负长尾特征。例如金额`0、9、99`经过`log1p(x) = log(1 + x)`后，约为`0、2.30、4.61`，较大的差距被压缩。它有助于表达相对差异，但会改变模型看待绝对差距的方式。

**幂变换（Power Transformation）**包括Box–Cox变换和Yeo–Johnson变换。前者要求严格正值，后者可处理零和负值。例如同时包含负收益、零收益和正收益的字段，可以将Yeo–Johnson作为候选，而不能直接套用Box–Cox。变换参数仍需在训练集拟合。[^power]

回归任务也可能变换目标，例如用`log1p(房价)`训练，再用`expm1`恢复单位。评估时要回到实际关心的价格尺度。反变换后的预测不自动等于原始尺度上的条件均值，不能仅凭变换后误差较小就认定价格预测更好。[^target-transform][^transform-bias]

此外还有两类常见变换：

- **分位数变换（Quantile Transformation）**：根据训练数据的经验分布，把取值映射到均匀或正态分布。例如中位数附近的取值映射到均匀分布的0.5附近。它会非线性地改变特征间距，可能压缩极端值差异，不能与保留原距离视为等价。[^quantile]
- **离散化／分箱（Discretization／Binning）**：把连续数值转换为区间。例如根据明确边界把年龄分成`[0,18)`、`[18,60)`和`[60,+∞)`。分箱便于表达区间效应，但会损失箱内差异。若用训练分位数确定箱边界，边界也必须只在训练集拟合。[^binning]

### 6. 类别编码

**类别编码（Categorical Encoding）**把离散取值变成模型能够处理的表示。[^preprocessing][^one-hot]

| 方法 | 例子 | 选择依据 |
| --- | --- | --- |
| 独热编码（One-hot Encoding） | 红、蓝、绿分别表示为`(1,0,0)`、`(0,1,0)`、`(0,0,1)` | 适合无顺序的类别，类别很多时维度可能很高 |
| 序数编码（Ordinal Encoding） | 低、中、高映射为`0、1、2` | 顺序应真实存在，数值间距仍可能影响模型 |
| 频次编码（Frequency Encoding） | 某城市占训练记录的20%，映射为`0.2` | 紧凑，但不同类别可能得到相同频次 |
| 目标编码（Target Encoding） | 某商家在训练数据中的平滑购买率作为编码 | 使用标签，必须严格控制泄漏 |
| 嵌入表示（Embedding） | 将物品编号映射为一个可训练的32维向量 | 适合高基数类别，向量由训练学习而来，不是编号的数值大小 |

不能因为城市有三个取值，就直接认定`北京=0、上海=1、广州=2`具有距离关系。某些树模型支持原生类别输入，但应按具体库的字段类型和类别接口配置，不能把任意整数编码都视为等价处理。

目标编码尤其需要注意：如果一个类别只出现一次，用这条记录自己的标签计算其编码，输入就可能暴露答案。**交叉拟合（Cross-fitting）**用其他折的标签统计量编码当前折，降低这种自我泄漏。例如把训练集分成几折，为其中一折编码时只使用其余折。时间或分组任务还需使用符合对应约束的编码设计。[^target-encoder]

推理时还会遇到新类别。独热编码可以配置忽略未知类别或使用稀有类别桶，嵌入模型通常需要预留未知标识。词表和映射必须保存，不能让训练和线上分别生成一套编号。[^one-hot][^recommender]

### 7. 类别不平衡

**类别不平衡（Class Imbalance）**指不同类别的样本数量差异明显。例如1万笔交易中只有100笔欺诈，全部预测为正常也能得到99%的准确率，但无法识别欺诈。

常用应对方法包括：

- **随机过采样（Random Over-sampling）**：重复抽取少数类训练记录，例如把100条少数类记录抽样扩展到更多条。它不增加新的独立信息。
- **随机欠采样（Random Under-sampling）**：减少多数类记录，例如从9900条中抽取一部分。计算量降低，但可能丢失重要变化。
- **合成少数类过采样技术（Synthetic Minority Over-sampling Technique，SMOTE）**：在少数类近邻之间合成样本。例如连续特征空间中的`(2,4)`与`(4,6)`可能生成`(3,5)`。距离和插值必须具有合理含义，普通SMOTE不适合直接插值类别编号。
- **类别权重（Class Weight）**：在训练损失中提高少数类的权重。它属于训练策略，不改变原始样本数量。[^oversampling][^under-sampling][^class-weight]

例如“城市编号0与2的中点1”不代表合理的新城市，混合数值和类别字段时应考虑支持类别特征的采样变体，而不是对所有列套用普通SMOTE。[^oversampling]

采样只发生在训练集或每个训练折中。验证集和测试集应保留目标场景的类别分布，不能为了让分数好看而一起平衡。是否采样、怎样加权和如何设置判定阈值，都应结合验证集上的查准率、召回率及实际错误成本决定。[^sampling-pitfalls]

### 8. 特征构造、选择与降维

**特征工程（Feature Engineering）**根据任务构造更有用的输入。例如在已知面积和房间数时构造“每间房平均面积”，或从历史交易中计算截至预测时的“最近7天交易次数”。分母为零和历史记录不足等情况要明确处理规则。

**特征选择（Feature Selection）**保留原有字段中的一部分：

- **过滤法（Filter Method）**：用方差或与目标的统计关系筛选。例如删除训练集中始终为同一个值的字段。
- **包裹法（Wrapper Method）**：根据模型验证表现反复选择字段。例如递归特征消除（Recursive Feature Elimination，RFE）逐步删除较弱特征。
- **嵌入法（Embedded Method）**：利用训练过程中的结构选择特征。例如带L1正则化的线性模型把部分系数压到零。[^feature-selection]

**降维（Dimensionality Reduction）**则把原特征转换到更少的维度。**主成分分析（Principal Component Analysis，PCA）**寻找解释较多方差的线性方向。例如多个高度相关的传感器读数，可以用少数主成分概括共同变化。它关注方差，不直接保证保留最有利于分类的方向。[^decomposition]

选择字段、确定维数和拟合投影都要放进训练流程。对聚类而言，减少冗余特征可能改善距离的表达，但不能因为低维图看起来“分得开”，就断定真实类别被正确恢复。

### 9. 聚类与异常检测如何调整

无监督任务没有现成的类别标签可用于所有处理决策。例如按消费习惯聚类客户，可以先处理缺失、缩放金额和次数，再检查相关特征是否重复放大某种行为。若同时放入“年消费额”和“月均消费额”，两者表达的高度重复信息可能改变距离权重。

纯探索性聚类可以在当前待分析的数据上拟合，不必机械照搬监督学习的测试集比例。如果要声称模型能够识别未来新客户的群体，则需要额外的留出数据或时间验证。[^clustering]

异常检测还要区分训练假设。**离群点检测（Outlier Detection）**是在可能混有异常的数据中找异常，**新颖性检测（Novelty Detection）**通常先用较干净的正常样本建立基准，再判断新记录。例如用正常设备运行记录建立基准时，不能先把真实故障都裁剪成普通读数，再评估故障识别能力。[^outlier-detection]

## 四、一个完整的表格数据流水线示例

**流水线（Pipeline）**把多个预处理步骤和模型串在一起。**列变换器（ColumnTransformer）**允许数值列和类别列采用不同处理，再合并输出。这样可以减少手动处理时忘记复用统计量、遗漏字段或改变列顺序的问题。[^compose]

下面代码用40条人工构造记录演示二分类流程：数值列填补并标准化，类别列填补并独热编码，最后训练**逻辑回归（Logistic Regression）**。这些数据没有真实业务含义，示例不用于证明模型效果。

**环境与运行方式：**使用Python 3.10或更高版本，依赖NumPy、pandas和scikit-learn。示例使用scikit-learn 1.3及之后版本提供的相关接口。将代码保存为`preprocess_demo.py`，在独立环境中运行：

```bash
python -m pip install "numpy>=1.24" "pandas>=2.0" "scikit-learn>=1.3"
python preprocess_demo.py
```

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(42)
X = pd.DataFrame({
  'age': np.arange(18, 58, dtype=float),
  'annual_spend': rng.uniform(100, 10000, size=40),
  'city': ['Beijing', 'Shanghai', 'Guangzhou', 'Chengdu'] * 10,
})
# 人工标签只用于演示接口。
y = pd.Series([0, 1, 1, 0, 1, 0, 0, 1] * 5, name='purchased')
X.loc[3, 'age'] = np.nan
X.loc[5, 'annual_spend'] = np.nan
X.loc[7, 'city'] = np.nan

# 先留出测试集，再从剩余数据中划分验证集。
X_dev, X_test, y_dev, y_test = train_test_split(
  X, y, test_size=0.25, stratify=y, random_state=42,
)
X_train, X_valid, y_train, y_valid = train_test_split(
  X_dev, y_dev, test_size=0.20, stratify=y_dev, random_state=42,
)

numeric = Pipeline([
  ('imputer', SimpleImputer(strategy='median', add_indicator=True)),
  ('scaler', StandardScaler()),
])
categorical = Pipeline([
  ('imputer', SimpleImputer(strategy='constant', fill_value='Unknown')),
  ('encoder', OneHotEncoder(handle_unknown='ignore', sparse_output=False)),
])
preprocessor = ColumnTransformer([
  ('numeric', numeric, ['age', 'annual_spend']),
  ('categorical', categorical, ['city']),
])
model = Pipeline([
  ('preprocessor', preprocessor),
  ('classifier', LogisticRegression(max_iter=1000)),
])

# 填补值、均值、标准差、类别表和模型参数均只在训练集拟合。
model.fit(X_train, y_train)
transformed = model.named_steps['preprocessor'].transform(X_valid)
assert np.isfinite(transformed).all()
assert transformed.shape[0] == len(X_valid)
assert set(X_train.index).isdisjoint(X_valid.index)
assert set(X_train.index).isdisjoint(X_test.index)
assert set(X_valid.index).isdisjoint(X_test.index)

print(f'train={len(X_train)}, valid={len(X_valid)}, test={len(X_test)}')
print('transformed validation shape:', transformed.shape)
print('validation accuracy:', model.score(X_valid, y_valid))

# 实际项目应先完成验证和方案选择，再运行最终测试评估。
# 此处假定方案已冻结，不再根据测试结果反复修改流程。
print('test accuracy:', model.score(X_test, y_test))
```

预期第一行是`train=24, valid=6, test=10`。第二行的行数应为6，列数取决于训练集中出现的类别和被识别的缺失指示列，后两行输出准确率。[^one-hot][^compose]

示例还有三个边界：

1. 它假定40条记录可以独立划分。真实的分组或时间数据必须更换划分方式。
2. `sparse_output=False`是为了便于查看小样本结果，高基数类别应评估稀疏输出和内存开销。
3. `Pipeline`不会自动修复已经泄漏的输入。如果`annual_spend`实际包含预测之后的消费额，封装流水线也无法使它合法。

## 五、图像任务：像素处理与标注必须一起考虑

**计算机视觉（Computer Vision，CV）**任务通常先解码文件、统一颜色通道与尺寸，再按模型要求转换为张量。这里的CV与交叉验证的缩写相同，需要注意和区分。

### 1. 分类任务的基本步骤

以动物图片分类为例，可以从下面的基线开始：

1. **检查文件与标签**：排除无法解码的文件，核查类别映射，把同一原图及其近重复变体放在同一集合。
2. **统一通道**：根据模型要求处理灰度图、三通道彩色图和透明通道。通道转换规则要在训练与推理保持一致。
3. **缩放／裁剪／填充**：统一输入尺寸。例如把长方形图片按比例缩放后补边，或按既定规则裁剪。
4. **转换数值范围**：例如如果有必要可以将8位像素的`0～255`转换为浮点数`0～1`。
5. **按通道标准化**：使用训练集统计量，或遵循预训练模型明确规定的预处理。
6. **仅在训练阶段加入适当随机增强**：验证和测试使用固定规则。[^vision][^vision-weights]

例如像素128转换到`[0, 1]`后约为`0.502`。如果预训练模型要求的是特定均值和标准差，还要继续按要求处理，不能只除以255就认为输入一致。

### 2. 数据增强必须与标签语义相容

**数据增强（Data Augmentation）**通过受控变换扩展训练样本的变化，例如随机翻转、裁剪、轻微旋转和颜色扰动。它应模拟任务中可能出现、且标签仍然正确的变化。[^vision]

- 对某些动物分类图片，水平翻转可能仍保留类别。
- 对文字识别，镜像可能改变字符，不能无条件使用。
- 对依赖颜色判别的任务，强颜色扰动可能破坏标签依据。

这些是增强设计的判断示例。应先查看变换后的样本，再通过验证确认是否有帮助，而不是把所有增强方法一起叠加。

### 3. 检测、分割与视频的特殊要求

**目标检测（Object Detection）**不仅预测类别，还要输出**边界框（Bounding Box）**。图像缩放、翻转和裁剪时，框坐标也必须同步变换。[^detection-transforms]

例如，将`640 × 480`图像按宽高分别缩放到`320 × 240`，原框`(100, 60, 300, 200)`应变为`(50, 30, 150, 100)`。若使用等比例缩放加补边，坐标还要加上对应补边偏移。裁剪后越界或失效的框也要检查。

**语义分割（Semantic Segmentation）**为每个像素分配类别。分割**掩码（Mask）**中的整数通常是类别标识，缩放时应使用保留离散标识的插值方式，不能用普通连续插值制造不存在的类别。例如类别0和2之间不应因为插值而自动生成类别1。图像与掩码必须使用相同的几何变换。[^detection-transforms]

视频任务还要考虑帧采样与片段边界。例如识别一个动作时，从同一视频切出的相邻片段通常应按源视频分组，避免把近乎相同的画面放到训练和测试两边。

![合成汽车图像与分割掩码的水平翻转：边界框从25、45、105、115变为95、45、175、115，图像和掩码执行同一翻转，背景0和对象1类别值不变](/assets/img/posts/01000002/01000002-002.svg)

_**图2｜图像与标注的同步变换。** **a.** 原始合成图像、边界框与分割掩码。**b.** 水平翻转后的对应结果。采用左上角为原点的连续边界坐标，图像宽W＝200、高H＝140，x′min＝W−xmax，x′max＝W−xmin，纵坐标不变。掩码的类别值0和1保持不变，不进行会产生中间类别值的插值。_

## 六、文本任务：传统特征与预训练模型采用不同入口

**自然语言处理（Natural Language Processing，NLP）**把文本转成可用于分类、检索、抽取或生成的输入。文本清洗的关键是保留任务所需含义。

例如情感分析中的“并不好”不能因为清理停用词而变成“好”，代码文本中的空格、大小写和符号也可能具有语法作用。应按任务决定是否进行全半角统一、空白规范化、大小写转换或标记清理。

### 1. 传统文本分类与检索

常见流程是：

```text
清理与去重 → 分词／字符切分 → 训练词表
  → 计数或TF–IDF表示 → 分类／检索模型
```

- **分词（Tokenization）**：把文本拆成词、子词或字符等单位。例如“机器学习入门”可以按任务切成“机器学习／入门”，也可以使用字符序列。
- **词袋模型（Bag of Words，BoW）**：统计词出现的次数。例如词表为“猫、狗”时，“猫猫狗”在相应切分下可表示为`(2, 1)`，但不保留原始顺序。
- **词频—逆文档频率（Term Frequency–Inverse Document Frequency，TF–IDF）**：结合词在当前文档和整个训练语料中的出现情况赋权。例如每篇文章都有的常见词，区分文档的作用可能低于只在少数文章出现的主题词。
- **N元语法（N-gram）**：把相邻的若干词或字符作为特征。例如二元特征可以保留“不／好”的局部组合，而不只是单独统计“好”。[^text-features]

词表、低频过滤规则和逆文档频率应从训练语料确定。验证和测试只复用这些状态。中文分词器、字符切分和词级特征需要根据文本类型比较，不能默认英文的空格切词规则适用于中文。

### 2. 预训练语言模型的常见流程

使用预训练模型时，应使用与其匹配的**分词器（Tokenizer）**和词表。输入可能包含子词标识、特殊标记及位置相关信息，不能自行换一套编号后仍期待原模型正确理解。[^tokenizer]

主要步骤包括：

1. 保留所需文本结构，使用匹配的分词器转换为标识序列。
2. 按模型容量和任务要求设置**截断（Truncation）**策略。
3. 在批次内进行**填充（Padding）**，把不同长度的序列组成规则张量。
4. 提供**注意力掩码（Attention Mask）**，标记真实输入和填充位置。
5. 检查任务标签与分词后位置的对应关系。[^padding][^tokenizer]

例如两条输入在加入特殊标记后长度分别为5和8，按批次最长长度填充时，第一条增加3个填充标记。它的掩码可表示为`[1,1,1,1,1,0,0,0]`。这说明哪些位置是真实输入，并不规定所有模型都采用同一种掩码格式。

长文档不能只凭“取前512个词”处理：模型限制通常按分词后的标记数量计算，还要计入特殊标记。关键信息位于末尾时，可以比较分段、重叠窗口和分层汇总等方案。[^padding]

### 3. 不同文本任务的标签对齐

- **文本分类（Text Classification）**：整段文本对应一个或多个标签。例如一条评论对应“正面”。重点检查截断后是否还保留判断依据。
- **命名实体识别（Named Entity Recognition，NER）**：原来的词可能被切成多个子词，需要约定实体标签如何分配给这些子词，特殊标记如何忽略。[^token-classification]
- **因果语言建模（Causal Language Modeling）**：用前面的标记预测后续标记。标签移位常由模型或训练组件处理，不能在不检查接口的情况下重复移位。[^language-modeling]
- **指令监督微调（Supervised Fine-tuning，SFT）**：对话需要使用匹配的角色与模板格式。若训练目标是只学习回答部分，应将提示和填充位置排除出损失计算。例如“问题＋回答”的完整序列进入模型，但只对回答标记计算目标损失。[^sft]

![中文示例小马住在北京的输入编码：玩具子词词表映射为标识序列并补齐到十个位置，注意力掩码区分填充，实体标签与北京对应位置对齐，特殊标记与填充不计算损失](/assets/img/posts/01000002/01000002-003.svg)

_**图3｜文本编码与实体标签对齐。** **a.** 用字符粒度的玩具子词词表演示切分、标识映射、填充和注意力掩码，并非某个预训练分词器的实际输出。**b.** “北京”标为位置实体的起始与延续，O表示非实体。标签编号0、1、2分别对应O、B-LOC、I-LOC，特殊标记与填充位置按本例约定设为−100以忽略损失。注意力掩码与损失忽略标记的作用不同。_

## 七、时间序列：所有输入都要服从预测时点

**时间序列（Time Series）**包含时间顺序与依赖关系。预测任务的关键，是确保每个样本只利用当时可获得的信息。[^time-series]

### 1. 对齐时间、频率和缺测

先统一时区、时间戳含义和采集频率，再处理重复时间点及缺测。

**时间重采样（Time Resampling）**把记录聚合到目标时间频率。例如把每分钟记录的用水量汇总为每小时用水量应求和，而温度可能取均值或末次值。聚合方式由物理量含义决定，不能仅按函数默认值选择。

预测场景中的填补也有方向：例如10点的温度缺失，使用9点已经观测到的温度进行**前向填充（Forward Fill）**通常符合时间可用性。用11点温度回填10点，则在10点做预测时不可实现。**插值（Interpolation）**若利用未来端点，也有同样问题。

### 2. 构造滞后、滚动与日历特征

**滞后特征（Lag Feature）**用过去的取值作为输入。例如预测当天销量`y_t`时使用前一天的`y_(t-1)`。

**滚动统计（Rolling Statistics）**汇总一段历史。例如用此前3天销量`10、20、30`的均值20，作为预测第4天销量的输入。若使用pandas表达这一规则，可以写成：

```python
# 假设数据已按时间排序，sales的每一行代表一天。
# 仅演示特征表达式，不是可独立运行的完整程序。
df['sales_lag_1'] = df['sales'].shift(1)
df['sales_mean_3'] = df['sales'].shift(1).rolling(3).mean()
```

这里先`shift(1)`，避免把当天尚未知道的销量混入当天预测特征。前几行没有足够历史时，结果会缺失，需要预先规定保留、填补或舍弃规则。

日历特征可以包含星期、月份和节假日。**周期编码（Cyclical Encoding）**用正弦和余弦表达周期，例如小时$h$可表示为：

$$
\left(\sin\frac{2\pi h}{24},\ \cos\frac{2\pi h}{24}\right)
$$

其中$h$取0到23，24代表一天24小时。这样23点和0点在圆周上相邻，避免把它们当作数轴两端。但某些节律并非严格周期，仍需验证是否有帮助。[^time-series]

### 3. 深度学习中的滑动窗口

**滑动窗口（Sliding Window）**把连续记录切成输入片段与预测目标。例如过去24小时的3个传感器变量作为输入，预测接下来6小时的用电量：

- 单个输入形状可以是`[24, 3]`。
- 单个目标形状可以是`[6, 1]`。
- 一个批次的输入形状可以是`[批大小, 24, 3]`。[^time-series]

应按预测目标所在的时间确定集合归属，不能先生成大量重叠窗口再随机分配。验证窗口可以按预定协议使用边界之前已知的历史，但不能把验证阶段的未来目标当成输入。

还要区分两种评估方式。例如连续预测两天时，若第二天重新预测前确实能观测第一天销量，可以用它更新历史。若任务是在同一时点一次预测未来两天，则不能在第二步偷偷使用第一天的真实值。需要时用**滚动起点验证（Rolling-origin Validation）**模拟多次从过去预测未来的过程。[^time-validation]

![时间序列的划分与预测窗口：训练小时1至36、验证37至48、测试49至60，以24小时已知历史预测后6小时，允许使用预测时已观测的历史，禁止将未来目标送入输入](/assets/img/posts/01000002/01000002-004.svg)

_**图4｜时间窗口与预测时点。** **a.** 按时间划分训练、验证和测试区间。**b.** 蓝色输入窗口含24小时历史，橙色目标窗口含随后6小时，竖虚线为预测起点。起点36使用13–36小时预测37–42小时，起点48使用25–48小时预测49–54小时。**c.** 本例采用逐时获得观测的滚动评估，因此已观测的验证区间可以成为测试时的历史，未来真实目标不能进入输入。预处理统计量仍只在训练范围内拟合。_

## 八、音频任务：采样率、时间长度与监督对齐

音频数据常见于**自动语音识别（Automatic Speech Recognition，ASR）**和声音事件分类。预处理要先满足模型的采样率、通道和长度要求。[^audio]

### 1. 波形输入的基本步骤

1. 解码并检查文件，确认采样率、声道数、时长与是否有损坏。
2. 按任务统一声道，例如语音识别可能需要单声道，但空间声音定位不能随意丢弃声道信息。
3. **音频重采样（Audio Resampling）**到模型要求的采样率。例如将48千赫兹录音转换为16千赫兹，应真正转换波形，而不是只修改文件头。
4. 根据模型要求进行波形尺度处理或特征提取，避免把有意义的响度差异全部抹去。
5. 按时长分段、裁剪或填充，并保存真实长度及所需掩码。[^audio]

例如5秒、16千赫兹的单声道音频有约80000个采样点。若按2秒切段，完整片段各有32000个点，末尾剩余部分需要按明确规则保留、填充或舍弃。

### 2. 常见声学表示

- **短时傅里叶变换（Short-time Fourier Transform，STFT）**：对相邻短片段分析频率组成。例如观察一段警报声的主要频率如何随时间出现。
- **梅尔频谱（Mel Spectrogram）**：把频谱能量聚合到梅尔频带，形成时间与频带的二维表示。例如把环境声音片段转换为可输入分类模型的特征图。
- **梅尔频率倒谱系数（Mel-frequency Cepstral Coefficients，MFCC）**：进一步概括声学谱包络，常用于传统声音分析或分类。它不是所有预训练音频模型都要求的输入。[^audio-features]

有些模型直接接收波形，有些接收对数梅尔频谱。应遵循模型配置，不能先提取MFCC，再把它当成原始波形传给模型。

### 3. 标签、切片与增强

语音识别的文本必须与音频内容对齐。例如把10秒录音切成前5秒，不能仍把整段10秒的完整转写当成这个片段的标签。

**SpecAugment频谱增强（SpecAugment）**通过时间或频率遮挡等方式扰动声学特征。例如遮住一小段频带，让模型不完全依赖局部频率线索。添加噪声、改变速度等增强也必须保持标签合理，且不能污染验证和测试数据。[^specaugment]

同一长录音切出的片段通常应按源录音分组。若目标是识别新说话人的语音，还要按说话人划分，否则模型可能利用已见过的声音特征获得过于乐观的结果。

## 九、推荐与排序：历史、候选和负样本同样属于数据设计

推荐任务常把用户、物品及其交互转成模型输入。这里既有普通数值和文本预处理，也有特定的历史边界。[^recommender]

### 1. 标识映射与侧信息

把用户和物品**标识符（Identifier，ID）**映射为连续索引，供嵌入层查表。例如原始物品编号`10001、85042`可以映射为`1、2`，编号差值没有相似度含义。

可以同时处理价格、类别、标题等**侧信息（Side Information）**。例如价格做数值变换，物品类别做编码，标题使用文本表示。新用户或新物品没有历史记录时，需要约定未知标识与可用的侧信息。[^recommender]

### 2. 历史序列只包含当时已经发生的行为

例如用最近20次点击预测下一次点击：先按时间排序，截取目标事件之前的行为，不足20次时填充并给出掩码。当前要预测的那次点击，不能同时进入历史。

若任务模拟未来推荐，用户累计点击数、物品热度等聚合特征也必须只统计截至预测时的记录，而不是先用整个数据周期计算一次再回填。

### 3. 负样本不等于确定不喜欢

**负采样（Negative Sampling）**从候选物品中选择用于对比的记录。例如用户点击了A，可从当时存在且符合候选条件的其他物品中抽取B、C作为训练对比项。检索模型也可能使用同一批次中其他样本的物品作为对比候选。[^retrieval]

“没点击”可能意味着没看到，不必然意味着不喜欢。采样要符合任务假设，排除当前样本已知的正例，并检查重复物品造成的冲突。也不能因为离线数据最终包含了未来才发布的商品，就让它们出现在过去的候选集合中。

评估时要记录候选集合和负样本构造方式。在少量抽样候选中排序，与在完整物品库中检索，是不同的评估问题，分数不能脱离候选范围直接比较。[^retrieval]

## 十、训练、验证与部署保持一致

预处理不仅发生在训练前。上线部署、在线服务的每条输入，也需要进入同一个处理规则和特征空间。[^compose][^recommender]

建议随模型保存以下状态与约定：

| 保存内容 | 例子 | 避免的问题 |
| --- | --- | --- |
| 字段与单位 | `age`为年，`annual_spend`为元 | 列顺序或单位改变 |
| 拟合参数 | 训练均值、填补中位数、变换参数 | 线上重新估计出另一套坐标系 |
| 类别与词表映射 | 城市编码、分词器配置、用户ID表 | 同一个编号在两端含义不同 |
| 任务配置 | 图片尺寸、采样率、窗口长度、特殊标记 | 模型接收到不同结构的输入 |
| 版本与数据边界 | 数据快照、划分索引、依赖版本、随机种子 | 无法重建同一实验 |

还要检查**分布漂移（Distribution Shift）**：线上数据与训练数据的分布发生变化。例如新城市占比上升、缺失率增加、图像来自不同设备。监测到变化后，需要分析原因和性能影响，不能直接用当前线上数据静默覆盖缩放器或词表。[^monitoring]

可从下面的检查清单收尾：

- 输入是否包含预测时不可获得的信息？
- 同源样本、增强版本、同一病人或相邻窗口是否跨集合？
- 填补、缩放、词表、投影和特征选择是否只在训练数据拟合？
- 类别重采样和随机增强是否只作用于训练阶段？
- 新类别、缺失字段、空文本、短音频和不足历史是否有明确处理？
- 图像与框、文本与标签、音频与转写是否仍然对齐？
- 验证与测试是否使用真实场景下可获得的数据和候选？
- 模型与预处理状态是否一起保存，线上是否复用同一规则？

## 总结

数据预处理可以沿着三个问题展开：**数据是否可信，表示是否适合模型，评估边界是否成立。**

表格任务重点处理缺失、尺度、类别和特征关系。图像任务关注输入规格与几何标注。文本任务关注分词、长度和监督位置。时间序列必须服从预测时点。音频需要匹配采样率、声学表示和转写。推荐任务还要明确历史、候选与负样本的构造。

实际学习时，可以先建立“合理划分＋简单处理＋基础模型”的基线，再逐项增加方法，并用相同的验证协议比较。预处理的价值是让输入与任务相匹配，而不是把技术清单全部执行一遍。

## 配图说明

图1–4为原创教学示意图，不使用真实样本、研究结果或软件截图。图2使用程序绘制的汽车场景，图3的中文是示例输入，标识和标签来自明确给出的玩具词表，不对应某个实际预训练模型。其余图内说明采用英文。

[配图生成脚本](/assets/files/01000002/01000002-001.py)使用Python标准库，已在Python 3.14.7中运行，并检查边界框翻转、输入与标签长度和时间窗口边界。复现时，在仓库根目录执行`python assets/files/01000002/01000002-001.py`，会重新生成本文图片目录中的4张SVG并打印示例坐标与序列。已有人工修改应先备份。图稿已用Inkscape 1.4.4渲染并查看。

## 参考资料

以下以官方文档、原始论文和原作者材料为主。API细节应以实际安装版本为准。

[^preprocessing]: scikit-learn. [Preprocessing data](https://scikit-learn.org/stable/modules/preprocessing.html).
[^pitfalls]: scikit-learn. [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html).
[^validation]: scikit-learn. [Cross-validation: evaluating estimator performance](https://scikit-learn.org/stable/modules/cross_validation.html).
[^hyperparameters]: scikit-learn. [Tuning the hyper-parameters of an estimator](https://scikit-learn.org/stable/modules/grid_search.html).
[^threshold]: scikit-learn. [Tuning the decision threshold for class prediction](https://scikit-learn.org/stable/modules/classification_threshold.html).
[^compose]: scikit-learn. [Pipelines and composite estimators](https://scikit-learn.org/stable/modules/compose.html).
[^imputation]: scikit-learn. [Imputation of missing values](https://scikit-learn.org/stable/modules/impute.html).
[^standard-scaler]: scikit-learn. [StandardScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html).
[^robust-scaler]: scikit-learn. [RobustScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.RobustScaler.html).
[^normalizer]: scikit-learn. [Normalizer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html).
[^scaling-example]: scikit-learn. [Importance of Feature Scaling](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_scaling_importance.html).
[^power]: scikit-learn. [PowerTransformer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PowerTransformer.html).
[^boxplot]: NIST/SEMATECH. [e-Handbook of Statistical Methods: Box Plot](https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm).
[^transform-bias]: Hyndman, R. J., & Athanasopoulos, G. [Forecasting: Principles and Practice, 3rd edition: Transformations and adjustments](https://otexts.com/fpp3/ftransformations.html).
[^target-transform]: scikit-learn. [TransformedTargetRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.compose.TransformedTargetRegressor.html).
[^quantile]: scikit-learn. [QuantileTransformer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.QuantileTransformer.html).
[^binning]: scikit-learn. [KBinsDiscretizer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KBinsDiscretizer.html).
[^clustering]: scikit-learn. [Clustering](https://scikit-learn.org/stable/modules/clustering.html).
[^outlier-detection]: scikit-learn. [Novelty and Outlier Detection](https://scikit-learn.org/stable/modules/outlier_detection.html).
[^one-hot]: scikit-learn. [OneHotEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html).
[^target-encoder]: scikit-learn. [TargetEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html).
[^oversampling]: imbalanced-learn. [Over-sampling](https://imbalanced-learn.org/stable/over_sampling.html).
[^under-sampling]: imbalanced-learn. [Under-sampling](https://imbalanced-learn.org/stable/under_sampling.html).
[^class-weight]: scikit-learn. [compute_class_weight](https://scikit-learn.org/stable/modules/generated/sklearn.utils.class_weight.compute_class_weight.html).
[^sampling-pitfalls]: imbalanced-learn. [Common pitfalls and recommended practices](https://imbalanced-learn.org/stable/common_pitfalls.html).
[^feature-selection]: scikit-learn. [Feature selection](https://scikit-learn.org/stable/modules/feature_selection.html).
[^decomposition]: scikit-learn. [Decomposing signals in components](https://scikit-learn.org/stable/modules/decomposition.html).
[^vision]: Torchvision. [Transforming images, videos, boxes and more](https://docs.pytorch.org/vision/stable/transforms.html).
[^vision-weights]: Torchvision. [Using the pre-trained models](https://docs.pytorch.org/vision/stable/models.html#using-the-pre-trained-models).
[^detection-transforms]: Torchvision. [Transforms v2: End-to-end object detection/segmentation example](https://docs.pytorch.org/vision/stable/auto_examples/transforms/plot_transforms_e2e.html).
[^text-features]: scikit-learn. [Feature extraction: Text feature extraction](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction).
[^tokenizer]: Hugging Face Transformers. [Tokenizers](https://huggingface.co/docs/transformers/main_classes/tokenizer).
[^padding]: Hugging Face Transformers. [Padding and truncation](https://huggingface.co/docs/transformers/main/pad_truncation).
[^token-classification]: Hugging Face Transformers. [Token classification](https://huggingface.co/docs/transformers/tasks/token_classification).
[^language-modeling]: Hugging Face Transformers. [Causal language modeling](https://huggingface.co/docs/transformers/tasks/language_modeling).
[^sft]: Hugging Face TRL. [SFT Trainer](https://huggingface.co/docs/trl/sft_trainer).
[^time-series]: TensorFlow. [Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series).
[^time-validation]: Hyndman, R. J., & Athanasopoulos, G. [Forecasting: Principles and Practice, 3rd edition: Time series cross-validation](https://otexts.com/fpp3/tscv.html).
[^audio]: Hugging Face Audio Course. [Preprocessing an audio dataset](https://huggingface.co/learn/audio-course/en/chapter1/preprocessing).
[^audio-features]: librosa. [Feature extraction](https://librosa.org/doc/0.11.0/feature.html).
[^specaugment]: Park, D. S., et al. (2019). [SpecAugment: A Simple Data Augmentation Method for Automatic Speech Recognition](https://arxiv.org/abs/1904.08779).
[^recommender]: TensorFlow Recommenders. [Using side features: feature preprocessing](https://www.tensorflow.org/recommenders/examples/featurization).
[^retrieval]: TensorFlow Recommenders. [Recommending movies: retrieval](https://www.tensorflow.org/recommenders/examples/basic_retrieval).
[^monitoring]: Google Developers. [Machine Learning Crash Course: Monitoring pipelines](https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring).
