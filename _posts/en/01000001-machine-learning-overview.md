---
lang: en
translation_key: "01000001"
slug: machine-learning-overview
title: An Introduction to Machine Learning
date: 2026-11-23 00:00:00 +0800
categories: [Study Notes, Machine Learning]
tags: [Machine Learning, Deep Learning, Getting Started]
description: An introduction to learning paradigms, practical tasks, models, and training algorithms, with a problem-first approach to choosing methods.
toc: true
---

Machine learning (ML) enables computers to learn patterns from data or experience and use them to make predictions, recognize objects, discover structure, or generate content. It helps address problems where writing a complete set of rules by hand is difficult. Common applications include computer vision, natural language processing, recommendation systems, and forecasting.[^intro][^glossary]

The field contains many names: supervised learning, clustering, random forests, neural networks, Transformers, gradient descent, and more. Memorizing them as a list of algorithms can quickly become confusing.

A clearer approach is to ask four questions: **What problem are we trying to solve? What data and feedback do we have? What model can represent the relevant relationships? How will we train it?**

## 1. What Is Machine Learning?

Machine learning studies how computers can acquire the ability to perform tasks by learning from data or interacting with an environment. A trained model can make predictions, recognize patterns, discover structure, or generate content.[^intro]

Consider deciding whether an email is spam:

- **Handwritten rules:** A person specifies suspicious words or sender characteristics.
- **Machine learning:** A model learns the relationship between email features and categories from historical emails and their labels.
- **A practical system:** Rules and learned models can work together.

A central concern is **generalization**: how well a model handles previously unseen data relevant to its intended use. Memorizing training examples alone does not establish that ability. Separating training, validation, and test data helps assess it.[^validation]

### How Machine Learning and Deep Learning Are Related

Deep learning (DL) is a branch of machine learning that primarily uses multilayer neural networks to learn representations of data. It describes an approach to modeling rather than a learning paradigm alongside supervised or unsupervised learning. Neural networks can be used within several learning paradigms.[^glossary]

![Machine learning contains deep learning; tree, linear, and neural network sketches illustrate model families.](/assets/img/posts/01000001/01000001-001.svg)

_**Figure 1. Machine learning and deep learning.** Deep learning is a subset of machine learning. The model families on the right include tree models, linear models, and neural networks; neural networks may be shallow or deep._

## 2. Distinguishing Tasks, Methods, Models, and Algorithms

These terms sometimes overlap in papers and engineering practice. The following distinctions provide a useful starting point.

| Level | Main question | Examples |
| --- | --- | --- |
| Problem or task | What should the system output? | A category, a number, groups, a ranking, text, or an action |
| Learning paradigm | What feedback supports learning? | Supervised, unsupervised, semi-supervised, self-supervised, or reinforcement learning |
| Method or strategy | What overall approach do we take? | Ensemble learning, transfer learning, or contrastive learning |
| Model | What structure represents relationships or a data distribution? | Linear models, tree models, neural networks, or mixture models |
| Learning or optimization algorithm | How do we determine model parameters or a policy? | Gradient descent, expectation–maximization (EM), tree splitting, or Q-learning |

For example:

> Identifying an animal's species is a **classification task**. Learning from manually labeled examples is **supervised learning**. Choosing logistic regression specifies a **model**. Fitting its parameters through iterative optimization is the training process.[^linear]

Several models may solve the same task, and one model family may support several tasks. Despite its name, logistic regression is typically used for classification. Gradient descent is an optimization method rather than a classification model.[^linear][^optimization]

### Thinking in Terms of Input → Model or Algorithm → Output

Many machine learning tasks follow a general structure: **`input → model or algorithm → output`**. The input supplies information, a model or algorithm processes it, and the output provides a result.[^workflow]

We can write this as `output = f(input)`, or `ŷ = f(x)`. Here, `x` is the input, `f` is the processing function, and `ŷ` is the result. Inputs may be numbers, vectors, images, text, or entire datasets. Outputs may be predicted values, categories, groups, rankings, or generated content.

Examples include:

- **Classification:** An animal image → a classification model → a predicted species.
- **Regression:** A property's size, location, and other features → a regression model → a predicted price.
- **Clustering:** Samples and their features → a clustering algorithm → groups of samples.
- **Training:** Training data and training settings → a learning algorithm → a trained model.

