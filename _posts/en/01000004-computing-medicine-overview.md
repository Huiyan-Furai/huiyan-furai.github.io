---
lang: en
translation_key: "01000004"
title: An Overview of Computing and Medicine
date: 2026-11-29 00:00:00 +0800
categories: [Study Notes, Computing and Medicine]
tags: [Medical AI, Biomedical Informatics, Bioinformatics, Medical Imaging, Brain–Computer Interfaces]
description: A map of computing and medicine through its history, research directions, technical milestones, evidence limits, challenges, developments in China and abroad, and representative universities.
toc: true
---

The intersection of computing and medicine uses computation, data, software, control, and intelligent systems to study biological processes and improve disease prevention, diagnosis, treatment, and rehabilitation. It includes hospital information systems and imaging algorithms, laboratory work on genes and protein models, and medical devices that act directly on patients.[^bmi][^hopkins]

Readers with a computing background can build a conceptual map around three questions: **Where does computing contribute along the medical pathway? How far has a technology been validated? Which problems still require joint work across medicine, engineering, and clinical research?**

The source review date for this article is **November 29, 2026**. The historical milestones, studies, and institutions below are representative selections, not rankings. Breakthroughs are described within the dates and scope of the cited studies or regulatory documents. This article is for learning about the field and does not provide diagnosis, treatment, or medical advice.

## 1. Boundaries and Basic Divisions

There is no single standard discipline called “computing + medicine.” Research spans computer science, medicine, biology, biomedical engineering, statistics, and public health. Common entry points can be distinguished by what they study.[^bmi][^harvard]

| Entry point | Main object of study | Concrete example |
| --- | --- | --- |
| Biomedical Informatics (生物医学信息学) | Biomedical data, information, and knowledge, from molecules to populations | Organizing records, laboratory results, and research evidence into clinically usable information |
| Bioinformatics (生物信息学) and Computational Biology (计算生物学) | Genes, proteins, cells, and their interactions | Analyzing genetic changes in tumors or predicting protein structures |
| Medical Image Computing (医学图像计算) | Medical imaging, image analysis, and quantitative measurement | Outlining a tumor in tomographic images and comparing its volume before and after treatment |
| Clinical Informatics (临床信息学) | Information acquisition and decision support in care workflows | Consolidating examination results and flagging risks that need review |
| Computational Medicine (计算医学) | Mathematical, statistical, and computational models of disease processes and individualized prediction | Building a patient-specific heart model to study abnormal electrical activity |
| Computing within Biomedical Engineering (生物医学工程, BME) | Connections among devices, signals, control, and the body | Insulin delivery control, surgical navigation, and neural signal decoding |

These boundaries overlap. A stroke project, for example, may involve image analysis, medical record processing, treatment recommendations, and clinical trials. Distinguishing directions helps clarify the problem to solve rather than assign a project one exclusive label.[^golden]

Two goals also need to be distinguished:

- **Studying life and disease.** For example, identifying genes that might be involved in a disease and generating hypotheses for subsequent experiments.
- **Changing healthcare delivery.** For example, helping clinicians identify risk earlier, shortening procedures, or reducing adverse events after treatment.

The two can connect, but demonstrating the value of a biological prediction requires different evidence from demonstrating that a system improves patient outcomes.[^af-two][^decide]

Figure 1 summarizes computational tasks across scales and their relationship to validation.

![Molecules, cells, organs, patients, and populations connect to structure prediction, omics analysis, medical imaging, clinical decision support, and public health analysis. Computational outputs generate hypotheses that require experimental and clinical validation before informing care within a defined scope.](/assets/img/posts/01000004/01000004-001.svg)

_**Figure 1. Computing across biological and healthcare scales.** The five scales correspond to different computational tasks. Icons and spacing do not represent physical scale. The dashed arrow summarizes hypothesis generation through computational analysis. Solid arrows indicate that task-appropriate experimental and clinical validation is still needed before findings can support care within a defined scope. The scales overlap; this is not a pipeline that turns data directly into a treatment plan._

## 2. History: From Records and Calculation to Prediction and Intervention

The field did not begin with deep learning. Several lines developed in parallel: medical information management, computational imaging, knowledge-based reasoning, life-science computing, and device control. The following milestones illustrate these lines.

| Period or year | Representative milestone | Capability and historical significance |
| --- | --- | --- |
| 1959 | Ledley and Lusted publish work on medical diagnostic reasoning | Logic, probability, and value theory provide an early formal framework for computer-assisted diagnosis.[^ledley] |
| 1960s–1970s | Research and teaching platforms for medical computing and engineering–medicine collaboration develop | Computing becomes a systematic part of medical research. The Harvard–MIT Health Sciences and Technology (健康科学与技术, HST) program, established in 1970, is one example of sustained interdisciplinary training.[^hst][^history] |
| 1970s | Expert systems such as MYCIN | Rules encode knowledge of infectious disease diagnosis and treatment for reasoning and recommendations, representing early knowledge-driven medical artificial intelligence (人工智能, AI).[^mycin] |
| 1970s onward | Computed tomography and magnetic resonance imaging develop | Internal images of the body are reconstructed from measured signals. Work on the former received the 1979 Nobel Prize in Physiology or Medicine; key discoveries behind the latter received the 2003 prize. Award years are not the dates when the technologies first appeared.[^imaging-history] |
| 1990–2003 | Human Genome Project | Large-scale sequencing, data sharing, and sequence computation are combined. The reference completed in 2003 was essentially complete by the standards of the time but still contained gaps.[^hgp] |
| 2015 | U-Net is introduced | An encoder–decoder structure with cross-layer connections supports biomedical image segmentation and becomes a foundation for many later imaging methods.[^unet] |
| 2016 | A hybrid closed-loop insulin system receives US regulatory approval | Continuous monitoring, a control algorithm, and an infusion device form a treatment feedback loop. Reliable sensing and feedback control matter more here than whether deep learning is used.[^pancreas] |
| 2018 | IDx-DR receives US marketing authorization | For a defined population and retinal images, the system autonomously assesses more-than-mild diabetic retinopathy, illustrating a regulatory pathway for disease-specific autonomous screening.[^retina] |
| 2020–2021 | AlphaFold 2 achieves a structure-prediction breakthrough and its paper is published | Prediction of three-dimensional protein structures from amino acid sequences improves substantially. The key assessment was in 2020; the paper was published in 2021.[^af-two] |
| 2023–2025 | Representative advances in brain–spine interfaces, medical foundation models, and AI-assisted drug development | Research expands from individual recognition tasks to multimodal interaction, molecular interaction prediction, and human trials, with maturity varying by task.[^bsi][^af-three][^rentosertib][^amie] |
| 2026 | Clinical outcome research and translation of devices for defined uses continue | Examples include a cluster-randomized Chinese stroke decision-support trial and approval of an implantable brain–computer interface system for compensating hand motor function. They represent different forms of clinical evidence and product progress.[^golden][^neo] |

This history shows computing expanding from **recording information and assisting calculation** to **recognizing patterns, generating hypotheses, supporting decisions, and delivering controlled interventions**. These stages have not replaced one another: rules, statistical models, physical models, and learning algorithms can still work together in one system.[^history][^hopkins]

## 3. Main Directions and Active Research Questions

“Active” here refers to questions receiving sustained attention in representative recent papers and research platforms. It is not a ranking based on investment or publication counts.

