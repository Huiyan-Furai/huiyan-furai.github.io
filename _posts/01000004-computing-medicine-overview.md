---
lang: zh-CN
translation_key: "01000004"
title: 计算机+医学交叉领域总览
date: 2026-11-29 00:00:00 +0800
categories: [学习笔记, 医工交叉]
tags: [医学人工智能, 生物医学信息学, 生物信息学, 医学影像, 脑机接口]
description: 从发展历史、主要方向和里程碑技术出发，梳理计算机与医学交叉领域的技术体系、代表性突破、重难点、中外发展差异及重点院校。
toc: true
---

计算机与医学的交叉，是利用计算、数据、软件、控制和智能系统，研究生命过程并改进疾病预防、诊断、治疗与康复。它既包括医院里的信息系统和影像算法，也包括实验室里的基因分析、蛋白质建模，以及直接作用于患者的医疗设备。[^bmi][^hopkins]

对计算机背景的读者而言，可以围绕三个问题建立概念地图：**计算机在医学链条的哪个位置发挥作用？技术已经验证到什么程度？哪些问题仍需要医学、工程和临床研究共同解决？**

本文资料核对日期为**2026年11月29日**。以下选取具有代表性的历史节点、研究和机构，也不作为任何排名。突破按所引研究或监管文件对应的时间和范围介绍。本文用于领域学习，不提供疾病诊疗或建议。

## 一、领域边界与基本分工

“计算机+医学”没有统一的单一专业名称。实际研究分散在计算机、医学、生物学、生物医学工程、统计学和公共卫生等院系。常见入口可以按研究对象区分。[^bmi][^harvard]

| 入口 | 主要研究对象 | 具体例子 |
| --- | --- | --- |
| 生物医学信息学（Biomedical Informatics） | 从分子到人群的生物医学数据、信息与知识 | 将病历、检验和研究证据组织成临床可使用的信息 |
| 生物信息学（Bioinformatics）与计算生物学（Computational Biology） | 基因、蛋白质、细胞及其相互作用 | 分析肿瘤中的基因变化，预测蛋白质结构 |
| 医学图像计算（Medical Image Computing） | 医学成像、图像分析与定量测量 | 从断层图像中勾画肿瘤，比较治疗前后的体积 |
| 临床信息学（Clinical Informatics） | 诊疗流程中的信息获取与决策支持 | 汇总患者检查结果，提示需要复核的风险 |
| 计算医学（Computational Medicine） | 疾病过程及个体化预测的数学、统计和计算模型 | 建立患者特异的心脏模型，研究异常电活动 |
| 生物医学工程（Biomedical Engineering，BME）中的计算方向 | 设备、信号、控制和人体之间的连接 | 胰岛素输注控制、手术导航、神经信号解码 |

上述边界存在重叠。例如，一个脑卒中项目可能同时涉及影像分析、病历处理、治疗建议和临床试验。区分方向的目的，是明确自己要解决的问题，而不是给项目贴上唯一标签。[^golden]

还应区分两种目标：

- **研究生命和疾病。** 例如，找出哪些基因可能参与一种疾病，提出后续实验需要检验的假设。
- **改变医疗服务。** 例如，帮助医生更早识别风险，缩短操作时间，或者减少治疗后的不良事件。

两者可以衔接，但证明一种生物学预测有价值，与证明一个系统能改善患者结局，需要不同证据。[^af-two][^decide]

跨尺度的计算任务与验证关系如图1所示。

![分子、细胞、器官、患者和人群分别对应结构预测、组学分析、医学影像、临床决策支持和公共卫生分析，计算结果形成研究假设，经实验与临床验证后才可在限定范围内影响诊疗](/assets/img/posts/01000004/01000004-001.svg)

_**图1｜跨尺度的计算医学链条。** 五种尺度对应不同的计算任务，图标和间距不表示真实尺度。虚线箭头概括计算分析产生研究假设，实线箭头表示假设还需要经过与任务相适应的实验和临床验证，才能在明确的适用范围内支持诊疗。各尺度存在交叉，图示不是数据输入后直接得到治疗方案的流程。_

## 二、发展历史：从记录与计算到预测与干预

这个领域不是在深度学习出现后才开始的。历史上至少有几条并行发展的路线：医疗信息管理、计算成像、知识推理、生命科学计算，以及设备控制。下面选取能体现这些路线的节点。

| 时期或年份 | 代表节点 | 形成的能力与历史意义 |
| --- | --- | --- |
| 1959年 | Ledley与Lusted发表医学诊断推理研究 | 用逻辑、概率和价值理论分析诊断推理，为计算机辅助诊断提供早期形式化思路。[^ledley] |
| 20世纪六七十年代 | 医学计算与医工交叉逐步形成研究、教学平台 | 计算机开始被系统地用于医学问题。1970年成立的哈佛—麻省理工健康科学与技术（Health Sciences and Technology，HST）项目，是长期组织跨学科培养的代表之一。[^hst][^history] |
| 20世纪70年代 | MYCIN等专家系统 | 将感染性疾病诊疗知识写成规则，用于推理和治疗建议，代表知识驱动的早期医学人工智能。[^mycin] |
| 20世纪70年代及以后 | 计算机断层成像与磁共振成像发展 | 从测量信号重建人体内部图像。前者的发展获1979年诺贝尔生理学或医学奖，后者的关键发现获2003年该奖。获奖年份不是技术首次出现的年份。[^imaging-history] |
| 1990—2003年 | 人类基因组计划 | 将大规模测序、数据共享和序列计算结合起来。2003年完成的是当时技术条件下基本完整的参考序列，仍存在缺口。[^hgp] |
| 2015年 | U-Net提出 | 用编码与解码结构及跨层连接完成生物医学图像分割，成为后续许多医学影像方法的基础。[^unet] |
| 2016年 | 混合闭环胰岛素系统获美国监管批准 | 将持续监测、控制算法和输注设备组成治疗闭环。这里的关键不在于是否使用深度学习，而在于可靠的感知与反馈控制。[^pancreas] |
| 2018年 | IDx-DR获得美国上市授权 | 针对限定人群和眼底图像，自动判断是否存在超过轻度的糖尿病视网膜病变，展示专病自主筛查的监管路径。[^retina] |
| 2020—2021年 | AlphaFold 2在结构预测评估中取得突破，随后发表论文 | 显著提升从氨基酸序列预测蛋白质三维结构的能力。2020年是关键评估节点，2021年是论文发表年份。[^af-two] |
| 2023—2025年 | 脑脊接口、医学基础模型和AI辅助药物研发出现代表性进展 | 研究从单一识别任务扩展到多模态交互、分子相互作用预测和人体试验，但成熟度因任务而异。[^bsi][^af-three][^rentosertib][^amie] |
| 2026年 | 临床结局研究与限定用途器械转化继续推进 | 例如中国卒中决策支持的整群随机试验发表，以及植入式脑机接口手部运动功能代偿系统获批。它们体现的是不同类型的临床证据与产品进展。[^golden][^neo] |

这条历史线索表明，计算机的角色逐渐从**记录信息和辅助计算**，扩展到**识别模式、生成假设、支持决策和实施受控干预**。各阶段并没有相互取代：规则、统计模型、物理模型和学习算法仍可以在同一个系统里协同工作。[^history][^hopkins]