Multiple inputs can be written as `f(x₁, x₂, x₃)` or collectively represented by `x`. Connecting several stages gives a complete pipeline: **`raw data → preprocessing → model → output processing → final output`**.[^workflow]

This perspective keeps attention on three essentials: **what information is available, how it is processed, and what result is produced.**

![Inference maps a cat image through a fixed-weight classifier to the class Cat; training updates model weights using labeled cat and dog images.](/assets/img/posts/01000001/01000001-002.svg)

_**Figure 2. Inputs and outputs in inference and training.** **a.** A fixed-weight classifier maps an image to a predicted class. **b.** A learning algorithm updates weights using labeled data to produce a trained model. θ denotes model parameters. The neural network is an illustrative model family._

## 3. A General Machine Learning Workflow

### 1. From a Practical Problem to a Usable System

The following workflow focuses on common offline modeling tasks. It is iterative, and the individual steps should be adapted to the task.[^workflow][^rules]

```text
Define the problem, use case, and evaluation criteria
                         ↓
Collect and understand data, checking quality and labels
                         ↓
Design training, validation, and test splits
                         ↓
Build a baseline, including preprocessing, features, and a model
                         ↓
Fit on training data, then compare and tune on validation data
                         ↓
Evaluate the selected approach on independent test data
                         ↓
Deploy or analyze as needed, then iterate using feedback
```

The main stages are:

1. **Define the problem:** Specify what to predict, discover, or generate, who will use the results, and the costs of false alarms, missed cases, or latency. Establish evaluation criteria before selecting a model.
2. **Prepare the data:** Examine sources, missing values, duplicates, label quality, and sample coverage. Bias introduced during collection requires explicit attention.
3. **Design data splits:** Choose random, grouped, or time-based splits to suit the task. Check for duplicate or closely related samples across splits. Exploration and cleaning should respect these boundaries, with test data reserved for final evaluation.[^validation][^pitfalls]
4. **Build a complete baseline:** Start with a simple model or rule-based approach. Treat preprocessing, feature extraction, the model, and output processing as one pipeline. Apply steps such as standardization when the model and task call for them.[^workflow]
5. **Train and validate:** Fit the model and data transformations on training data. Compare models, hyperparameters, and thresholds using a validation set or cross-validation. Error analysis may lead back to data preparation, feature design, or the task definition.[^pitfalls][^validation]
6. **Run the final test:** Evaluate the selected approach on held-out test data. Repeatedly changing the system in response to test results compromises the independence of that test. During cross-validation, fit preprocessing separately within each training fold.[^validation][^pitfalls]
7. **Use and monitor the results:** Some tasks produce research or analytical findings rather than a deployed service. For deployment, save preprocessing together with the model, keep inference consistent with training, and monitor changes in data and performance.[^pitfalls][^rules]

![A machine learning workflow separates training, validation, and testing, with feedback from validation to data preparation or model design.](/assets/img/posts/01000001/01000001-003.svg)

_**Figure 3. A general machine learning workflow.** Blue solid, orange dashed, and green dotted lines indicate the use of training, validation, and test data, respectively. Gray dashed arrows return from validation and error analysis to data preparation or model design. After selection, independent test data evaluate the fixed preprocessing and model pipeline._

### 2. Training, Inference, and Evaluation

The workflow contains three distinct processes:[^workflow][^validation]

```text
Training:   Training data + model structure / objective / training algorithm
            → fitted model and preprocessing components
Inference:  New input → fitted preprocessing / feature extraction
            → model → prediction or generated output
Evaluation: Results + task-appropriate reference information
            → metrics, error analysis, and an assessment of practical value
```

For standardization, estimate the mean and standard deviation from training data and reuse them for validation, testing, and new inputs. Fitting on the full dataset leaks information, while fitting each split separately makes the transformations inconsistent. A pipeline helps connect the steps and reduce both risks.[^pitfalls]

Reference information depends on the task. Supervised predictions can be compared with labels. Unsupervised results may require internal metrics, external labels, and human inspection.[^metrics]

### 3. Common Variations

Learning paradigms affect the workflow in different ways.