### 1. Medical Imaging and Computational Pathology

**Medical Imaging (医学影像)** includes **Computed Tomography (计算机断层成像, CT)**, **Magnetic Resonance Imaging (磁共振成像, MRI)**, and ultrasound. **Computational Pathology (计算病理)** primarily uses computational methods to analyze digitized pathology slides, such as tumor tissue morphology and distribution. They provide disease information at different scales.[^jhu-imaging][^gigapath]

Common tasks include:

- **Image Reconstruction (图像重建):** Recovering images from signals acquired by a device. In MRI, for example, acquired signals and an imaging model reconstruct cross-sectional images of the body.
- **Image Segmentation (图像分割):** Determining which pixels or voxels belong to a structure. Outlining the liver and a tumor, for example, supports subsequent measurement and treatment planning.
- **Image Registration (图像配准):** Aligning images acquired at different times or with different modalities, such as comparing the location and changes of the same lesion before and after treatment.
- **Detection and Classification (检测与分类):** Finding suspicious lesions and determining their type. One example is locating pancreatic abnormalities on non-contrast CT for further examination.[^jhu-imaging][^unet][^panda]

An important recent direction is the **Foundation Model (基础模型)**: learning representations from broader data before adapting to specific tasks. MedSAM studies promptable medical image segmentation, while Prov-GigaPath studies whole-slide pathology representation learning. These models aim to reduce the need to develop a new model from scratch for each organ or disease. Research performance alone, however, does not establish suitability for every hospital or disease.[^medsam][^gigapath]

### 2. Electronic Health Records and Clinical Decision Support

An **Electronic Health Record (电子健康记录, EHR)** organizes information such as medical history, laboratory tests, medications, and follow-up. A **Clinical Decision Support System (临床决策支持系统, CDSS)** uses this information and medical knowledge to provide prompts relevant to current care.[^bmi][^golden]

For example, a system can consolidate a stroke patient's imaging, etiological classification, and treatment information, then suggest evidence-based measures to consider. The research question goes beyond predictive accuracy to whether clinicians adopt recommendations, whether they arrive in time, and whether the overall workflow reduces adverse outcomes.[^golden]

**Large Language Models (大语言模型, LLMs)** have drawn attention to record summarization, medical question answering, and conversational information gathering. **Natural Language Processing (自然语言处理, NLP)** is a broader field: extracting diseases, drugs, and temporal relationships from records does not always require an LLM. The **Articulate Medical Intelligence Explorer (医学智能探索者, AMIE)**, for example, demonstrates potential in diagnostic dialogue. Simulated consultations, real outpatient care, and autonomous diagnosis and treatment are nevertheless different settings.[^harvard][^amie][^amie-management]

### 3. Bioinformatics, Single-Cell Analysis, and Spatial Omics

**Omics (组学)** studies a class of biological molecules through large-scale measurement, such as genomics, transcriptomics, and proteomics. **Single-cell Analysis (单细胞分析)** distinguishes individual cells rather than only averaging measurements across a mixture of many cells. Gene expression analysis can, for example, reveal differences among cell populations in one tumor. scGPT is a representative study of large-scale pretraining for single-cell analysis.[^scgpt]

**Spatial Omics (空间组学)** additionally preserves the positions of molecular information within tissue. Whether immune cells cluster at a tumor's edge, for example, can provide experimental clues. Institutions including Fudan list single-cell analysis, spatial omics, and multimodal studies of brain disease among their research directions.[^fudan]

A further question is **Perturbation Response Prediction (扰动响应预测)**: what changes in a cell when a gene is inhibited or a drug is introduced? One example is predicting which genes change expression after an intervention and checking the predictions experimentally. Some **Virtual Cell (虚拟细胞)** research centers on such testable questions; it does not mean that a living cell has already been simulated in full.[^scgpt][^virtual-cell]

### 4. Protein Modeling and Drug Development

This line asks two related questions: what structures and functions do biological molecules have, and can this knowledge lead to useful treatments?

For example, researchers can predict a protein's three-dimensional structure, then study its interactions with candidate small molecules to guide compound design and experimental screening. AlphaFold 2 primarily advanced protein structure prediction; AlphaFold 3 extended modeling to complexes containing proteins, nucleic acids, small molecules, and other components.[^af-two][^af-three]

Drug development must also establish whether a candidate reaches its target in the body, whether it is toxic, and whether it actually improves disease. The rentosertib study published in 2025 brought AI-supported target discovery and molecular design into a randomized phase 2a human trial, a representative point along the translational pathway. It does not establish that all AI-developed drugs are safer or more likely to succeed.[^rentosertib]

### 5. Surgical Navigation, Medical Robotics, and Rehabilitation

**Computer-assisted Surgery (计算机辅助手术)** connects imaging, localization, planning, and execution. Aligning preoperative images with intraoperative observations, for example, helps clinicians locate instruments and target tissue. Medical robots can perform tasks such as instrument manipulation or rehabilitation training.[^jhu-imaging][^jhu-cs]

It is important to distinguish **clinician-controlled robots, systems with partial automation, and experimental autonomous systems**. Calling a device a “surgical robot” does not mean it independently decides whether a patient needs surgery or handles every unexpected event. Key computing problems include sensing errors, tissue deformation, human–machine interaction, and safety control.[^intervention][^jhu-cs]

### 6. Brain–Computer Interfaces and Neural Engineering

A **Brain–Computer Interface (脑机接口, BCI)** records and interprets brain activity to exchange information between the nervous system and external devices. Decoding movement intent to control an assistive device can, for example, help a person with motor impairment perform a particular action.[^bsi][^neo]

This is more than a classification problem. Signal acquisition, implant materials, wireless power, real-time decoding, device control, and rehabilitation training can all affect outcomes. A 2023 brain–spine interface study linked movement-intent decoding to spinal cord stimulation. A related product approved in China in 2026 instead uses a pneumatic glove to assist compensatory grasping in a defined group of patients with cervical spinal cord injury. Their tasks and types of evidence differ and cannot be directly compared through one metric.[^bsi][^neo]

### 7. Chronic Disease Management, Wearable Monitoring, and Closed-Loop Treatment

These systems address patients' ongoing condition outside hospital. A glucose sensor and a control algorithm adjusting insulin infusion, for example, form a feedback loop of “measure–decide–intervene–measure again.” The hybrid closed-loop system approved in the United States in 2016 was an important milestone, although users still need to supply some information, including meal-related inputs.[^pancreas][^pancreas-nih]

Computational challenges include not just recognizing an isolated abnormality but also sensor error, delayed drug effects, individual differences, and safe handling of device failures. Closed-loop treatment illustrates that computing in medicine includes control theory and reliable software and hardware engineering as well as AI.[^pancreas-nih]

### 8. Healthcare Data Infrastructure and Public Health

The ability to organize, exchange, and reuse data reliably over time underpins the directions above. When one person's examination records are scattered across systems, for example, identity matching, units, terminology, and timing must be resolved before analysis.[^bmi][^fhir]

**Fast Healthcare Interoperability Resources (快速医疗互操作资源, FHIR)** is a healthcare information exchange standard. It represents items such as patients and test results as structured resources to support exchange across systems. It provides a framework, not an automatic correction for faulty source records or local semantic differences.[^fhir]