## 三、主要方向与热门问题

这里的“热门”指近年代表性论文和研究平台持续关注的问题，不是依据投资额或论文数量得到的热度排名。

### 1. 医学影像与计算病理

**医学影像（Medical Imaging）**包括计算机断层成像（Computed Tomography，CT）、磁共振成像（Magnetic Resonance Imaging，MRI）、超声等。**计算病理（Computational Pathology）**主要通过计算方法分析数字化病理切片，例如观察肿瘤组织的形态与分布。它们分别从不同尺度提供疾病信息。[^jhu-imaging][^gigapath]

常见任务包括：

- **图像重建（Image Reconstruction）：**由设备采集的信号恢复图像。例如，在MRI中利用采集信号和成像模型重建人体断层图像。
- **图像分割（Image Segmentation）：**确定某个结构占据哪些像素或体素。例如，勾画肝脏与肿瘤边界，辅助后续测量和治疗规划。
- **图像配准（Image Registration）：**把不同时间或不同成像方式的图像对齐。例如，比较患者治疗前后同一病灶的位置与变化。
- **检测与分类（Detection and Classification）：**找出可疑病灶并判断其类型。例如，在平扫CT中定位需要进一步检查的胰腺异常。[^jhu-imaging][^unet][^panda]

近年的重要路线是**基础模型（Foundation Model）**：先在较广泛的数据上学习表示，再适配具体任务。MedSAM研究可提示的医学图像分割，Prov-GigaPath研究整张病理切片的表示学习。这类模型希望减少每遇到一种器官或疾病就从零开发模型的负担，但其研究表现不能直接证明所有医院和病种都适用。[^medsam][^gigapath]

### 2. 电子健康记录与临床决策支持

**电子健康记录（Electronic Health Record，EHR）**组织患者的诊疗信息，例如既往病史、检验、用药和随访。**临床决策支持系统（Clinical Decision Support System，CDSS）**利用这些信息及医学知识，为医务人员提供与当前诊疗有关的提示。[^bmi][^golden]

例如，系统可以汇总卒中患者的影像、病因分类和治疗信息，提示需要考虑的循证治疗措施。研究目标不只是“预测准确”，还包括医生是否会采纳建议、建议是否及时，以及整个流程是否减少不良结局。[^golden]

**大语言模型（Large Language Model，LLM）**使病历摘要、医学文本问答和对话式信息采集受到关注。**自然语言处理（Natural Language Processing，NLP）**则是更宽的技术领域，例如从病历中提取疾病、药物和时间关系，不必全部依赖LLM。例如，医学对话系统AMIE（Articulate Medical Intelligence Explorer，可译为“医学智能探索者”）展示了诊断对话潜力，但模拟问诊、真实门诊和自主诊疗是不同场景。[^harvard][^amie][^amie-management]

### 3. 生物信息学、单细胞与空间组学

**组学（Omics）**通过较大规模的测量研究一类生物分子，例如基因组、转录组和蛋白质组。**单细胞分析（Single-cell Analysis）**区分单个细胞，而不是只看大量细胞混合后的平均值。例如，分析同一肿瘤中不同细胞群的基因表达，可以观察其差异。scGPT是将大规模预训练用于单细胞分析的代表性研究。[^scgpt]

**空间组学（Spatial Omics）**进一步保留分子信息在组织中的位置。例如，研究免疫细胞是否聚集在肿瘤边缘，位置关系可能为实验提供线索。复旦等机构已将单细胞、空间组学及多模态脑疾病研究列入研究方向。[^fudan]

更前沿的问题是**扰动响应预测（Perturbation Response Prediction）**：如果抑制某个基因或加入某种药物，细胞会发生什么变化？例如，预测一种基因干预后哪些基因表达发生改变，再通过实验核对。所谓**虚拟细胞（Virtual Cell）**研究，部分正围绕这样的可检验问题展开，不等于已经完整模拟了一个活细胞。[^scgpt][^virtual-cell]

### 4. 蛋白质建模与药物研发

这条路线试图回答两个相互关联的问题：生命分子的结构和作用是什么，以及能否据此找到可用的治疗手段。

例如，先预测某个蛋白质的三维结构，再研究它与候选小分子的相互作用，为化合物设计和实验筛选提供依据。AlphaFold 2主要推动蛋白质结构预测，AlphaFold 3将建模范围扩展到包含蛋白质、核酸、小分子等的复合体系。[^af-two][^af-three]

药物研发还需要检验候选物能否在人体内到达作用位置、是否具有毒性，以及是否真正改善疾病。2025年发表的rentosertib研究，将AI参与的靶点发现和分子设计推进到随机Ⅱa期人体试验，是转化链条上的一个代表节点。它不能单独证明AI研发的所有药物更安全或更容易成功。[^rentosertib]

### 5. 手术导航、医疗机器人与康复

**计算机辅助手术（Computer-assisted Surgery）**将图像、定位、规划与执行联系起来。例如，把术前图像与术中观察对齐，帮助医生确认器械和目标组织的位置。医疗机器人则可以承担器械操作或康复训练等任务。[^jhu-imaging][^jhu-cs]

这里要区分**医生操控的机器人、具有部分自动化功能的系统，以及研究中的自主操作系统**。设备被称为“手术机器人”，并不意味着它能够独立决定患者是否需要手术，或者处理全部突发情况。对计算机研究者而言，关键问题包括感知误差、组织变形、人机交互和安全控制。[^intervention][^jhu-cs]

### 6. 脑机接口与神经工程

**脑机接口（Brain–Computer Interface，BCI）**通过记录和解析脑活动，让神经系统与外部设备交换信息。例如，解码运动意图后控制辅助设备，帮助运动功能障碍患者完成特定动作。[^bsi][^neo]

它不是单纯的分类算法问题。信号采集、植入材料、无线供能、实时解码、设备控制和康复训练，都可能影响系统效果。2023年的脑脊接口研究把运动意图解码与脊髓刺激连接起来。中国2026年获批的相关产品则针对限定的颈段脊髓损伤患者，通过气动手套辅助抓握功能代偿。两者的任务和证据类型不同，不能直接用一个指标比较。[^bsi][^neo]

### 7. 慢病管理、可穿戴监测与闭环治疗

这类系统关注患者离开医院后的持续状态。例如，通过传感器监测血糖，再由控制算法调节胰岛素输注，形成“测量—决策—干预—再次测量”的反馈环。2016年获美国批准的混合闭环系统是重要里程碑，但仍需要用户提供部分进餐等信息。[^pancreas][^pancreas-nih]

这里的计算挑战不仅是识别一次异常，还包括传感器误差、药物作用延迟、个体差异和设备失效时的安全处理。闭环治疗说明，计算机医学既包括AI，也包括控制理论和可靠的软件、硬件工程。[^pancreas-nih]

### 8. 医疗数据基础设施与公共卫生

数据能否被可靠地组织、交换和长期使用，是上述方向的共同基础。例如，同一个人的检查记录散落在不同系统中，分析前需要解决身份匹配、单位、术语与时间等问题。[^bmi][^fhir]

**快速医疗互操作资源（Fast Healthcare Interoperability Resources，FHIR）**是一套医疗信息交换标准。例如，将患者、检验结果等表示为结构化资源，便于系统间交换。它提供交换框架，但不能自动修正原始记录错误或消除本地语义差异。[^fhir]