| Setting | Main changes | Important considerations |
| --- | --- | --- |
| Unsupervised learning or exploratory analysis | Labels may be unavailable. The objective may involve grouping, representations, or structural analysis. | Examine stability and interpretability. Claims about new data also require an appropriate generalization assessment.[^unsupervised] |
| Self-supervised pretraining and transfer learning | Learn representations on a pretraining task, then fine-tune on a target task. Alternatively, freeze the feature extractor and train the downstream component. | Use independent validation and test data for the target task.[^bert][^transfer] |
| Semi-supervised learning | Combine a small labeled dataset with a larger unlabeled dataset, potentially generating pseudo-labels iteratively. | Check pseudo-label quality and whether the use of unlabeled data matches the evaluation setting.[^semi] |
| Online or incremental learning | Update a model as new data arrive rather than training only once offline. | Use methods that support incremental updates. Preserve the order of prediction followed by feedback during evaluation.[^streaming] |
| Reinforcement learning | Experience collection, action selection, and policy updates form an interaction loop. The current policy affects the data collected. | Design and assess rewards, exploration costs, and long-term outcomes.[^rl] |
| Direct use of a pretrained model | Local training may be unnecessary. The focus shifts to input preparation, inference, and task adaptation. | Validate quality, cost, and constraints in the intended application. Distinguish inference from further training.[^transfer] |

These variations can be combined. A practical system may also combine several models, retrieval components, or rules. **The core workflow is about defining objectives, respecting data boundaries, gathering reliable evidence, and iterating on feedback.**

## 4. Learning Paradigms: Where Does the Learning Signal Come From?

### 1. Supervised Learning: Learning from Labeled Examples

Training data contain inputs and targets, also called labels. Examples include emails paired with spam labels or device measurements paired with subsequent failure outcomes. The model learns a mapping from inputs to targets. Classification and regression are common tasks.[^intro]

- **Classification** predicts a category, such as the type of object in an image.
- **Regression** predicts a numerical value, such as the time needed to complete a task.

Labels may come from manual annotation, later events, business records, or sensor measurements. A key question is whether the target will be unknown when a real prediction is made.

### 2. Unsupervised Learning: Finding Structure without Task Labels

When samples have no predefined target labels, we can study how they form groups, whether their distribution has a lower-dimensional structure, or which samples depart from common patterns. Clustering, dimensionality reduction, and density estimation are common examples.[^unsupervised]

For instance, articles or readers can be grouped by content and browsing behavior. **A cluster produced by an algorithm requires domain interpretation before it can be treated as a meaningful real-world category.** Calling one cluster “high-value users” is a hypothesis to investigate.[^clustering]

### 3. Semi-Supervised Learning: Combining Labeled and Unlabeled Data

When annotation is expensive and unlabeled data are plentiful, approaches such as pseudo-labeling, self-training, or label propagation may help. Labeled examples establish the task, while unlabeled examples provide additional information about data structure.[^semi]

The benefit depends on the setting. A mismatch between unlabeled data and the target application, or repeated reinforcement of incorrect pseudo-labels, can reduce performance.

### 4. Self-Supervised Learning: Constructing Targets from the Data

Self-supervised learning constructs supervision from the data themselves. A model might recover masked words or learn relationships between augmented views of the same image. Bidirectional Encoder Representations from Transformers (BERT) and the visual contrastive learning framework SimCLR are representative examples.[^bert][^simclr]

The learned representations can support downstream tasks such as classification and retrieval. This provides a basis for the common workflow of pretraining followed by task-specific fine-tuning.[^bert][^transfer]

### 5. Reinforcement Learning: Learning Long-Term Decisions through Actions and Rewards

In reinforcement learning (RL), an agent interacts with an environment: it observes a state, chooses an action, receives a reward, and learns to improve its expected cumulative return. Actions can affect future states and opportunities as well as immediate outcomes.[^rl]

Game playing, control, and scheduling can be modeled this way. Representative methods include Q-learning, State–Action–Reward–State–Action (SARSA), and policy gradients. Actor–critic methods combine policy learning with value estimation. Exploration costs, reward design, and training stability are practical challenges.[^rl]

![An agent sends an action to a grid-navigation environment and receives the next state and a reward.](/assets/img/posts/01000001/01000001-004.svg)

_**Figure 4. The reinforcement learning interaction loop.** At time t, the agent takes action aₜ, and the environment returns the next state sₜ₊₁ and reward rₜ₊₁. Grid navigation illustrates the interaction only._

### 6. Overlapping and Combined Learning Signals

These paradigms describe different aspects of labels, learning signals, and feedback. A system can combine them through **joint training** or **training in stages**.