At a larger scale, longitudinal population cohorts connect lifestyle, environment, genetics, and disease outcomes. The China Kadoorie Biobank and UK Biobank, for example, provide accumulating data for research on risk factors and disease. A resource's value includes follow-up, governance, and reuse mechanisms, not just its number of records.[^ckb][^ukb]

## 4. Existing Technologies: The Full Path from Data to Application

Placing model choice within the full workflow makes it easier to judge which part of the problem a technology actually addresses.[^gmlp]

### 1. Data Preparation and Problem Definition

First define the time of use, target population, inputs, and outputs. A task that predicts risk over the next 24 hours at admission cannot use test results obtained only after those 24 hours. Preparation also includes de-identification, quality checks, consistent units, and appropriate training and evaluation splits.[^mimic][^tripod]

**Data Leakage (数据泄漏)** occurs when training or evaluation uses information that would not be available at the intended prediction time. Placing adjacent image slices from one patient in both training and test sets, for example, can make performance look better than it would be on new patients. Patient, time, and hospital separation should reflect the intended medical use.[^tripod][^gmlp]

### 2. Statistical and Learning Models

Different methods can serve different stages. Model complexity should serve the problem.

| Method | Core role | Medical example and limitation |
| --- | --- | --- |
| Statistical prediction and tree models | Estimate risk or outcomes from available variables | Predicting risk from vital signs and laboratory results. Versions and local adaptation affect external performance; internal evaluation is insufficient.[^sepsis-new] |
| Convolutional Neural Network (卷积神经网络, CNN) | Learn local and hierarchical image features | U-Net uses encoding, decoding, and skip connections to recover pixel-level segmentation, such as cell boundaries.[^unet] |
| Transformer and pretraining | Learn relationships among data elements and reusable representations | scGPT uses gene expression for single-cell tasks; pathology models organize image patches into slide-level representations. Training data and task distributions still constrain the models.[^scgpt][^gigapath] |
| Diffusion Model (扩散模型) | Generate or refine outputs through processes such as iterative denoising | AlphaFold 3 uses a diffusion architecture to predict complex structures. A plausible generated structure does not establish biological function.[^af-three] |
| Physiological Model (生理机制模型) | Describe systems through physiological and physical relationships | Heart models can describe electrical activity or blood flow. Varying parameters to study patient-specific abnormalities still requires checking assumptions against real measurements.[^heart-twin] |

Performance also depends on preprocessing, training configuration, and postprocessing. One important lesson from nnU-Net is that systematically configuring these stages can itself substantially improve medical image segmentation. Progress need not always come from a more complex network. The paper's journal issue is dated 2021; it was published online in December 2020.[^nnunet]

### 3. Multimodal Fusion and Retrieval Augmentation

**Multimodal Fusion (多模态融合)** combines different kinds of information. Images, pathology, genes, and clinical records can describe different aspects of the same patient's disease. They may not all be available or come from the same time, so models must handle missing and conflicting information.[^gigapath][^amie-management]

**Retrieval-Augmented Generation (检索增强生成, RAG)** incorporates retrieved material into answer generation. A system might first find relevant guideline passages, then generate a traceable explanation. A 2026 AMIE study uses retrieval and structured reasoning to assess disease management over multiple visits. Retrieving literature does not guarantee correctness: versions, applicable populations, and whether citations actually support the conclusion still need checking.[^amie-management][^who-lmm]

### 4. Collaborative Modeling, Deployment, and Continuous Monitoring

**Federated Learning (联邦学习, FL)** lets institutions train collaboratively without centrally pooling raw data. The EXAM study, for example, used collaboration across 20 institutions to predict subsequent oxygen requirements. This addresses some collaboration problems, not every issue of authorization, institutional differences, or security.[^federated][^who-ethics]

After deployment, inputs, model versions, usage, and outcomes require ongoing checks. Changes in equipment or examination workflows, for example, call for monitoring performance and retaining options to pause use, hand control to people, and fall back safely. The delivery endpoint of a medical system is traceable operation, not the end of training.[^gmlp][^future-ai]

## 5. Representative Breakthroughs and Their Evidence Limits

“Breakthroughs” can be divided into **improved methodological capabilities, results from clinical research, and regulatory authorization of a product for a defined use**. All matter, but none directly substitutes for the others.

### 1. AlphaFold: Expanding Biomolecular Modeling

AlphaFold 2 substantially advanced protein structure prediction. AlphaFold 3, published in 2024, studies complexes containing multiple types of biomolecules, such as protein–small-molecule binding structures. Its significance is to broaden the structural questions that can be computed and provide candidate explanations for experiments and drug research.[^af-two][^af-three]

**Evidence limit:** A predicted structure is not a complete simulation of a protein's dynamics inside a cell, nor proof that binding produces clinical benefit. Structural models need to be interpreted alongside confidence, experimental conditions, and subsequent validation.[^af-two][^af-three]

### 2. Breast Screening: From Offline Reading to Randomized Research

Sweden's **Mammography Screening with Artificial Intelligence (人工智能乳腺X线摄影筛查试验, MASAI)** compares AI-supported screening with standard double reading. A 2025 paper reports screening performance and workload; a 2026 paper further reports interval cancer, **Sensitivity (敏感度)**, and **Specificity (特异度)**. An **Interval Cancer (间期癌)** is a cancer detected within a specified window, such as between screening rounds, that the previous screen did not detect.[^masai-screen][^masai-interval]

The 2026 paper reports sensitivity of 80.5% in the AI-supported group and 73.8% in the control group, with specificity of 98.5% in both. The interval cancer rate met the prespecified non-inferiority criterion; this does not establish a statistically significant reduction in the interval cancer rate.[^masai-interval]

The importance lies in placing the model within a screening workflow and following participants, rather than only comparing scores on historical images. **Evidence limit:** Improved screening performance and workload cannot be described as proven reductions in breast cancer mortality.[^masai-interval]

### 3. Stroke Research in China: Directly Assessing Patient Outcomes

**GOLDEN BRIDGE II** is a **Cluster-randomized Trial (整群随机试验)** conducted in China, with a final sample of 21,603 patients with acute ischemic stroke from 77 hospitals. The full paper was published in March 2026. The intervention was a CDSS combining AI-assisted image analysis, stroke etiological classification, and evidence-based treatment recommendations.[^golden]

New composite vascular events at three months occurred in 2.9% of the intervention group and 3.9% of the control group. The adjusted **Hazard Ratio (危险比, HR)** was 0.74, with a 95% **Confidence Interval (置信区间, CI)** of 0.58–0.93. An HR describes relative instantaneous event hazards during follow-up; it should not be confused with directly subtracting event proportions.[^golden]

**Evidence limit:** The findings support the whole tested decision-support workflow, not attribution of the entire effect to one model. The study did not find statistically significant differences in the reported disability and all-cause mortality outcomes, so it does not establish improvements in all patient outcomes.[^golden]

### 4. AI-Assisted Drug Development: Early Human Efficacy Exploration

In 2025, *Nature Medicine* published a randomized, double-blind, placebo-controlled phase 2a trial of rentosertib for **Idiopathic Pulmonary Fibrosis (特发性肺纤维化, IPF)**. It enrolled 71 patients for 12 weeks of treatment, with a primary focus on safety and exploratory assessment of lung function.[^rentosertib]