在更大尺度上，长期人群队列可以连接生活方式、环境、遗传与疾病结局。例如，中国慢性病前瞻性研究和英国生物样本库，都为风险因素与疾病研究提供持续积累的数据。数据资源的价值包括随访、治理和复用机制，而不只是记录数量。[^ckb][^ukb]

## 四、现有技术：数据到应用的完整链条

把“使用了什么模型”放回完整流程，才能判断技术真正解决了哪一部分问题。[^gmlp]

### 1. 数据整理与问题定义

先明确使用时点、目标人群、输入和输出。例如，“入院时预测未来24小时的风险”，就不能使用24小时后才产生的检查结果。数据处理还包括去标识化、质量核查、单位统一，以及建立合适的训练和评估划分。[^mimic][^tripod]

**数据泄漏（Data Leakage）**指训练或评估过程中使用了实际预测时不应获得的信息。例如，同一患者相邻的影像切片分别进入训练集和测试集，可能让模型表现得比面对新患者时更好。医学任务应按实际用途考虑患者、时间和医院层面的隔离。[^tripod][^gmlp]

### 2. 统计模型与学习模型

不同方法可以承担不同环节，模型复杂度应服务于问题。

| 方法 | 核心作用 | 医学例子与限制 |
| --- | --- | --- |
| 统计预测模型与树模型 | 从已有变量估计风险或结果 | 依据生命体征和检验建立风险模型。模型版本和本地适配会影响外部表现，不能只看内部评估。[^sepsis-new] |
| 卷积神经网络（Convolutional Neural Network，CNN） | 学习图像中的局部及层级特征 | U-Net用编码、解码与跳跃连接恢复像素级分割结果，例如细胞边界。[^unet] |
| Transformer与预训练 | 学习数据元素间的关系，形成可复用表示 | scGPT将基因表达用于单细胞任务，病理模型将图像块组织成切片级表示。模型仍受训练数据和任务分布限制。[^scgpt][^gigapath] |
| 扩散模型（Diffusion Model） | 通过逐步去噪等过程生成或细化结果 | AlphaFold 3利用扩散架构预测复合物结构。生成合理的结构，不代表已验证实际生物学作用。[^af-three] |
| 生理机制模型（Physiological Model） | 用生理、物理关系描述系统行为 | 心脏模型可描述电活动或血流。例如，改变模型参数研究患者特异的异常活动，仍需核对模型假设和真实测量。[^heart-twin] |

实际效果还取决于预处理、训练配置和后处理。nnU-Net的重要启示是：将这些环节系统地配置好，本身就能显著改善医学图像分割，不必把每次进步都归因于更复杂的网络。其正式卷期为2021年，论文于2020年12月在线发表。[^nnunet]

### 3. 多模态融合与检索增强

**多模态融合（Multimodal Fusion）**将不同类型的信息联合起来。例如，同一个患者的图像、病理、基因和病历可以描述疾病的不同侧面。难点是这些信息未必同时存在，也未必来自同一时间，模型需要面对缺失和冲突。[^gigapath][^amie-management]

**检索增强生成（Retrieval-Augmented Generation，RAG）**在生成回答时引入检索到的资料。例如，先找出与问题相关的临床指南条目，再生成可追溯的说明。2026年的AMIE研究将检索和结构化推理用于多次就诊的疾病管理评估。检索到文献不意味着回答必然正确，还需要核对版本、适用人群以及引用是否真正支持结论。[^amie-management][^who-lmm]

### 4. 联合建模、部署与持续监测

**联邦学习（Federated Learning，FL）**让多个机构在不集中交换原始数据的条件下协作训练。例如，EXAM研究利用20家机构的数据开展模型协作，预测患者后续氧疗需求。它解决的是一部分协作问题，不会自动解决数据授权、机构差异和全部安全风险。[^federated][^who-ethics]

部署后还要持续检查数据输入、模型版本、使用行为和效果。例如，医院更换设备或检查流程后，需要观察模型是否发生性能变化，并保留暂停使用、人工接管和回退的能力。医学系统的交付终点不是训练结束，而是可追踪的实际运行。[^gmlp][^future-ai]

## 五、代表性突破及其证据边界

可以把“突破”分成三类：**方法能力提升、临床研究取得结果，以及产品获得限定用途的监管授权**。三者都重要，但相互之间不能直接替代。

### 1. AlphaFold：扩大生命分子建模能力

AlphaFold 2在蛋白质结构预测中取得显著进步。2024年发表的AlphaFold 3进一步研究多类生物分子共同形成的复合物，例如蛋白质与小分子的结合结构。其意义在于扩大可计算的结构问题范围，为实验和药物研究提供候选解释。[^af-two][^af-three]

**证据边界：**预测结构不等于完整模拟蛋白质在细胞内的动态行为，也不等于证明某种结合会产生临床疗效。结构模型需要结合置信度、实验条件和后续验证使用。[^af-two][^af-three]

### 2. 乳腺筛查：从离线读片走向随机研究

瑞典**人工智能乳腺X线摄影筛查试验（Mammography Screening with Artificial Intelligence，MASAI）**将AI支持筛查与常规双人阅片比较。2025年论文报告筛查表现和工作量，2026年论文进一步报告间期癌、敏感度（Sensitivity）和特异度（Specificity）。其中，**间期癌（Interval Cancer）**指两轮筛查之间等规定时间窗内发现、而先前筛查未检出的癌症。[^masai-screen][^masai-interval]

2026年论文报告，AI支持组的敏感度为80.5%，对照组为73.8%，两组特异度均为98.5%。间期癌率满足研究预设的非劣效标准，这不等于证明它显著降低了间期癌率。[^masai-interval]

这类研究的重要性，是把模型放入筛查流程并进行随访，而不是只在历史图像上比较分数。**证据边界：**筛查表现和工作量的改善，不能直接写成已经证实降低乳腺癌死亡率。[^masai-interval]

### 3. 中国卒中研究：直接考察患者结局

**GOLDEN BRIDGE II**是在中国开展的整群随机试验（Cluster-randomized Trial），最终纳入77家医院的21,603名急性缺血性卒中患者，正式论文发表于2026年3月。干预包括AI辅助影像分析、卒中病因分类和循证治疗建议组成的CDSS。[^golden]

论文报告，3个月新发复合血管事件发生比例为干预组2.9%、对照组3.9%，调整后危险比为0.74，95%置信区间（Confidence Interval，CI）为0.58—0.93。**危险比（Hazard Ratio，HR）**描述随访过程中两组事件瞬时发生风险的相对关系，不应与发生比例直接相减混用。[^golden]

**证据边界：**这支持研究所测试的整套决策支持流程，不能把结果全部归因于其中某个模型。研究也没有在所报告的残疾和全因死亡结局上发现统计学显著差异，不能据此声称所有患者结局都改善。[^golden]

### 4. AI参与的新药：进入早期人体疗效探索

2025年《Nature Medicine》发表rentosertib的随机、双盲、安慰剂对照Ⅱa期试验。研究针对特发性肺纤维化（Idiopathic Pulmonary Fibrosis，IPF），纳入71名患者，治疗期为12周，主要终点关注安全性，同时探索肺功能变化。[^rentosertib]