| Example | Paradigms involved | How they are combined |
| --- | --- | --- |
| Deep Q-learning from Demonstrations (DQfD) | Supervised learning + reinforcement learning | Learn from demonstrated actions while using rewards and temporal-difference targets to estimate action values. The objectives are combined during training.[^dqfd] |
| The original AlphaGo | Supervised learning → reinforcement learning | Learn moves from human games, then improve through self-play in a later training stage.[^alphago] |
| Self-supervised pretraining followed by classification fine-tuning | Self-supervised learning → supervised learning | First learn representations from constructed targets, then train on labeled classification data. BERT is a representative example.[^bert] |
| Semi-supervised self-training | Supervised learning components + unlabeled data | Train a classifier on labeled examples, generate pseudo-labels for unlabeled examples, and continue training. The overall procedure is semi-supervised learning.[^semi] |

![Labels, unlabeled samples, constructed targets, and rewards illustrate learning signals; two chains show staged combinations.](/assets/img/posts/01000001/01000001-005.svg)

_**Figure 5. Learning signals and combinations.** **a.** Labeled samples. **b.** Unlabeled data. **c.** Targets constructed from the original data. **d.** Interaction rewards. **e.** Two examples of staged training. These signals can be combined and do not define mutually exclusive task categories._

## 5. Common Practical Tasks

### 1. Classification and Regression: Predicting a Known Target

The following are candidate approaches rather than fixed rules mapping each task to one algorithm.[^supervised]

| Task | Output | Common models or methods | A useful starting baseline |
| --- | --- | --- | --- |
| Binary or multiclass classification | A category or class probabilities | Logistic regression, naive Bayes, support vector machines (SVMs), tree models, or neural networks | Predict the majority class, then compare a simple model |
| Multilabel classification | Several labels for one sample | Multiple binary classifiers or multi-output models | Establish which labels can apply simultaneously |
| Continuous-value prediction | A number | Linear regression, ridge regression, least absolute shrinkage and selection operator (lasso) regression, support vector regression (SVR), random forest regression, or gradient-boosted trees | Predict the mean or median, then compare a linear model |

Logistic and linear regression provide interpretable starting points. Ridge and lasso add different forms of regularization. Random forests and gradient-boosted trees are both ensemble methods, but they combine and train their component models differently. Both support classification and regression.[^linear][^ensemble]

Data format also matters. Linear and tree-based models are useful candidates for tabular data. Image tasks may benefit from fine-tuning a pretrained vision network.[^transfer]

![Classification uses circles and triangles for two classes and a decision boundary; regression fits a line to continuous input-target pairs.](/assets/img/posts/01000001/01000001-006.svg)

_**Figure 6. Classification and regression outputs.** **a.** Discrete classes in feature space, with an illustrative dashed decision boundary. **b.** Prediction of a continuous target y from input x, with a least-squares line fitted to the samples. The synthetic data are teaching examples, not experimental results._

### 2. Clustering: Discovering Groups without Predefined Categories

Examples include grouping article topics, image representations, or behavior patterns. Common methods make different assumptions.[^clustering]

| Method | Basic idea | Important considerations |
| --- | --- | --- |
| K-means | Assign samples to centers to reduce within-cluster squared distances | Requires a cluster count and is sensitive to feature scales and outliers |
| Hierarchical clustering | Merge or split groups to form a hierarchy | Distance and linkage choices affect the result. Large datasets can be expensive to process. |
| Density-Based Spatial Clustering of Applications with Noise (DBSCAN) | Form clusters using local density and identify noise points | Parameter selection is harder with varying densities or high-dimensional data |
| Gaussian mixture model (GMM) | Represent a distribution using several Gaussian components | Supports soft assignments, with assumptions about distributions and component counts to assess |

Before clustering, define what similarity means. Pixel distances, text-vector similarity, and distances between behavioral features capture different relationships.

![The same 153 synthetic samples form a ring, a central group, and outliers; K-means partitions them using two centroids, while DBSCAN identifies two clusters and five noise points.](/assets/img/posts/01000001/01000001-007.svg)

_**Figure 7. Clustering the same data.** **a.** The 153 synthetic two-dimensional samples. **b.** K-means with k = 2, random seed 7, and 20 initializations; crosses mark centroids. **c.** DBSCAN with Euclidean distance, ε = 0.42, and min_samples = 5 yields two clusters and five noise points, marked by crosses. Colors represent cluster indices within each algorithm, not semantic classes._