Its significance is that a candidate discovered and designed with AI involvement underwent human testing. **Evidence limit:** Sample size and follow-up were limited, adverse events and treatment discontinuations occurred, and the lung-function signal needs confirmation. The paper is neither marketing authorization nor proof of long-term survival benefit.[^rentosertib]

### 5. Neural Interfaces: Experimental Restoration and Authorization for Defined Uses

A 2023 **Brain–Spine Interface (脑脊接口, BSI)** paper reports improved standing and walking control in one participant with chronic spinal cord injury through brain-signal decoding and spinal stimulation. This is an experimental proof of concept; general efficacy cannot be inferred from one participant.[^bsi]

On March 13, 2026, China's National Medical Products Administration (国家药品监督管理局, NMPA) announced registration approval for an implantable BCI hand motor function compensation system. The product uses a pneumatic glove to assist grasping in patients with specified cervical spinal cord injuries and has defined eligibility conditions.[^neo]

**Evidence limit:** Compensatory hand grasping, walking control, and restoration of natural neural function are different endpoints. Authorization of one product for a defined use does not establish that BCIs are suitable for every person with paralysis or every functional impairment.[^neo][^bsi]

### 6. Medical Dialogue and Virtual Cells: Expanded Capabilities Still Need Real-World Testing

The 2025 AMIE paper compares text consultations using patient actors. A 2026 follow-up extends the work to reasoning about management across multiple visits, still in simulated clinical examination settings. These studies show that dialogue systems can be trained and assessed systematically; they do not directly establish the safety of autonomous clinical consultations.[^amie][^amie-management]

Virtual cell research likewise requires separating a vision from achieved capability. In its 2026 challenge summary, Arc Institute notes substantial limitations in predicting cell-type-specific perturbation responses. This finding reflects a particular task and evaluation design, not all cell models, but it highlights the distance between high scores and a complete understanding of cellular mechanisms.[^virtual-cell]

## 6. Core Challenges: Why Model Scores Alone Are Not Enough

### 1. Medical Data Are Not Naturally Prepared for Machine Learning

Medical records primarily serve care, not the creation of unbiased, complete research datasets. A missing test result might mean the test was not performed, was unnecessary, was performed elsewhere, or was not stored. These meanings differ. Preparation needs to explain how records arise rather than replace every missing value with the same number.[^bmi][^mimic]

Labels are not necessarily the true disease state. “No recorded cancer diagnosis,” for example, does not necessarily mean sufficient follow-up confirmed the absence of cancer. PANDA distinguishes initial diagnoses from diagnoses after follow-up, illustrating how reference standards and observation windows affect evaluation.[^panda]

### 2. Generalization Across Hospitals, Devices, Time, and Populations

**Distribution Shift (分布偏移)** means deployment data differ in distribution from development data. New scanners, changed examination indications, or moving from a large hospital to primary care can alter the problem a model faces.[^future-ai][^tripod]

A 2021 external validation of an older Epic sepsis model found problems with discrimination and calibration. A 2026 study prospectively validates an updated version across multiple centers. Both the importance of external evaluation and the limits of transferring findings from old versions to all new versions matter.[^sepsis-old][^sepsis-new]

**Calibration (校准)** asks whether predicted probabilities match observed proportions. Among patients assigned about 10% risk, for example, do approximately 10% experience the event over the relevant period? This is different from asking whether a model ranks higher-risk patients ahead of lower-risk patients.[^sepsis-old][^sepsis-new]

### 3. False Positives at Low Prevalence

Sensitivity is the proportion of people with disease who are detected; specificity is the proportion without disease who are correctly classified as negative. Neither is the same as the probability that a positive result actually represents disease.[^masai-interval][^retina]

The following is a **hypothetical example, not the performance of any actual product**:

- Screen 10,000 people at an assumed prevalence of 1%: 100 have the disease and 9,900 do not.
- At 90% sensitivity, 90 cases are detected and 10 are missed.
- At 95% specificity, there are 495 false positives.
- Of 585 positive results, 90 represent disease: the positive predictive value is about 15.4%.

**Positive Predictive Value (阳性预测值, PPV)** is the proportion of positive results that truly represent disease. This example shows that apparently good sensitivity and specificity can still generate many follow-up examinations at low prevalence. Screening evaluation needs to consider missed disease, false positives, invasive examinations, and overdiagnosis together.[^retina][^panda]

Figure 2 separates the four screening outcomes and shows the composition of positive results.

![Hypothetical screening of 10,000 people, including 100 with disease, yields 90 true positives, 10 false negatives, 495 false positives, and 9,405 true negatives. About 15.4% of the 585 positive results represent disease.](/assets/img/posts/01000004/01000004-002.svg)

_**Figure 2. Positive results at low disease prevalence.** This hypothetical example assumes 1% prevalence, 90% sensitivity, and 95% specificity; it does not describe an actual product. A blue circle identifies true positives and a hatched rectangle identifies false positives. The bottom bar is proportional to the two counts. Branch positions, icons, and sizes do not encode population counts. PPV means positive predictive value._

### 4. From Association to Treatment Decisions

**Causal Inference (因果推断)** asks what changes an intervention causes. Observing that patients receiving a drug are more severely ill, for example, does not establish that the drug worsened their illness: more severe patients may have been more likely to receive it. This is a hypothetical illustration, not a finding about a particular drug.

Predicting who is at greater future risk and deciding which treatment will improve whose outcome are different tasks. Treatment recommendations must address treatment selection, comparison groups, and confounding, and should be tested in randomized studies when appropriate. AI and drug interventions need suitable study designs of their own; risk rankings from observational data alone do not justify treatment decisions.[^consort-ai][^rentosertib]

### 5. Hallucinations, Explanations, and Safety Boundaries

A **Hallucination (幻觉)** is generated content that appears plausible but conflicts with facts or supplied material, such as adding a medication the patient never took to a summary or citing a nonexistent paper. Medical systems may also omit negation, doses, allergies, and temporal conditions.[^who-lmm]

Explanations have different levels. A heatmap may indicate where a model focused, but cannot by itself establish that it identified a genuine disease mechanism. Reliable systems require verifiable information sources, clear applicability, and a route to human review when uncertain.[^who-lmm][^decide]

### 6. From a Stronger Model to a Better Workflow

Even a model that detects more suspicious cases may increase clinicians' review burden. Evaluation must consider timely notifications, comprehension, overreliance, and alert fatigue caused by false alarms. DECIDE-AI emphasizes human factors and workflow in early real-world clinical evaluation. It is a reporting guideline, not a certification that following a checklist automatically establishes clinical effectiveness.[^decide]

A useful framework is **development and internal evaluation–external and temporal validation–prospective observation–context-appropriate intervention studies–operational monitoring**. This is not a universal approval sequence every product must follow; it helps distinguish the questions each type of evidence answers.[^tripod][^consort-ai][^gmlp]

Figure 3 pairs the evaluation stages with their respective questions.

![Internal evaluation, external and temporal validation, prospective observation, intervention studies, and operational monitoring address model performance, transferability, workflow fit, patient benefit, and continuing safety. Feedback from monitoring returns to evaluation.](/assets/img/posts/01000004/01000004-003.svg)

_**Figure 3. Evidence from model evaluation to operational monitoring.** Solid arrows organize the main evaluation stages. The dashed loop indicates that operational findings should feed back into evaluation and updates. Different stages answer different questions; internal model scores cannot substitute for evidence of clinical benefit. This is an evidence framework, not a universal regulatory sequence that all products must complete in order._