其意义是，AI参与发现和设计的候选药物经过了人体研究检验。**证据边界：**样本量和随访时间有限，存在不良事件与退出治疗，肺功能信号需要后续研究确认。该论文不是上市许可，也不是长期生存获益的证明。[^rentosertib]

### 5. 神经接口：研究性功能恢复与限定用途上市

2023年的脑脊接口（Brain–Spine Interface，BSI）论文，报告一名慢性脊髓损伤参与者借助脑信号解码和脊髓刺激改善站立与步行控制。这是研究性概念验证，不能据单个参与者推断普遍疗效。[^bsi]

2026年3月13日，中国国家药品监督管理局发布公告，宣布批准“植入式脑机接口手部运动功能代偿系统”的注册申请。该产品通过气动手套辅助特定颈段脊髓损伤患者完成抓握，具有明确的人群和病情条件。[^neo]

**证据边界：**手部抓握代偿、步行控制与自然神经功能恢复，不是同一个终点。一个限定用途产品获批，也不意味着脑机接口已适用于所有瘫痪患者或所有功能障碍。[^neo][^bsi]

### 6. 医学对话与虚拟细胞：能力扩展仍需真实环境检验

2025年的AMIE论文使用患者扮演者开展文本问诊比较。2026年的后续研究扩展到多次就诊的管理推理，但仍采用模拟临床考核场景。它们说明对话系统可以被系统地训练和评估，不能据此直接推断自主接诊的安全性。[^amie][^amie-management]

虚拟细胞方向同样需要避免把愿景当成已实现的能力。Arc Institute在2026年挑战赛总结中指出，模型对细胞类型特异性扰动响应的预测仍有明显不足。该结果来自特定任务和评估设计，不代表全部细胞模型，但说明高分与完整理解细胞机制之间仍有距离。[^virtual-cell]

## 六、重难点：医学问题为什么不能只靠模型分数解决

### 1. 数据不是为机器学习天然准备的

医疗记录首先服务于诊疗，并不天然形成无偏、完整的科研数据。某项检查没有记录，可能是未做、无需做、外院已做，或系统未保存。这些情形的含义不同。整理数据时需要解释记录产生的流程，而不是简单把空值补成同一个数字。[^bmi][^mimic]

标签也未必等于真实疾病状态。例如，“没有癌症诊断记录”不必然等于经过充分随访确认没有癌症。PANDA研究对初始诊断和随访后的诊断作了区分，说明参考标准和观察窗口会影响模型评估。[^panda]

### 2. 跨医院、设备、时间和人群的泛化

**分布偏移（Distribution Shift）**指部署数据与开发数据的分布发生变化。例如，更换扫描设备、改变检查指征，或从大医院转到基层机构，都可能改变模型面对的问题。[^future-ai][^tripod]

2021年对旧版Epic脓毒症模型的外部验证，发现其区分能力和校准存在问题。2026年又有针对更新版本的多中心前瞻性验证。阅读时既要认识外部评估的重要性，也不能把旧版本的结论直接套到所有新版本上。[^sepsis-old][^sepsis-new]

**校准（Calibration）**关注预测概率与实际发生比例是否相符。例如，被预测为约10%风险的一组患者，长期来看是否确实约有10%出现对应事件。它回答的问题，与模型能否把高风险患者排在前面不同。[^sepsis-old][^sepsis-new]

### 3. 低患病率下的假阳性

**敏感度（Sensitivity）**是患病者中被检出的比例，**特异度（Specificity）**是未患病者中被正确判断为阴性的比例。它们与一个阳性结果实际上有多大概率对应疾病，并不是同一件事。[^masai-interval][^retina]

下面是**假设性算例，不对应任何实际产品**：

- 筛查10,000人，假定患病率为1%，则有100名患者、9,900名未患病者。
- 若敏感度为90%，会检出90名患者，漏掉10名。
- 若特异度为95%，会出现495名假阳性。
- 阳性者共585人，其中真正患病者90人，阳性预测值约为15.4%。

**阳性预测值（Positive Predictive Value，PPV）**是阳性结果中真正患病的比例。这个算例说明，即使两项性能指标看起来不错，低患病率下仍可能产生大量后续复查。评估筛查工具，需要一起考虑漏诊、假阳性、侵入性检查和过度诊断等后果。[^retina][^panda]

图2把这一算例中的四类筛查结果分开，并展示阳性结果的构成。

![假设筛查一万人，其中一百人患病，得到九十名真阳性、十名假阴性、四百九十五名假阳性和九千四百零五名真阴性，五百八十五个阳性结果中真正患病者约占百分之十五点四](/assets/img/posts/01000004/01000004-002.svg)

_**图2｜低患病率下的阳性结果构成。** 该假设性算例采用1%的患病率、90%的敏感度和95%的特异度，不对应任何实际产品。蓝色圆形标出真阳性，斜线矩形标出假阳性，底部条形长度按这两类人数成比例绘制。分支的位置、图标和大小不编码人数。PPV为阳性预测值。_

### 4. 从相关性走向治疗决策

**因果推断（Causal Inference）**关注干预会造成什么变化。例如，观察到接受某药的患者病情更重，并不能直接断言药物导致病情恶化，因为本来就可能是更重的患者更容易接受该药。这是用于理解问题的假设情境，不是某种药物的研究结论。

因此，“谁未来风险更高”和“给谁采用哪种治疗能改善结果”是不同任务。治疗建议需要处理治疗选择、比较组和混杂等问题，适合时应通过随机研究检验。AI系统干预和药物干预需要各自适用的试验设计，不能仅依据观察数据中的风险排序作治疗判断。[^consort-ai][^rentosertib]

### 5. 幻觉、解释与安全边界

**幻觉（Hallucination）**是模型生成看似合理、却不符合事实或给定材料的内容。例如，病历摘要添加患者从未使用的药物，或生成不存在的文献。医学系统还可能遗漏否定信息、剂量、过敏史和时间条件。[^who-lmm]

解释也要区分层次。例如，一张热力图可以提示模型关注的区域，但不能单独证明它识别了真正的致病机制。可靠系统需要能核查的信息来源、明确的适用范围，以及不确定时转交人工处理的路径。[^who-lmm][^decide]

### 6. 从“模型更强”到“流程更好”

一个模型即使检出更多可疑病例，也可能增加医生复核负担。需要评估通知是否及时、医生是否理解、是否产生过度依赖，以及误报会不会造成警报疲劳。DECIDE-AI强调早期真实临床环境中的人因和工作流评估，它是报告指南，不是通过清单就能自动获得临床有效性的认证。[^decide]

可以把验证路径理解为：**开发与内部评估—外部和时间验证—前瞻性观察—适合场景的干预研究—运行监测**。这不是所有产品必须逐项照搬的统一审批流程，而是理解不同证据分别回答什么问题的框架。[^tripod][^consort-ai][^gmlp]

图3将不同验证环节与各自回答的问题对应起来。

![内部评估、外部与时间验证、前瞻性观察、干预研究和运行监测分别回答模型表现、泛化、工作流适配、患者获益及长期安全问题，运行监测的反馈返回评估环节](/assets/img/posts/01000004/01000004-003.svg)