### 3. Dimensionality Reduction and Representation Learning

Principal component analysis (PCA) uses linear projections to retain as much variance as possible, making it useful for compression and exploration. Directions of high variance are not necessarily the most useful for classification, and projection differs from simply deleting redundant columns.[^decomposition]

An autoencoder learns an encoded representation through reconstruction. Contrastive learning can learn representations from relationships between different views. These representations can become inputs to classification, retrieval, or clustering, making representation learning and the final task two connected stages.[^unsupervised][^simclr]

A visually separated two-dimensional plot provides exploratory evidence. Task-specific metrics and independent data are still needed to assess performance.

![Two-dimensional samples project orthogonally onto the first principal component; the right panel shows the resulting one-dimensional scores.](/assets/img/posts/01000001/01000001-008.svg)

_**Figure 8. One-dimensional PCA projection.** **a.** For 23 synthetic samples, blue points are the original observations and orange points their orthogonal projections onto the first principal component; gray dashed lines connect them. **b.** Scores are z = (x − μ) · v₁, where μ is the sample mean and v₁ the first principal component unit direction. This direction explains approximately 96.8% of the variance here, without guaranteeing usefulness for classification._

### 4. Anomaly Detection: Identifying Unusual Samples

Anomaly detection can help screen for equipment faults, unusual logs, or data quality issues. Common approaches include Isolation Forest, Local Outlier Factor (LOF), one-class SVMs, and reconstruction-error methods.[^outliers]

Distinguish three settings:

- **Normal and anomalous examples are labeled:** Supervised classification may be appropriate.
- **Training data are mostly normal:** Novelty detection may be appropriate.
- **Training data contain anomalies:** Outlier detection must account for contamination in the training set.

Rarity alone does not establish that an observation is wrong or harmful. Model scores usually require thresholds and human review. Methods also differ in how they handle training and new samples. For example, LOF's novelty-detection mode has specific restrictions on scoring the original training set.[^outliers]

### 5. Recommendation, Ranking, and Retrieval

Recommending articles or ranking search results can involve content-based similarity, collaborative filtering, or vector representations. A common pipeline is **candidate generation → scoring and ranking → re-ranking for diversity, freshness, or other requirements**.[^recommendation][^retrieval]

These tasks emphasize the usefulness of the highest-ranked results. Click logs require careful interpretation: users can only click items they have seen, so the display policy influences the observed data.

### 6. Time Series Forecasting

Forecasting uses past information to predict future outcomes, such as website traffic, equipment load, or demand. It can be formulated as regression using past observations, time features, and information available at prediction time. Linear models, tree models, and neural networks are all candidates.

A defining requirement is **temporal validity**: future statistics and features that become available later must stay outside a prediction's inputs. Chronological holdouts or rolling validation can preserve this constraint during evaluation.[^validation]

![Three expanding-window folds train on time steps 1–6, 1–9, and 1–12 and validate on the following three steps; dashed vertical lines mark forecast origins.](/assets/img/posts/01000001/01000001-009.svg)

_**Figure 9. Expanding-window validation for time series.** The training windows cover steps 1–6, 1–9, and 1–12, each followed by three validation steps. Blue indicates training, orange validation, and gray later data unavailable at that forecast origin. Vertical dashed lines mark forecast origins. Preprocessing is fitted only on the training range of each fold._

### 7. Generation: Producing New Text, Images, and Other Content

Generative tasks produce sequences or samples rather than selecting an answer from a fixed set. Common approaches include autoregressive generation, variational autoencoders (VAEs),[^vae] generative adversarial networks (GANs),[^gan] and diffusion models. A representative diffusion approach learns a denoising process and generates images step by step. Pony Diffusion V6 XL is one model to explore as an example.[^pony-v6][^glossary][^diffusion]

Generation and classification are not completely separate: the same pretrained representations can support several tasks. Fluent generation does not establish factual accuracy, and a few showcase examples are insufficient for judging system quality.

![Four pixel grids progress from noise to a simple cat face as a conceptual denoising illustration, not actual generative-model output.](/assets/img/posts/01000001/01000001-010.svg)

_**Figure 10. A conceptual progressive-denoising sequence.** **a–d.** A noisy image transitions toward a clear image. The sequence interpolates between a handcrafted pattern and fixed noise; it illustrates the visual concept, not diffusion-model inference or Pony Diffusion output._