### 7. Privacy, Regulation, and Long-Term Maintenance

Medical data contain highly sensitive information. Removing names alone does not resolve re-identification, unauthorized access, or secondary use. World Health Organization (世界卫生组织, WHO) guidance emphasizes combining technical development with ethics review, data governance, patient rights, and accountability.[^who-ethics][^who-research]

Product regulation concerns specific uses and risks. The US **Food and Drug Administration (食品药品监督管理局, FDA)** list of AI-enabled devices is not a directory of all medical AI applications. Devices may follow different authorization pathways, and updates to one product can generate multiple entries. Entry counts therefore cannot simply be treated as counts of unique products or rankings of national capability.[^fda-list][^fda-taxonomy]

In China, the NMPA's Center for Medical Device Evaluation issued AI medical device registration review guidance in 2022. Actual development requires checking current requirements for the particular product. Algorithm filing, research publication, and medical device registration are distinct matters, not substitutes for one another.[^nmpa-guidance][^neo]

## 7. China and Other Countries: Compare Specific Capabilities and Directions

“China is a certain number of years behind other countries” is not a useful summary of this field. The United States, United Kingdom, other European countries, and Singapore also have different research structures and should not be treated as one system. The following comparison uses representative results and public platforms, not a statistical survey of every country, company, and laboratory.

### 1. Verifiable Capabilities in China

- **Connecting imaging algorithms with clinical questions.** PANDA brings Chinese research teams and clinical institutions together to study pancreatic lesion detection on non-contrast CT, including multicenter and consecutive-case evaluations. This establishes development capability for a specific task, not suitability for universal population screening.[^panda]
- **Organizing larger-scale clinical research.** GOLDEN BRIDGE II embeds decision support in 77 hospitals and uses subsequent vascular events as its primary outcome. It demonstrates the ability to evaluate beyond offline model scores.[^golden]
- **Translating devices for defined uses.** The 2026 approval of an implantable BCI hand motor function compensation system reflects coordination across technology, manufacturing, clinical research, and review. It does not justify claiming leadership across all BCI subfields.[^neo]
- **Longitudinal cohorts and international collaboration.** The China Kadoorie Biobank (中国慢性病前瞻性研究, CKB) has accumulated data from over 510,000 participants through long-term collaboration with UK institutions. It is inaccurate to say China lacks large-scale medical research resources altogether.[^ckb]

### 2. Reference Points from Representative International Systems

| Dimension | Verifiable reference points and differences | Implications for development and researchers in China |
| --- | --- | --- |
| Original methods and reusable tools | U-Net, nnU-Net, and AlphaFold provide methods or tools reusable across many studies and originate from different countries and institutions. Individual task-specific Chinese results should not simply be equated with these general contributions in count or level.[^unet][^nnunet][^af-two] | Study concrete clinical problems while also building cross-task methods and tools that can be maintained over time. |
| Data organization and reuse | MIMIC provides controlled-access data, documentation, and usage rules; UK Biobank maintains a longitudinal multimodal cohort; China has resources including CKB. These serve different questions and cannot be compared by sample size alone.[^mimic][^ukb][^ckb] | Compare standardization, follow-up, access mechanisms, and reproducibility rather than treating many hospital cases as an automatic usable-data advantage. |
| Clinical effectiveness | Sweden's MASAI studies screening workflows and follow-up; China's GOLDEN BRIDGE II studies stroke decision support and vascular events. Both advance real-world evaluation, but do not establish one national hierarchy of clinical leadership.[^masai-interval][^golden] | Compare diseases, primary endpoints, controls, and findings rather than count high-scoring papers. |
| Neural interfaces and engineering | International brain–spine interface research and China's hand compensation product use different technologies and endpoints. Chinese industrial policy continues to identify electrodes, chips, complete systems, and standards as priorities.[^bsi][^neo][^bci-policy] | Assess decoding, long-term stability, implantation risks, manufacturing, and costs separately. One approved product does not establish the capability of an entire supply chain. |
| Interdisciplinary training and collaboration | Harvard–MIT HST exemplifies sustained collaboration among engineering, medicine, and hospitals. Chinese universities also have varied platforms whose actual participation mechanisms require individual examination.[^hst][^tsinghua][^pku][^sjtu] | Ask whether students can help define problems, obtain authorized data, access clinical feedback, and complete validation. |

UK Biobank's controlled sharing also has security and operational constraints. At the source review date, its application page stated that new applications were temporarily paused while the research analysis platform was being adjusted. It is included as a governance example, not as data available unconditionally at any time.[^ukb-access]

### 3. A More Precise Way to Describe Gaps

A cautious reading of these sources is: **China has verifiable research and translational results in some areas of medical imaging, clinical decision support, and neural interfaces. Representative international teams offer important reference points in general methods, shared resources, and sustained interdisciplinary training. Any specific gap needs to be located in a task, a platform, or a section of the translational pathway.** This is case-based analysis, not a composite ranking of countries.[^panda][^golden][^neo][^nnunet][^hst]

For a proposed project, replace “how many years behind?” with these questions:

1. Is the method competitive on the same data under the same evaluation conditions?
2. Has it been validated in independent hospitals, on different devices, and in later time periods?
3. Has the entire workflow been shown to improve clinically relevant outcomes?
4. Can it be manufactured, deployed, and maintained reliably, with appropriate accountability?
5. To what extent can the data, code, and research process be lawfully reviewed?

These address algorithms, generalization, clinical value, engineering, and research infrastructure separately, providing a better basis for assessing project-level gaps than one overall score.[^future-ai][^intervention]

## 8. Representative Universities and Research Platforms

These are direction-specific starting points, not admissions recommendations or rankings. Names and research scope follow public institutional material. Departments admitting students, supervisors, available places, and degree requirements need to be checked in the relevant year's documents. Listed directions are for orientation, not exclusive descriptions of each university.

### 1. Universities in China

| University | Platforms to examine first | Directions relevant to a computing background |
| --- | --- | --- |
| Tsinghua University | School of Biomedical Engineering, Center for Biomedical Imaging Research, and related neural engineering teams | Medical imaging, neural information analysis, BCIs, and medical devices.[^tsinghua] |
| Peking University | National Institute of Health Data Science and related Health Science Center teams | Healthcare data governance, statistics and risk research, diagnostic and treatment support, and real-world healthcare data analysis.[^pku] |
| Shanghai Jiao Tong University | School of Biomedical Engineering and related medical imaging and image computing platforms | Medical image computing, reconstruction, medical AI, navigation, and intervention.[^sjtu] |
| Fudan University | Institute of Science and Technology for Brain-inspired Intelligence, Institute of Medical Intelligence, and related clinical teams | Brain imaging, computational neuroscience, brain disease analysis, single-cell and spatial omics, and intelligent diagnosis and treatment.[^fudan][^fudan-imi] |
| Zhejiang University | College of Biomedical Engineering and Instrument Science and related interdisciplinary platforms | Medical imaging and analysis, healthcare big data, intelligent devices, and clinical engineering.[^zju] |
| Huazhong University of Science and Technology | Related platforms in the College of Life Science and Technology | Biomedical optics, digital imaging, ultrasound and medical signals, detection devices, and bioinformatics.[^hust] |
| Southeast University | School of Biological Science and Medical Engineering and related intelligent imaging and interventional medicine platforms | Bioinformatics, imaging, brain and learning sciences, and intersections of intelligent care and devices.[^seu] |
| Capital Medical University | Affiliated Beijing Tiantan Hospital and stroke research collaboration networks | Cerebrovascular disease data, image analysis, clinical decision support, and multicenter effectiveness studies.[^golden] |
| Tianjin University | Haihe Laboratory of Brain–Computer Interaction and Human–Machine Integration and clinical partners | Brain–computer interaction, neurorehabilitation, exoskeletons, and brain-controlled systems. Distinguish exploratory clinical research from approved products.[^tju] |
| The Chinese University of Hong Kong | Department of Biomedical Engineering and related medical engineering teams | Medical imaging, image analysis, sensing, robotics, and clinical engineering.[^cuhk] |