_**图3｜从模型评估到运行监测的证据框架。** 实线箭头组织主要验证环节，虚线回路表示运行中发现的问题应反馈至评估和更新。各环节回答不同问题，不能用内部模型分数替代临床获益证据。图示用于理解证据，不是所有产品必须依次完成的统一审批流程。_

### 7. 隐私、监管与长期维护

医疗数据包含高度敏感的信息。去掉姓名并不自动解决再识别、越权访问和二次使用的问题。世界卫生组织的相关指导强调，技术开发需要与伦理审查、数据治理、患者权益和责任机制结合。[^who-ethics][^who-research]

产品监管关注具体用途和风险。美国食品药品监督管理局（Food and Drug Administration，FDA）的AI器械名单，不能被理解为全部医疗AI应用名录。不同器械可能通过不同授权路径，同一产品的更新也可能产生多条记录，因此不能把记录数量直接当作独立产品数或国家实力排名。[^fda-list][^fda-taxonomy]

在中国，国家药监局医疗器械技术审评中心于2022年发布人工智能医疗器械注册审查指导原则。正式开发时还需要核对具体产品适用的现行要求。算法备案、研究论文发表和医疗器械注册，属于不同事项，不能相互代替。[^nmpa-guidance][^neo]

## 七、中国与国外：差距应按能力和方向拆开看

“中国落后国外几年”并不是适合这个领域的概括。美国、英国、欧洲其他国家和新加坡也各有研究结构，不能视为单一整体。以下依据代表性成果和公开平台比较，不是覆盖所有国家、企业和实验室的统计研究。

### 1. 中国已经有哪些可验证的能力

- **影像算法与临床问题结合。** PANDA由中国团队与临床机构合作，研究平扫CT上的胰腺病变检测，并进行了多中心和连续病例评估。这证明具体任务上的研发能力，不等于已证实适合全民筛查。[^panda]
- **组织较大规模临床研究。** GOLDEN BRIDGE II将决策支持放入77家医院，以患者后续血管事件作为主要结局。它说明中国能够开展超越离线模型分数的验证。[^golden]
- **限定用途的器械转化。** 2026年植入式脑机接口手部运动功能代偿系统获批，体现了技术、制造、临床研究和审评的协同。它不支持把所有BCI子方向概括为领先。[^neo]
- **长期队列与国际合作。** 中国慢性病前瞻性研究积累超过51万名参与者的数据，并与英国机构长期合作。这也说明，“中国缺乏大规模医学研究资源”并不准确。[^ckb]

### 2. 国际代表性体系提供了哪些参照

| 比较维度 | 可核实的参照与差异 | 对中国发展和研究者的启示 |
| --- | --- | --- |
| 原创方法与可复用工具 | U-Net、nnU-Net和AlphaFold等分别形成可被许多研究复用的方法或工具，它们来自不同国家和机构。个别中国任务成果与这些通用贡献，不宜直接作数量或层级等同。[^unet][^nnunet][^af-two] | 既研究具体临床问题，也重视能跨任务复用、持续维护的方法和工具。 |
| 数据资源的组织与复用 | MIMIC提供受控访问的数据、文档与使用规范，英国生物样本库形成长期多模态队列，中国也有CKB等资源。资源分别回答不同问题，不能只比样本数。[^mimic][^ukb][^ckb] | 比较标准化、长期随访、申请机制和可复现性，而不是把“医院病例多”直接视为可用数据优势。 |
| 临床效果验证 | 瑞典MASAI关注筛查流程与随访，中国GOLDEN BRIDGE II关注卒中决策支持与血管事件。两者都证明真实环境研究可以推进，但不支持推出国家间统一的临床领先顺序。[^masai-interval][^golden] | 具体比较病种、主要终点、对照方式和结果，而不是只数高分论文。 |
| 神经接口与工程能力 | 国际脑脊接口研究和中国手部代偿产品采用不同技术与终点。中国相关产业政策仍将电极、芯片、整机及标准体系列为发展重点。[^bsi][^neo][^bci-policy] | 需要把解码能力、长期稳定性、植入风险、制造和成本分别评估。一个获批产品不能代表整条供应链的水平。 |
| 跨学科培养与协作 | 哈佛—麻省理工HST等建立了长期的工程、医学与医院协作模式。国内院校也有不同形式的医工平台，具体参与方式需要逐个考察。[^hst][^tsinghua][^pku][^sjtu] | 重点看学生能否参与问题定义、获得合规数据、接触临床反馈并完成验证。 |

英国生物样本库的受控共享也并非没有安全和运营约束。截至本文核对时，其申请页面说明新申请暂时暂停，以调整研究分析平台。这里将它作为资源治理实例，不表示数据可随时无条件获取。[^ukb-access]

### 3. 可以怎样表述“差距”

基于上述资料，较稳妥的判断是：**中国在若干医学影像、临床决策支持和神经接口方向具备可核实的研究与转化成果。国际代表性团队在通用方法、共享资源和长期交叉培养方面提供了重要参照。具体差距需要落到一个任务、一个平台或一段转化流程上。**这是一种基于案例的分析，不是国家综合排名。[^panda][^golden][^neo][^nnunet][^hst]

对一个拟开展的项目，可以用以下问题替代“落后几年”：

1. 相同数据和相同评估条件下，方法是否具有竞争力？
2. 是否有独立医院、不同设备和后续时间段的验证？
3. 是否证明整个流程改善了临床相关结果？
4. 是否能稳定制造、部署、维护，并承担相应责任？
5. 数据、代码和研究过程能在多大程度上被合规复核？

这些问题分别对应算法、泛化、临床、工程和研究基础设施，比用一个总分更适合判断项目差距。[^future-ai][^intervention]

## 八、重点院校与研究平台

以下是按方向筛选的代表性入口，不是录取建议或强弱排名。平台名称与研究范围依据学校和机构公开资料，招生院系、导师、名额及培养要求需要另查当年文件。表格中的方向用于定位，不表示该校只研究这些内容。

### 1. 中国院校

| 院校 | 可优先查看的平台 | 与计算机背景较相关的方向 |
| --- | --- | --- |
| 清华大学 | 生物医学工程学院、生物医学影像研究中心及相关神经工程团队 | 医学影像、神经信息解析、脑机接口、医疗设备。[^tsinghua] |
| 北京大学 | 健康医疗大数据国家研究院及医学部相关团队 | 医疗数据治理、统计与风险研究、辅助诊疗、真实医疗场景中的数据分析。[^pku] |
| 上海交通大学 | 生物医学工程学院及医学影像、医学图像计算相关平台 | 医学图像计算、影像重建、医学人工智能、导航与介入技术。[^sjtu] |
| 复旦大学 | 类脑智能科学与技术研究院、智能医学研究院及相关临床团队 | 脑影像、计算神经科学、脑疾病分析、单细胞与空间组学、智能诊疗。[^fudan][^fudan-imi] |
| 浙江大学 | 生物医学工程与仪器科学学院及相关交叉平台 | 医学成像与分析、医疗大数据、智能医疗设备、临床医学工程。[^zju] |
| 华中科技大学 | 生命科学与技术学院相关平台 | 生物医学光学、数字成像、超声与医学信号、检测设备及生物信息方向。[^hust] |
| 东南大学 | 生物科学与医学工程学院、智能影像与介入医学相关平台 | 生物信息学、医学影像、脑与学习科学、智能诊疗和器械交叉。[^seu] |
| 首都医科大学 | 附属北京天坛医院及卒中研究协作网络 | 脑血管疾病数据、影像分析、临床决策支持和多中心效果研究。[^golden] |
| 天津大学 | 脑机交互与人机共融海河实验室及临床合作平台 | 脑机交互、神经康复、外骨骼和脑控系统。需区分探索性临床研究与获批产品。[^tju] |
| 香港中文大学 | 生物医学工程学系及相关医学工程团队 | 医学成像、图像分析、传感、机器人与临床工程交叉。[^cuhk] |