## 6. Common Model Families

Models can also be organized by how they represent relationships.[^supervised][^unsupervised]

| Model family | Core idea | Common examples | Main trade-offs |
| --- | --- | --- | --- |
| Linear models | Predict using linear combinations of features | Linear regression, logistic regression, ridge, and lasso | Useful baselines that depend on appropriate features and modeling assumptions |
| Neighbor-based methods | Predict from nearby examples | K-nearest neighbors (KNN) classification or regression | Intuitive, but sensitive to distances and feature scales. Prediction costs grow with data size. |
| Kernel methods | Express nonlinear relationships through kernel functions | Kernel SVMs and kernel ridge regression | Useful for some small and medium-sized problems, with kernel and parameter selection playing important roles |
| Trees and ensembles | Split on features and combine multiple learners | Decision trees, random forests, and gradient-boosted trees | Capture complex relationships, with complexity control and generalization assessment remaining essential |
| Probabilistic models | Explicitly represent probabilistic relationships or data distributions | Naive Bayes and GMMs | Exploit probabilistic structure, with distributional and independence assumptions to consider |
| Neural networks | Combine trainable layers to learn representations and predictions | Multilayer perceptrons (MLPs), convolutional neural networks (CNNs), recurrent neural networks (RNNs), and Transformers | Flexible representations, with important choices about architecture, data, training costs, and validation |

The scikit-learn documentation covers neighbor-based methods and kernel SVMs in more detail.[^neighbors][^svm] A Transformer is an attention-based neural network architecture, originally proposed for sequence transduction tasks. It is a model architecture rather than a learning paradigm or an optimizer.[^transformer]

## 7. Training Models

After choosing a model, we need to estimate its parameters or learn its structure from data.

### Gradient Descent, Backpropagation, and Optimizers

For a neural network, a training cycle typically consists of:

1. Feeding in a batch of examples and computing predictions.
2. Measuring the difference between predictions and targets with a loss function.
3. Using backpropagation to compute gradients of the loss with respect to the parameters.
4. Updating the parameters with an optimizer.
5. Repeating while monitoring training and validation performance.

Stochastic gradient descent (SGD), SGD with momentum, and Adam, an optimizer based on adaptive moment estimation, are common choices. **Backpropagation computes gradients efficiently. The optimizer uses those gradients to update parameters.** Learning rate and batch size are hyperparameters selected as part of the training setup, distinct from weights learned during training.[^optimization]

![Inputs pass through a neural network to predictions and loss; backpropagation computes gradients and an SGD optimizer updates the model parameters.](/assets/img/posts/01000001/01000001-011.svg)

_**Figure 11. One-batch neural network training cycle.** Blue solid lines indicate forward data flow, purple dashed lines the path from loss to gradient computation and gradient transfer, and green lines parameter updates. Backpropagation computes ∇θL; the illustrative optimizer applies the SGD update θ ← θ − η∇θL. Here θ denotes parameters, η the learning rate, and L the loss._

### Other Models Use Other Training Procedures

- Linear least squares can be solved with numerical linear algebra or iterative optimization.[^linear]
- Decision trees select features and split thresholds to build a structure. Random forests combine multiple trees.[^ensemble]
- A common K-means procedure alternates between assigning samples and updating centers.[^clustering]
- GMMs commonly use EM to estimate latent components and model parameters.[^unsupervised]

A complete experiment should specify the **model structure, training objective, and fitting algorithm** separately.

## 8. Evaluation Criteria

Define what good performance means before choosing a model. The following are common evaluation perspectives. Select metrics based on error costs, data distributions, and intended use.[^metrics]

| Task | Useful metrics or evidence | Common pitfalls |
| --- | --- | --- |
| Classification | Accuracy, precision, recall, F1 score, area under the receiver operating characteristic curve (ROC AUC), and average precision (AP) | Metrics emphasize different properties. Accuracy alone can be misleading with class imbalance. |
| Regression | Mean absolute error (MAE), root mean squared error (RMSE), and the coefficient of determination (R²) | RMSE is more sensitive to large errors. R² can be negative and is not an accuracy percentage. |
| Clustering | Silhouette score, adjusted Rand index (ARI) when reference labels exist, and domain review | Strong internal scores do not establish practical meaning. |
| Anomaly detection | Precision and recall when labels exist, plus review of flagged examples | Anomaly prevalence and thresholds affect false alarms and missed cases. |
| Recommendation and ranking | Recall at K (Recall@K), normalized discounted cumulative gain at K (NDCG@K), coverage, diversity, and user feedback | Offline evaluation should reflect candidate sets, temporal splits, and display conditions. |