### 2. Universities Outside China

| University or collaboration | Platforms to examine first | Directions relevant to a computing background |
| --- | --- | --- |
| Stanford University, United States | Department of Biomedical Data Science (生物医学数据科学系, DBDS) | Healthcare data, machine learning, omics, imaging, and precision health.[^stanford] |
| Harvard University, United States | Department of Biomedical Informatics (生物医学信息学系, DBMI) | Clinical informatics, computational biology, data and knowledge representation, and precision medicine.[^harvard] |
| MIT–Harvard collaboration, United States | Health Sciences and Technology program | Training that combines quantitative methods, engineering, life sciences, and hospital research. HST is an inter-university program, not a separate university.[^hst] |
| Johns Hopkins University, United States | Biomedical Engineering and computer-assisted medicine research platforms | Computational medicine, imaging, neural engineering, robotics, and image-guided interventions.[^hopkins][^jhu-cs] |
| University College London, United Kingdom | Centre for Medical Image Computing (医学图像计算中心, CMIC) and healthcare engineering platforms | Image computing, reconstruction and registration, computational modeling, surgery, and intervention.[^ucl] |
| University of Oxford, United Kingdom | Institute of Biomedical Engineering (生物医学工程研究所, IBME) and related computational teams | Devices, monitoring, imaging, quantitative modeling, and clinical translation.[^oxford] |
| EPFL and Lausanne clinical collaborators, Switzerland | NeuroRestore and related platforms with the University of Lausanne and Lausanne University Hospital | Neural engineering, brain–spine interfaces, neural stimulation, and rehabilitation. Results should not be attributed entirely to one institution.[^epfl][^bsi] |
| National University of Singapore | Department of Biomedical Informatics and School of Computing healthcare informatics teams | Clinical data, medical AI, information systems, health technology, and application evaluation.[^nus] |

### 3. More Specific Criteria than a University Name

Computing students can examine **the concrete problem–supervisor and clinical collaborators–data and experimental conditions–methodological training–validation opportunities–department and degree requirements**, in that order. This is a selection framework based on the technical pathway above, not another ranking.

For image segmentation, ask whether data can be used lawfully, who annotates it, and whether external validation is possible. For protein or drug research, ask about experimental collaborators and validation facilities. For BCIs, investigate how signal processing, hardware, clinical work, and ethics responsibilities are divided. The mere presence of both a computer science school and a medical school does not establish the practical conditions of a particular project.[^gmlp][^hst][^intervention]

## 9. Learning Entry Points for a Computing Background

Choose one main direction from the map above. Completing an entire medical curriculum is not a prerequisite for beginning to engage with a problem.

| Direction | Domain knowledge to add | A small learning task |
| --- | --- | --- |
| Medical imaging | Anatomy, imaging principles, image evaluation, and clinical use | Reproduce a public segmentation task and compare the effects of preprocessing and configuration changes.[^unet][^nnunet] |
| Clinical data | Medical statistics, care timelines, missing-data mechanisms, and outcome definitions | Define a risk prediction task with a clear time of use on lawfully obtained data.[^mimic] |
| Bioinformatics and drugs | Molecular biology, gene expression, structure, and experimental measurement | Analyze cell-type differences or examine confidence and applicability in structure prediction.[^scgpt][^af-two] |
| Devices and neural engineering | Signal processing, control, sensing, real-time systems, and safety engineering | Begin with public signals or simulated data to study decoding and feedback, without conducting human experiments independently.[^hopkins][^bsi] |

These are learning task examples only. No experiments or reproductions were performed for this article. Data accompanying a public paper are not necessarily unrestricted to obtain or redistribute. MIMIC, for example, requires the relevant credentialing, training, and data use agreement procedures.[^mimic][^mimic-access]

For any direction, first state the problem completely: **Who uses the system, at what time, with what information, to make what decision? What harm can errors cause, and what evidence would establish usefulness?** This connects algorithm learning to medical needs.[^gmlp][^future-ai]

## 10. Summary

Computing and medicine can be understood at three levels:

1. **Turning biological and healthcare processes into information that can be studied.** Measurement, recording, imaging, data standards, and cohort building provide the foundation for computation.[^bmi][^hgp][^fhir]
2. **Producing predictions, explanations, and candidate solutions from information.** Imaging models, statistical learning, molecular modeling, and physiological models address different problems; complex models are not the only approach.[^nnunet][^af-three][^heart-twin]
3. **Establishing value through experiments, clinical research, and engineering operation.** A performance gain, a clinical endpoint, and a product authorization each have meaning, but do not substitute for one another.[^decide][^golden][^neo]

The history shows that this is not simply a matter of applying a new algorithm to medical data. The difficult and enduring work connects **problem definition, data quality, computational methods, medical evidence, and real workflows**. Comparisons across countries and choices of university should follow that full pathway as well.[^intervention][^decide]

## References

The sources prioritize original papers, regulatory documents, data platforms, and official university descriptions. Interpret findings within their particular populations, tasks, versions, and dates.