### 2. 国外院校

| 院校或协作体系 | 可优先查看的平台 | 与计算机背景较相关的方向 |
| --- | --- | --- |
| 美国斯坦福大学 | 生物医学数据科学系（Department of Biomedical Data Science，DBDS） | 医疗数据、机器学习、组学、影像及精准健康研究。[^stanford] |
| 美国哈佛大学 | 生物医学信息学系（Department of Biomedical Informatics，DBMI） | 临床信息学、计算生物学、数据与知识表示、精准医学。[^harvard] |
| 美国麻省理工学院与哈佛大学协作体系 | 健康科学与技术项目（Health Sciences and Technology，HST） | 将定量方法、工程训练、生命科学和医院研究结合的培养路线。HST是跨校项目，不是单独一所学校。[^hst] |
| 美国约翰斯·霍普金斯大学 | 生物医学工程系及计算机辅助医学研究平台 | 计算医学、医学成像、神经工程、机器人与图像引导干预。[^hopkins][^jhu-cs] |
| 英国伦敦大学学院 | 医学图像计算中心（Centre for Medical Image Computing，CMIC）及医疗工程平台 | 图像计算、重建与配准、计算建模、手术和介入技术。[^ucl] |
| 英国牛津大学 | 生物医学工程研究所（Institute of Biomedical Engineering，IBME）及相关计算研究团队 | 医疗设备、监测、成像、定量建模与临床转化。[^oxford] |
| 瑞士洛桑联邦理工学院及洛桑临床合作体系 | NeuroRestore等平台，与洛桑大学及洛桑大学医院合作 | 神经工程、脑脊接口、神经刺激与康复。成果不应全部归属于单一院校。[^epfl][^bsi] |
| 新加坡国立大学 | 生物医学信息学系、计算机学院医疗信息学团队 | 临床数据、医疗AI、信息系统、健康技术及应用评估。[^nus] |

### 3. 看平台时，比校名更具体的指标

对于计算机学生，可以把考察顺序设为：**具体问题—导师与合作医生—数据和实验条件—方法训练—验证机会—院系与学位要求**。这是基于前文技术链条给出的选择框架，不是另一套院校排名。

例如，想做影像分割，应了解数据是否能依法使用、由谁标注、是否能开展外部验证。想做蛋白质或药物方向，应了解是否有实验合作和验证条件。想做脑机接口，则需要进一步了解信号、硬件、临床与伦理工作的分工。单凭“学校同时有计算机学院和医学院”，还不足以判断某个课题的实际条件。[^gmlp][^hst][^intervention]

## 九、计算机背景的学习切入点

可以根据前面的领域地图选择一条主线，不必先把整套医学课程学完再接触问题。

| 主线 | 需要补充的领域知识 | 可用于学习的小问题 |
| --- | --- | --- |
| 医学影像 | 解剖、成像原理、图像评价与临床用途 | 复现一个公开分割任务，比较预处理和配置变化带来的影响。[^unet][^nnunet] |
| 临床数据 | 医学统计、诊疗时间线、缺失机制和结局定义 | 在合规取得的数据上定义一个使用时点清楚的风险预测任务。[^mimic] |
| 生物信息与药物 | 分子生物学、基因表达、结构和实验测量 | 分析细胞类型差异，或核对结构预测的置信度与适用范围。[^scgpt][^af-two] |
| 医疗设备与神经工程 | 信号处理、控制、传感、实时系统和安全工程 | 先用公开信号或仿真数据研究解码与反馈，不涉及自行开展人体实验。[^hopkins][^bsi] |

这些只是学习任务示例，本文未执行实验或验证复现结果。公开论文附带数据也不代表可任意获取和再分发。例如，MIMIC需要按要求完成访问认证、培训和数据使用协议等流程。[^mimic][^mimic-access]

无论选择哪条路线，建议先把问题写完整：**谁在什么时点使用系统，能看到哪些信息，希望做出什么决定，错误会造成什么后果，用什么证据判断它有用？**这能把算法学习与医学需求联系起来。[^gmlp][^future-ai]

## 十、总结

计算机与医学的交叉，可以从三个层次理解：

1. **把生命与医疗过程变成可研究的信息。** 测量、记录、成像、数据标准和队列建设，为后续计算提供基础。[^bmi][^hgp][^fhir]
2. **从信息中形成预测、解释和候选方案。** 图像模型、统计学习、分子建模和生理模型分别处理不同问题，复杂模型不是唯一技术路线。[^nnunet][^af-three][^heart-twin]
3. **通过实验、临床研究和工程运行证明价值。** 一次性能提升、一个临床终点和一项产品授权各有意义，不能相互替代。[^decide][^golden][^neo]

发展历史已经说明，这不是一个单纯“把新算法用到医学数据上”的方向。真正困难、也更有持续价值的工作，是把**问题定义、数据质量、计算方法、医学证据和实际工作流**连接起来。中外比较与院校选择，也应沿着这条完整链条展开。[^intervention][^decide]

## 参考资料

以下优先列原始论文、监管文件、数据平台及院校官方介绍。研究结果应在其具体人群、任务、版本和时间范围内解读。