For generated content, factuality, task completion, safety, and human judgment often require several forms of assessment. For reinforcement learning, performance should be assessed beyond the highest reward in a single episode. **Evaluation should reflect the real objective and representative outcomes.**

![A binary confusion matrix uses actual classes as rows and predictions as columns, with TP 40, FN 10, FP 5, and TN 45; highlighted regions show the denominators for precision and recall.](/assets/img/posts/01000001/01000001-012.svg)

_**Figure 12. Confusion matrix, precision, and recall.** **a.** Rows are actual classes and columns predicted classes. TP, FP, TN, and FN denote true positives, false positives, true negatives, and false negatives; counts are illustrative. **b.** Precision uses predicted positives as its denominator: 40 / (40 + 5) ≈ 0.889. **c.** Recall uses actual positives: 40 / (40 + 10) = 0.800. Blue regions identify the corresponding denominator._

## 9. Choosing Methods for a New Problem

Method selection is an experimental process:

1. **Specify the output:** A category, number, group, ranking, piece of content, or sequence of actions?
2. **Examine the data and feedback:** How many labels are available? How representative are the data? Are there time dependencies or user groups?
3. **Design validation:** Reserve test data early. Check whether shared users, sources, or adjacent time periods could cause leakage.
4. **Build a baseline:** Start with simple rules, constant predictions, or a simple model so that improvements from complexity can be measured.
5. **Compare models progressively:** Keep data splits and evaluation criteria consistent. Record hyperparameters and resource costs.
6. **Analyze errors:** Separate labeling issues, missing information, distribution shifts, and limits in model expressiveness.
7. **Consider deployment:** Assess latency, computing requirements, maintainability, and how to reevaluate after data change.

Google's practical guidance and scikit-learn's common pitfalls documentation provide useful advice on baselines, reliable data pipelines, and leakage prevention.[^rules][^pitfalls]

## 10. Common Sources of Confusion

### Predictive Accuracy and Causality

A feature's predictive value does not establish that changing it will improve the outcome. For example, an association between reading technical articles and better performance does not prove that requiring more reading will improve performance. Predictive models primarily learn statistical associations. Questions about interventions require explicit causal assumptions and an appropriate study design. **Causal inference** provides methods for investigating these questions.[^causal]

### Training Performance and Real-World Performance

Selecting features, standardizing, or imputing missing values on the full dataset before splitting can leak test information into training. Split first, then fit transformations on the training portion. During cross-validation, fit them within each training fold. A pipeline helps organize this process.[^pitfalls]

![Training loss decreases throughout, while validation loss falls and then rises after its minimum; the shaded region indicates an illustrative overfitting trend.](/assets/img/posts/01000001/01000001-013.svg)

_**Figure 13. Illustrative training and validation loss curves.** The blue solid line is training loss and the orange dashed line validation loss. Validation loss reaches its minimum at epoch 41 in this example, then rises while training loss continues to decrease; shading marks the overfitting trend. Analytic functions generate these curves, not training measurements, and not all models follow this pattern._

### Model Size and Suitability

Model selection also depends on data volume, label quality, computing resources, prediction latency, and maintenance costs. For a small, well-defined problem, a reliable baseline helps establish whether a more complex approach provides a worthwhile improvement.[^rules]

## Summary

One guiding principle ties these ideas together:

> **Define the problem and evaluation criteria, examine the data and learning signals, choose a model and training algorithm, and validate the results on independent data.**

## Figure Notes

Figures 4–13 are original teaching illustrations, not real research data or software screenshots. Figure 7 runs K-means and DBSCAN, Figure 8 computes PCA, and Figure 6 fits a regression line to synthetic samples. The other figures are conceptual diagrams or analytic examples. Figure 10 is a denoising schematic; Pony Diffusion was not run.