[^bmi]: McWilliams School of Biomedical Informatics at UTHealth Houston. [What is Biomedical Informatics?](https://sbmi.uth.edu/about/what-is-bmi.htm). Introduces the field and the relationships among data, information, and knowledge.
[^history]: Edward H. Shortliffe. [Stanford Biomedical Data Science Seminar, 2021](https://med.stanford.edu/content/dam/sm/dbds/documents/biostats-workshop/Stanford-DBDS-Seminar---Shortliffe---4Feb2021.pdf). A first-person retrospective on early medical AI and interdisciplinary teams.
[^ledley]: Robert S. Ledley, Lee B. Lusted. [Reasoning Foundations of Medical Diagnosis](https://doi.org/10.1126/science.130.3366.9). *Science*, 130, 9–21, 1959.
[^mycin]: Edward H. Shortliffe. [Mycin: A Knowledge-Based Computer Program Applied to Infectious Diseases](https://pmc.ncbi.nlm.nih.gov/articles/PMC2464549/). 1977.
[^imaging-history]: US National Library of Medicine. [Visible Proofs: Key accomplishments—radiology](https://www.nlm.nih.gov/exhibition/visibleproofs/galleries/technologies/radiology_image_2.html). History of CT, MRI, and the related Nobel Prizes.
[^hgp]: US National Human Genome Research Institute. [Human Genome Project](https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genome-project). Distinguishes the essentially complete 2003 sequence from later gap-closing work.
[^unet]: Olaf Ronneberger, Philipp Fischer, Thomas Brox. [U-Net: Convolutional Networks for Biomedical Image Segmentation](https://arxiv.org/abs/1505.04597). 2015.
[^nnunet]: Fabian Isensee et al. [nnU-Net: a self-configuring method for deep learning-based biomedical image segmentation](https://doi.org/10.1038/s41592-020-01008-z). *Nature Methods*, 18, 203–211, 2021. Published online on December 7, 2020.
[^pancreas]: FDA. [The Artificial Pancreas Device System](https://www.fda.gov/medical-devices/consumer-products/artificial-pancreas-device-system). Describes the first hybrid closed-loop system approved on September 28, 2016.
[^pancreas-nih]: US National Institute of Diabetes and Digestive and Kidney Diseases. [Story of Discovery—Artificial Pancreas for Managing Type 1 Diabetes](https://www.niddk.nih.gov/news/archive/2017/story-discovery-artificial-pancreas-managing-type1-diabetes). Includes hybrid closed-loop operation and required manual inputs.
[^retina]: FDA. [De Novo Classification Request for IDx-DR, DEN180001](https://www.accessdata.fda.gov/cdrh_docs/reviews/DEN180001.pdf). Original review documents with the population, equipment requirements, and limitations. January 12, 2018, on the first page is the De Novo request date, not the marketing authorization date.
[^af-two]: John Jumper et al. [Highly accurate protein structure prediction with AlphaFold](https://www.nature.com/articles/s41586-021-03819-2). *Nature*, 596, 583–589, 2021.
[^af-three]: Josh Abramson et al. [Accurate structure prediction of biomolecular interactions with AlphaFold 3](https://www.nature.com/articles/s41586-024-07487-w). *Nature*, 630, 493–500, 2024.
[^medsam]: Jun Ma et al. [Segment anything in medical images](https://www.nature.com/articles/s41467-024-44824-z). *Nature Communications*, 15, 654, 2024.
[^gigapath]: Hanwen Xu et al. [A whole-slide foundation model for digital pathology from real-world data](https://www.nature.com/articles/s41586-024-07441-w). *Nature*, 630, 181–188, 2024.
[^scgpt]: Haotian Cui et al. [scGPT: toward building a foundation model for single-cell multi-omics using generative AI](https://www.nature.com/articles/s41592-024-02201-0). *Nature Methods*, 21, 1470–1480, 2024.
[^virtual-cell]: Arc Institute. [Virtual Cell Challenge 2026: Winners and Wrap-Up](https://arcinstitute.org/news/virtual-cell-challenge-2026-wrap-up). The challenge organizer's summary of tasks, results, and limitations for a specific benchmark.
[^amie]: Tao Tu et al. [Towards conversational diagnostic artificial intelligence](https://www.nature.com/articles/s41586-025-08866-7). *Nature*, 642, 442–450, 2025. Distinguish the 2024 preprint from the 2025 journal publication.
[^amie-management]: Valentin Liévin et al. [Towards conversational artificial intelligence for disease management](https://www.nature.com/articles/s41586-026-10764-5). *Nature*, 655, 1292–1299, 2026. Published on June 17, 2026; uses simulated multi-visit assessments.
[^masai-screen]: Veronica Hernström et al. [Screening performance and characteristics of breast cancer detected in the Mammography Screening with Artificial Intelligence trial (MASAI)](https://doi.org/10.1016/S2589-7500(24)00267-X). *The Lancet Digital Health*, 2025.
[^masai-interval]: Jessie Gommers et al. [Interval cancer, sensitivity, and specificity comparing AI-supported mammography screening with standard double reading without AI in the MASAI study](https://doi.org/10.1016/S0140-6736(25)02464-X). *The Lancet*, 407, 505–514, 2026.
[^golden]: Xinmiao Zhang et al. [Effect of a clinical decision support system on stroke care quality and outcomes in patients with acute ischaemic stroke (GOLDEN BRIDGE II): cluster randomised clinical trial](https://www.bmj.com/content/392/bmj-2025-085810). *BMJ*, 392:e085810, 2026. See also the [full published paper hosted by Capital Medical University](https://www.ccmu.edu.cn/docs/2026-03/1cb2f4b5462c43f8a986927d2adc8400.pdf).
[^rentosertib]: Zuojun Xu et al. [A generative AI-discovered TNIK inhibitor for idiopathic pulmonary fibrosis: a randomized phase 2a trial](https://www.nature.com/articles/s41591-025-03743-2). *Nature Medicine*, 31, 2602–2610, 2025.
[^bsi]: Henri Lorach et al. [Walking naturally after spinal cord injury using a brain–spine interface](https://www.nature.com/articles/s41586-023-06094-5). *Nature*, 618, 126–133, 2023.
[^neo]: National Medical Products Administration. [首款侵入式脑机接口医疗器械获批上市](https://www.nmpa.gov.cn/directory/web/nmpa/zhuanti/zt2023/ypgzhlfzh/shypqxgg/ggjzcx/20260313134742156.html). March 13, 2026. Includes product components, intended use, and patient eligibility.
[^heart-twin]: Kaan Sel et al. [Building Digital Twins for Cardiovascular Health: From Principles to Clinical Impact](https://pubmed.ncbi.nlm.nih.gov/39087582/). *Journal of the American Heart Association*, 13:e031981, 2024. Discusses principles, validation, and uncertainty requirements for cardiovascular digital twins.
[^fhir]: HL7. [FHIR Overview](https://fhir.hl7.org/fhir/overview.html). Official overview of the healthcare information exchange standard.
[^federated]: Ittai Dayan et al. [Federated learning for predicting clinical outcomes in patients with COVID-19](https://doi.org/10.1038/s41591-021-01506-3). *Nature Medicine*, 27, 1735–1743, 2021.
[^decide]: Baptiste Vasey et al. [Reporting guideline for the early-stage clinical evaluation of decision support systems driven by artificial intelligence: DECIDE-AI](https://www.nature.com/articles/s41591-022-01772-9). *Nature Medicine*, 28, 924–933, 2022.
[^tripod]: Gary S. Collins et al. [TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods](https://www.bmj.com/content/385/bmj-2023-078378). *BMJ*, 385:e078378, 2024.
[^consort-ai]: Xiaoxuan Liu et al. [Reporting guidelines for clinical trial reports for interventions involving artificial intelligence: the CONSORT-AI extension](https://www.nature.com/articles/s41591-020-1034-x). *Nature Medicine*, 26, 1364–1374, 2020.
[^gmlp]: FDA. [Good Machine Learning Practice for Medical Device Development: Guiding Principles](https://www.fda.gov/medical-devices/artificial-intelligence-enabled-medical-devices/good-machine-learning-practice-medical-device-development-guiding-principles). Introduces the guiding principles issued by the International Medical Device Regulators Forum in 2025 and their lifecycle framework.
[^future-ai]: Karim Lekadir et al. [FUTURE-AI: international consensus guideline for trustworthy and deployable artificial intelligence in healthcare](https://www.bmj.com/content/388/bmj-2024-081554). *BMJ*, 388:e081554, 2025.
[^sepsis-old]: Andrew Wong et al. [External Validation of a Widely Implemented Proprietary Sepsis Prediction Model in Hospitalized Patients](https://doi.org/10.1001/jamainternmed.2021.2626). *JAMA Internal Medicine*, 2021. Findings concern the older model version evaluated in this study.
[^sepsis-new]: [Multicenter Prospective Validation of an Updated Proprietary Sepsis Prediction Model](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2845595). *JAMA Network Open*, 9:e260181, 2026. Multicenter prospective validation of an updated version.
[^who-lmm]: World Health Organization. [Ethics and governance of artificial intelligence for health: large multi-modal models](https://www.who.int/publications/i/item/9789240084759). 2024.
[^who-ethics]: World Health Organization. [Ethics and governance of artificial intelligence for health](https://www.who.int/publications/i/item/9789240029200). 2021.
[^who-research]: World Health Organization. [Artificial intelligence-related health research: ethics review and oversight](https://www.who.int/publications/i/item/9789240124073). July 21, 2026.
[^fda-list]: FDA. [List of Artificial Intelligence-Enabled Medical Devices](https://www.fda.gov/medical-devices/artificial-intelligence-enabled-medical-devices/list-artificial-intelligence-enabled-medical-devices). An evolving list of devices authorized for the US market, not a count of all medical AI activity.
[^fda-taxonomy]: Rohan Singh et al. [How AI is used in FDA-authorized medical devices: a taxonomy across 1,016 authorizations](https://www.nature.com/articles/s41746-025-01800-1). *npj Digital Medicine*, 2025. An analysis of the source list distinguishing authorization entries from deduplicated devices.
[^nmpa-guidance]: NMPA Center for Medical Device Evaluation. [关于发布人工智能医疗器械注册审查指导原则的通告（2022年第8号）](https://www.cncsdr.org/ggtz/ggzz/202203/t20220311_304188.html). The linked page reproduces the Center's notice on the website of the China Society for Drug Regulation.
[^panda]: Kai Cao et al. [Large-scale pancreatic cancer detection via non-contrast CT and deep learning](https://www.nature.com/articles/s41591-023-02640-w). *Nature Medicine*, 29, 3033–3043, 2023.
[^mimic]: PhysioNet. [MIMIC-IV](https://physionet.org/content/mimiciv/). Includes data organization, de-identification, usage restrictions, and access conditions.
[^mimic-access]: MIMIC documentation. [How do I access MIMIC?](https://mimic.mit.edu/docs/faq/how-to-get-access.html).
[^ukb]: UK Biobank. [About our data](https://www.ukbiobank.ac.uk/about-our-data/). Describes the longitudinal multimodal cohort and controlled Research Analysis Platform.
[^ukb-access]: UK Biobank. [Apply for access](https://www.ukbiobank.ac.uk/use-our-data/apply-for-access/). A changing page that stated new applications were temporarily paused at the article's source review date.
[^ckb]: China Kadoorie Biobank. [Aims and rationale](https://www.ckbiobank.org/about-us/aims-and-rationale); Peking University. [中国慢性病前瞻性研究项目简介](https://ckbiobank.pku.edu.cn/xmgk/xmjj.htm).
[^bci-policy]: Ministry of Industry and Information Technology and six other Chinese government departments. [关于推动脑机接口产业创新发展的实施意见](https://www.miit.gov.cn/jgsj/kjs/wjfb/art/2025/art_438e059801414869abc50abdb06eeac6.html). 2025. Policy targets are not equivalent to achieved technical results.
[^intervention]: Sébastien Ourselin et al. [From computer-assisted intervention research to clinical impact: The need for a holistic approach](https://discovery.ucl.ac.uk/id/eprint/1498828/1/2016-MedIAAnniversary-HolisticCAI-Ourselin.pdf). *Medical Image Analysis*, 2016. Discusses the full pathway from intervention methods to clinical impact.
[^tsinghua]: Tsinghua University. [生物医学工程学院概况](https://bme.tsinghua.edu.cn/info/1003/1031.htm); [生物医学影像研究中心发展历程](https://cbir.bme.tsinghua.edu.cn/zxgk/fzlc.htm).
[^pku]: Peking University. [健康医疗大数据国家研究院简介](https://www.nihds.pku.edu.cn/yjyjs1/jj.htm).
[^sjtu]: Shanghai Jiao Tong University. [生物医学工程学院研究平台](https://bme.sjtu.edu.cn/Web/AgencyDetails/239); [医学图像计算实验室](https://mic.sjtu.edu.cn/).
[^fudan]: Fudan University. [类脑智能科学与技术研究院简介](https://istbi.fudan.edu.cn/info/1123/3977.htm).
[^fudan-imi]: Fudan University. [智能医学研究院公开介绍](https://imi.fudan.edu.cn/yjygk/rencaizhaop/PIzp.htm).
[^zju]: Zhejiang University. [生物医学工程与仪器科学学院平台介绍](https://atc.zju.edu.cn/about/detail-38.html); [医学成像与图像分析团队主页](https://mypage.zju.edu.cn/0003436).
[^hust]: Huazhong University of Science and Technology. [生命科学与技术学院院史回眸](https://life.hust.edu.cn/life/xygk/yshm.htm).
[^seu]: Southeast University. [生物科学与医学工程学院简介](https://bme.seu.edu.cn/xyzj/7991/list.htm); [智能影像与介入医学相关研究方向](https://image.seu.edu.cn/yjfx/list.htm).
[^tju]: Tianjin University. [非侵入式脑机接口临床研究项目完成备案](https://news.tju.edu.cn/info/1003/619659.htm). November 5, 2026. This is clinical study registration, not product marketing authorization.
[^cuhk]: The Chinese University of Hong Kong. [Advanced Biomedical Imaging Laboratory](https://www.bme.cuhk.edu.hk/yuan/openings.html); [工程学院2025年介绍中的生物医学工程部分](https://www7.erg.cuhk.edu.hk/erg/sites/default/files/Admission_Brochure_2025.pdf).
[^stanford]: Stanford University. [Department of Biomedical Data Science](https://dbds.stanford.edu/).
[^harvard]: Harvard Medical School. [About the Department of Biomedical Informatics](https://dbmi.hms.harvard.edu/about-dbmi).
[^hst]: Harvard–MIT. [About Health Sciences and Technology](https://hst.mit.edu/about).
[^hopkins]: Johns Hopkins University. [Biomedical Engineering Research](https://www.bme.jhu.edu/research/).
[^jhu-imaging]: Johns Hopkins University. [Imaging & Medical Devices](https://www.bme.jhu.edu/research/research-areas/imaging-and-medical-devices/).
[^jhu-cs]: Johns Hopkins University. [Computer-Assisted Medicine](https://www.cs.jhu.edu/research/computer-assisted-medicine/).
[^ucl]: UCLH Biomedical Research Centre. [Healthcare Engineering and Imaging: Our Infrastructure](https://www.uclhospitals.brc.nihr.ac.uk/healthcare-engineering-and-imaging-hei/our-infrastructure).
[^oxford]: University of Oxford. [Institute of Biomedical Engineering](https://ibme.ox.ac.uk/).
[^epfl]: EPFL. [NeuroRestore Center: aimed at restoring lost neurological function](https://actu.epfl.ch/news/neurorestore-center-aimed-at-restoring-lost-neur-3/).
[^nus]: National University of Singapore. [Department of Biomedical Informatics—Research](https://medicine.nus.edu.sg/dbmi/research/); [School of Computing—Healthcare Informatics](https://www.comp.nus.edu.sg/disa/research/his/).