[^bmi]: McWilliams School of Biomedical Informatics at UTHealth Houston. [What is Biomedical Informatics?](https://sbmi.uth.edu/about/what-is-bmi.htm)。用于领域范围与数据、信息、知识之间关系的介绍。
[^history]: Edward H. Shortliffe. [Stanford Biomedical Data Science Seminar, 2021](https://med.stanford.edu/content/dam/sm/dbds/documents/biostats-workshop/Stanford-DBDS-Seminar---Shortliffe---4Feb2021.pdf)。研究者本人回顾早期医学AI及交叉团队的发展。
[^ledley]: Robert S. Ledley, Lee B. Lusted. [Reasoning Foundations of Medical Diagnosis](https://doi.org/10.1126/science.130.3366.9). *Science*, 130, 9–21, 1959。
[^mycin]: Edward H. Shortliffe. [Mycin: A Knowledge-Based Computer Program Applied to Infectious Diseases](https://pmc.ncbi.nlm.nih.gov/articles/PMC2464549/). 1977。
[^imaging-history]: 美国国家医学图书馆. [Visible Proofs: Key accomplishments—radiology](https://www.nlm.nih.gov/exhibition/visibleproofs/galleries/technologies/radiology_image_2.html)。介绍CT、MRI及相关诺贝尔奖历史。
[^hgp]: 美国国家人类基因组研究所. [Human Genome Project](https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genome-project)。区分2003年的基本完整序列与后来补齐缺口的工作。
[^unet]: Olaf Ronneberger, Philipp Fischer, Thomas Brox. [U-Net: Convolutional Networks for Biomedical Image Segmentation](https://arxiv.org/abs/1505.04597). 2015。
[^nnunet]: Fabian Isensee et al. [nnU-Net: a self-configuring method for deep learning-based biomedical image segmentation](https://doi.org/10.1038/s41592-020-01008-z). *Nature Methods*, 18, 203–211, 2021。2020年12月7日在线发表。
[^pancreas]: FDA. [The Artificial Pancreas Device System](https://www.fda.gov/medical-devices/consumer-products/artificial-pancreas-device-system)。介绍2016年9月28日批准的首个混合闭环系统。
[^pancreas-nih]: 美国国家糖尿病、消化和肾脏疾病研究所. [Story of Discovery—Artificial Pancreas for Managing Type 1 Diabetes](https://www.niddk.nih.gov/news/archive/2017/story-discovery-artificial-pancreas-managing-type1-diabetes)。包括混合闭环的工作方式及人工输入要求。
[^retina]: FDA. [De Novo Classification Request for IDx-DR, DEN180001](https://www.accessdata.fda.gov/cdrh_docs/reviews/DEN180001.pdf)。原始审评材料，包含适用人群、设备条件和限制。材料首页的2018年1月12日为De Novo申请日期，不是上市授权日期。
[^af-two]: John Jumper et al. [Highly accurate protein structure prediction with AlphaFold](https://www.nature.com/articles/s41586-021-03819-2). *Nature*, 596, 583–589, 2021。
[^af-three]: Josh Abramson et al. [Accurate structure prediction of biomolecular interactions with AlphaFold 3](https://www.nature.com/articles/s41586-024-07487-w). *Nature*, 630, 493–500, 2024。
[^medsam]: Jun Ma et al. [Segment anything in medical images](https://www.nature.com/articles/s41467-024-44824-z). *Nature Communications*, 15, 654, 2024。
[^gigapath]: Hanwen Xu et al. [A whole-slide foundation model for digital pathology from real-world data](https://www.nature.com/articles/s41586-024-07441-w). *Nature*, 630, 181–188, 2024。
[^scgpt]: Haotian Cui et al. [scGPT: toward building a foundation model for single-cell multi-omics using generative AI](https://www.nature.com/articles/s41592-024-02201-0). *Nature Methods*, 21, 1470–1480, 2024。
[^virtual-cell]: Arc Institute. [Virtual Cell Challenge 2026: Winners and Wrap-Up](https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up)。竞赛组织方的任务、结果与局限总结，属于特定基准评估资料。
[^amie]: Tao Tu et al. [Towards conversational diagnostic artificial intelligence](https://www.nature.com/articles/s41586-025-08866-7). *Nature*, 642, 442–450, 2025。2024年预印本与2025年正式论文应按各自日期区分。
[^amie-management]: Valentin Liévin et al. [Towards conversational artificial intelligence for disease management](https://www.nature.com/articles/s41586-026-10764-5). *Nature*, 655, 1292–1299, 2026。2026年6月17日发表，采用模拟的多次就诊评估。
[^masai-screen]: Veronica Hernström et al. [Screening performance and characteristics of breast cancer detected in the Mammography Screening with Artificial Intelligence trial (MASAI)](https://doi.org/10.1016/S2589-7500(24)00267-X). *The Lancet Digital Health*, 2025。
[^masai-interval]: Jessie Gommers et al. [Interval cancer, sensitivity, and specificity comparing AI-supported mammography screening with standard double reading without AI in the MASAI study](https://doi.org/10.1016/S0140-6736(25)02464-X). *The Lancet*, 407, 505–514, 2026。
[^golden]: Xinmiao Zhang et al. [Effect of a clinical decision support system on stroke care quality and outcomes in patients with acute ischaemic stroke (GOLDEN BRIDGE II): cluster randomised clinical trial](https://www.bmj.com/content/392/bmj-2025-085810). *BMJ*, 392:e085810, 2026。另见[首都医科大学提供的正式论文全文](https://www.ccmu.edu.cn/docs/2026-03/1cb2f4b5462c43f8a986927d2adc8400.pdf)。
[^rentosertib]: Zuojun Xu et al. [A generative AI-discovered TNIK inhibitor for idiopathic pulmonary fibrosis: a randomized phase 2a trial](https://www.nature.com/articles/s41591-025-03743-2). *Nature Medicine*, 31, 2602–2610, 2025。
[^bsi]: Henri Lorach et al. [Walking naturally after spinal cord injury using a brain–spine interface](https://www.nature.com/articles/s41586-023-06094-5). *Nature*, 618, 126–133, 2023。
[^neo]: 国家药品监督管理局. [首款侵入式脑机接口医疗器械获批上市](https://www.nmpa.gov.cn/directory/web/nmpa/zhuanti/zt2023/ypgzhlfzh/shypqxgg/ggjzcx/20260313134742156.html)。2026年3月13日，包含产品构成、用途及患者条件。
[^heart-twin]: Kaan Sel et al. [Building Digital Twins for Cardiovascular Health: From Principles to Clinical Impact](https://pubmed.ncbi.nlm.nih.gov/39087582/). *Journal of the American Heart Association*, 13:e031981, 2024。提出心血管数字孪生的原理、验证与不确定性要求。
[^fhir]: HL7. [FHIR Overview](https://fhir.hl7.org/fhir/overview.html)。医疗信息交换标准的官方概述。
[^federated]: Ittai Dayan et al. [Federated learning for predicting clinical outcomes in patients with COVID-19](https://doi.org/10.1038/s41591-021-01506-3). *Nature Medicine*, 27, 1735–1743, 2021。
[^decide]: Baptiste Vasey et al. [Reporting guideline for the early-stage clinical evaluation of decision support systems driven by artificial intelligence: DECIDE-AI](https://www.nature.com/articles/s41591-022-01772-9). *Nature Medicine*, 28, 924–933, 2022。
[^tripod]: Gary S. Collins et al. [TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods](https://www.bmj.com/content/385/bmj-2023-078378). *BMJ*, 385:e078378, 2024。
[^consort-ai]: Xiaoxuan Liu et al. [Reporting guidelines for clinical trial reports for interventions involving artificial intelligence: the CONSORT-AI extension](https://www.nature.com/articles/s41591-020-1034-x). *Nature Medicine*, 26, 1364–1374, 2020。
[^gmlp]: FDA. [Good Machine Learning Practice for Medical Device Development: Guiding Principles](https://www.fda.gov/medical-devices/artificial-intelligence-enabled-medical-devices/good-machine-learning-practice-medical-device-development-guiding-principles)。介绍国际医疗器械监管机构论坛2025年发布的指导原则及其生命周期框架。
[^future-ai]: Karim Lekadir et al. [FUTURE-AI: international consensus guideline for trustworthy and deployable artificial intelligence in healthcare](https://www.bmj.com/content/388/bmj-2024-081554). *BMJ*, 388:e081554, 2025。
[^sepsis-old]: Andrew Wong et al. [External Validation of a Widely Implemented Proprietary Sepsis Prediction Model in Hospitalized Patients](https://doi.org/10.1001/jamainternmed.2021.2626). *JAMA Internal Medicine*, 2021。结论针对研究评估的旧版模型。
[^sepsis-new]: [Multicenter Prospective Validation of an Updated Proprietary Sepsis Prediction Model](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2845595). *JAMA Network Open*, 9:e260181, 2026。针对更新版本的多中心前瞻性验证。
[^who-lmm]: 世界卫生组织. [Ethics and governance of artificial intelligence for health: large multi-modal models](https://www.who.int/publications/i/item/9789240084759). 2024。
[^who-ethics]: 世界卫生组织. [Ethics and governance of artificial intelligence for health](https://www.who.int/publications/i/item/9789240029200). 2021。
[^who-research]: 世界卫生组织. [Artificial intelligence-related health research: ethics review and oversight](https://www.who.int/publications/i/item/9789240124073). 2026年7月21日。
[^fda-list]: FDA. [List of Artificial Intelligence-Enabled Medical Devices](https://www.fda.gov/medical-devices/artificial-intelligence-enabled-medical-devices/list-artificial-intelligence-enabled-medical-devices)。动态更新的美国市场授权器械清单，不是全部医疗AI活动的统计。
[^fda-taxonomy]: Rohan Singh et al. [How AI is used in FDA-authorized medical devices: a taxonomy across 1,016 authorizations](https://www.nature.com/articles/s41746-025-01800-1). *npj Digital Medicine*, 2025。原始清单分析，区分授权记录与去重后的设备。
[^nmpa-guidance]: 国家药监局医疗器械技术审评中心. [关于发布人工智能医疗器械注册审查指导原则的通告（2022年第8号）](https://www.cncsdr.org/ggtz/ggzz/202203/t20220311_304188.html)。链接为中国药品监督管理研究会转载的器审中心通告。
[^panda]: Kai Cao et al. [Large-scale pancreatic cancer detection via non-contrast CT and deep learning](https://www.nature.com/articles/s41591-023-02640-w). *Nature Medicine*, 29, 3033–3043, 2023。
[^mimic]: PhysioNet. [MIMIC-IV](https://physionet.org/content/mimiciv/)。包含数据组织、去标识化、使用限制与访问条件。
[^mimic-access]: MIMIC官方文档. [How do I access MIMIC?](https://mimic.mit.edu/docs/faq/how-to-get-access.html)。
[^ukb]: UK Biobank. [About our data](https://www.ukbiobank.ac.uk/about-our-data/)。介绍长期多模态队列和受控研究分析平台。
[^ukb-access]: UK Biobank. [Apply for access](https://www.ukbiobank.ac.uk/use-our-data/apply-for-access/)。动态页面，本文核对时说明新申请暂时暂停。
[^ckb]: China Kadoorie Biobank. [Aims and rationale](https://www.ckbiobank.org/about-us/aims-and-rationale)；北京大学. [中国慢性病前瞻性研究项目简介](https://ckbiobank.pku.edu.cn/xmgk/xmjj.htm)。
[^bci-policy]: 工业和信息化部等七部门. [关于推动脑机接口产业创新发展的实施意见](https://www.miit.gov.cn/jgsj/kjs/wjfb/art/2025/art_438e059801414869abc50abdb06eeac6.html)。2025年，政策目标不等同于已实现的技术成果。
[^intervention]: Sébastien Ourselin et al. [From computer-assisted intervention research to clinical impact: The need for a holistic approach](https://discovery.ucl.ac.uk/id/eprint/1498828/1/2016-MedIAAnniversary-HolisticCAI-Ourselin.pdf). *Medical Image Analysis*, 2016。讨论介入技术从方法研究到临床影响的完整链条。
[^tsinghua]: 清华大学. [生物医学工程学院概况](https://bme.tsinghua.edu.cn/info/1003/1031.htm)；[生物医学影像研究中心发展历程](https://cbir.bme.tsinghua.edu.cn/zxgk/fzlc.htm)。
[^pku]: 北京大学. [健康医疗大数据国家研究院简介](https://www.nihds.pku.edu.cn/yjyjs1/jj.htm)。
[^sjtu]: 上海交通大学. [生物医学工程学院研究平台](https://bme.sjtu.edu.cn/Web/AgencyDetails/239)；[医学图像计算实验室](https://mic.sjtu.edu.cn/)。
[^fudan]: 复旦大学. [类脑智能科学与技术研究院简介](https://istbi.fudan.edu.cn/info/1123/3977.htm)。
[^fudan-imi]: 复旦大学. [智能医学研究院公开介绍](https://imi.fudan.edu.cn/yjygk/rencaizhaop/PIzp.htm)。
[^zju]: 浙江大学. [生物医学工程与仪器科学学院平台介绍](https://atc.zju.edu.cn/about/detail-38.html)；[医学成像与图像分析团队主页](https://mypage.zju.edu.cn/0003436)。
[^hust]: 华中科技大学. [生命科学与技术学院院史回眸](https://life.hust.edu.cn/life/xygk/yshm.htm)。
[^seu]: 东南大学. [生物科学与医学工程学院简介](https://bme.seu.edu.cn/xyzj/7991/list.htm)；[智能影像与介入医学相关研究方向](https://image.seu.edu.cn/yjfx/list.htm)。
[^tju]: 天津大学. [非侵入式脑机接口临床研究项目完成备案](https://news.tju.edu.cn/info/1003/619659.htm)。2026年11月5日，属于临床研究备案，不是产品上市许可。
[^cuhk]: 香港中文大学. [Advanced Biomedical Imaging Laboratory](https://www.bme.cuhk.edu.hk/yuan/openings.html)；[工程学院2025年介绍中的生物医学工程部分](https://www7.erg.cuhk.edu.hk/erg/sites/default/files/Admission_Brochure_2025.pdf)。
[^stanford]: Stanford University. [Department of Biomedical Data Science](https://dbds.stanford.edu/)。
[^harvard]: Harvard Medical School. [About the Department of Biomedical Informatics](https://dbmi.hms.harvard.edu/about-dbmi)。
[^hst]: Harvard–MIT. [About Health Sciences and Technology](https://hst.mit.edu/about)。
[^hopkins]: Johns Hopkins University. [Biomedical Engineering Research](https://www.bme.jhu.edu/research/)。
[^jhu-imaging]: Johns Hopkins University. [Imaging & Medical Devices](https://www.bme.jhu.edu/research/research-areas/imaging-and-medical-devices/)。
[^jhu-cs]: Johns Hopkins University. [Computer-Assisted Medicine](https://www.cs.jhu.edu/research/computer-assisted-medicine/)。
[^ucl]: UCLH Biomedical Research Centre. [Healthcare Engineering and Imaging: Our Infrastructure](https://www.uclhospitals.brc.nihr.ac.uk/healthcare-engineering-and-imaging-hei/our-infrastructure)。
[^oxford]: University of Oxford. [Institute of Biomedical Engineering](https://ibme.ox.ac.uk/)。
[^epfl]: EPFL. [NeuroRestore Center: aimed at restoring lost neurological function](https://actu.epfl.ch/news/neurorestore-center-aimed-at-restoring-lost-neur-3/)。
[^nus]: National University of Singapore. [Department of Biomedical Informatics—Research](https://medicine.nus.edu.sg/dbmi/research/)；[School of Computing—Healthcare Informatics](https://www.comp.nus.edu.sg/disa/research/his/)。