The [figure-generation script](/assets/files/01000001/01000001-001.py) preserves synthetic data, random seeds, calculations, and drawing steps. It was run with Python 3.8.18, NumPy 1.24.3, and scikit-learn 1.3.0. From the repository root in an environment with those dependencies, run `python assets/files/01000001/01000001-001.py` to regenerate Figures 4–13 in this article’s image directory and print clustering and PCA results. This overwrites the corresponding SVGs; back up manual edits first. The figures were rendered and inspected with Inkscape 1.4.4.

## References

The sources below include official documentation, model repositories, original papers, and publicly available manuscripts. This article organizes them for beginners. The suggested starting points are not claims of superior performance across all datasets.

[^intro]: Google Developers: [What is Machine Learning?](https://developers.google.com/machine-learning/intro-to-ml/what-is-ml).
[^glossary]: Google Developers: [Machine Learning Glossary](https://developers.google.com/machine-learning/glossary).
[^supervised]: scikit-learn: [Supervised learning](https://scikit-learn.org/stable/supervised_learning.html).
[^unsupervised]: scikit-learn: [Unsupervised learning](https://scikit-learn.org/stable/unsupervised_learning.html).
[^linear]: scikit-learn: [Linear Models](https://scikit-learn.org/stable/modules/linear_model.html).
[^ensemble]: scikit-learn: [Ensembles](https://scikit-learn.org/stable/modules/ensemble.html).
[^clustering]: scikit-learn: [Clustering](https://scikit-learn.org/stable/modules/clustering.html).
[^decomposition]: scikit-learn: [Decomposing signals in components](https://scikit-learn.org/stable/modules/decomposition.html).
[^outliers]: scikit-learn: [Novelty and Outlier Detection](https://scikit-learn.org/stable/modules/outlier_detection.html).
[^semi]: scikit-learn: [Semi-supervised learning](https://scikit-learn.org/stable/modules/semi_supervised.html).
[^bert]: Devlin et al.: [BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](https://arxiv.org/abs/1810.04805), 2018.
[^simclr]: Chen et al.: [A Simple Framework for Contrastive Learning of Visual Representations](https://arxiv.org/abs/2002.05709), 2020.
[^transfer]: PyTorch: [Transfer Learning for Computer Vision Tutorial](https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html).
[^rl]: Sutton and Barto: [Reinforcement Learning: An Introduction, second-edition draft](https://www.incompleteideas.net/book/bookdraft2018mar21.pdf), 2018.
[^recommendation]: Google Developers: [Recommendation systems overview](https://developers.google.com/machine-learning/recommendation/overview/types).
[^retrieval]: Google Developers: [Candidate generation overview](https://developers.google.com/machine-learning/recommendation/overview/candidate-generation).
[^diffusion]: Ho et al.: [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239), 2020.
[^neighbors]: scikit-learn: [Nearest Neighbors](https://scikit-learn.org/stable/modules/neighbors.html).
[^svm]: scikit-learn: [Support Vector Machines](https://scikit-learn.org/stable/modules/svm.html).
[^transformer]: Vaswani et al.: [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.
[^optimization]: PyTorch: [Optimizing Model Parameters](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html).
[^metrics]: scikit-learn: [Metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html).
[^validation]: scikit-learn: [Cross-validation: evaluating estimator performance](https://scikit-learn.org/stable/modules/cross_validation.html).
[^pitfalls]: scikit-learn: [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html).
[^rules]: Google Developers: [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml).
[^workflow]: scikit-learn: [Getting Started](https://scikit-learn.org/stable/getting_started.html).
[^streaming]: scikit-learn: [Strategies to scale computationally: bigger data](https://scikit-learn.org/stable/computing/scaling_strategies.html).
[^dqfd]: Hester et al.: [Deep Q-learning from Demonstrations](https://arxiv.org/abs/1704.03732), 2017.
[^alphago]: Silver et al.: [Mastering the game of Go with deep neural networks and tree search](https://doi.org/10.1038/nature16961), 2016.
[^pony-v6]: AstraliteHeart: [Pony Diffusion V6 model repository](https://huggingface.co/AstraliteHeart/pony-diffusion-v6), corresponding to the Pony Diffusion V6 XL example.
[^vae]: Kingma and Welling: [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114), 2013.
[^gan]: Goodfellow et al.: [Generative Adversarial Networks](https://arxiv.org/abs/1406.2661), 2014.
[^causal]: Pearl: [An Introduction to Causal Inference](https://pmc.ncbi.nlm.nih.gov/articles/PMC2836213/), 2010.
