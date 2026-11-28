---
lang: en
translation_key: "01000002"
slug: data-preprocessing-for-machine-learning
title: Data Preprocessing in Machine Learning and Deep Learning
date: 2026-11-23 00:00:00 +0800
categories: [Study Notes, Machine Learning]
tags: [Machine Learning, Deep Learning, Data Preprocessing, Feature Engineering]
description: Starting with data splits and leakage prevention, an overview of common preprocessing methods for tabular, image, text, time-series, audio, and recommendation tasks.
toc: true
math: true
---

Data preprocessing turns raw data into inputs that a model can use. It includes quality checks, missing-value handling, numerical transformations, categorical encoding, and task-specific input construction.

In machine learning (ML) and deep learning (DL), preprocessing affects what information a model can use and whether evaluation results reflect its behavior in practice.[^preprocessing][^pitfalls]

There is no single preprocessing recipe for every task. House-price prediction requires attention to numerical scales and categorical features. Image recognition requires handling dimensions and annotations. Forecasting future sales requires respecting time boundaries. This article first establishes a general workflow, then explains the main methods, examples, and limitations for different data types and tasks.

## 1. What Preprocessing Includes and How to Define Task Boundaries

### 1.1. What Does Data Preprocessing Include?

Preprocessing commonly includes the following activities. They address data quality, representation, and sample organization. Select them as needed rather than applying every activity to every task.

| Activity | Main purpose | Example |
| --- | --- | --- |
| Data cleaning | Check and handle missing values, duplicates, formatting errors, anomalous records, and annotation problems | Investigate negative ages and fill missing ages with the training-set median |
| Data integration | Combine sources and align fields, units, and relationships | Join user profiles with historical orders by user identifier and standardize currency units |
| Data transformation | Convert raw values into representations suitable for the model | Standardize income, encode city categories, or convert image pixel ranges |
| Feature construction | Extract or combine existing data into task-relevant inputs | Count purchases during the seven days before the prediction time |
| Feature selection and dimensionality reduction | Retain useful fields or represent the original information in fewer dimensions | Remove constant fields or summarize correlated sensor readings with a few principal components |
| Sample construction | Organize inputs and targets, including lengths and alignment | Use the previous 24 hours of records to predict the following six hours |
| Data augmentation | Introduce variation into training samples while preserving meaningful labels | Apply suitable random crops or horizontal flips to animal-classification training images |

These activities can overlap. For example, missing-value imputation improves data quality and is also a transformation. Later sections explain specific methods by data type.[^preprocessing][^imputation][^feature-selection][^decomposition][^time-series][^vision]

Data splits define the boundaries for these operations. Separate training, validation, and test data before estimating imputation values, scaling statistics, and similar quantities from training data. This prevents evaluation data from influencing training in advance.[^pitfalls]

### 1.2. Define the Task, Sample, and Prediction Time First

Before cleaning the data, answer three questions: **What is one sample? What should the model predict? What information will be available when it makes that prediction?**

For example, consider predicting whether a user will purchase a product tomorrow:

- One sample could represent a user's state on a particular day.
- The label indicates whether that user purchases something the next day.
- Inputs can include browsing and purchase history available by the end of the current day.
- A payment status recorded the next day is future information and cannot be an input to today's prediction.

Using information that would not be available at prediction time is called **data leakage**. Even without directly exposing the label, statistics computed from the entire dataset, duplicates across splits, and future aggregate records can make evaluation results overly optimistic.[^pitfalls]

Different tasks require protecting different boundaries:

| Data or task | Example sample | Preprocessing priorities | Split considerations |
| --- | --- | --- | --- |
| Tabular classification and regression | An order or a house | Missing values, categories, scales, and available fields | Whether the same user, property, or business event appears repeatedly |
| Clustering and anomaly detection | A customer or a device record | Distances, scales, noise, and feature meaning | Whether performance on new samples needs to be evaluated |
| Image classification | An animal image | Decoding, dimensions, channels, pixel ranges, and augmentation | Keep the same original image and its variants in one split |
| Object detection and image segmentation | An image with boxes or pixel labels | Transform images and annotations together | Whether the same scene, patient, or source video appears across splits |
| Text classification and generation | A review or a conversation | Deduplication, tokenization, lengths, and input-label alignment | Whether the same document, conversation, or near-duplicate text appears across splits |
| Time-series forecasting | A segment of electricity-consumption history | Time alignment, historical windows, and causal imputation | Training precedes validation, which precedes testing |
| Audio recognition and classification | Speech or an environmental recording | Sampling rates, lengths, acoustic representations, and transcript alignment | Whether recordings share a source or speaker across splits |
| Recommendation and ranking | A user-item interaction | Identifier mappings, histories, candidates, and negative samples | Which interactions, users, and items are visible at each time |

## 2. A General Workflow

The process can be organized as follows:

```text
Define the task, labels, and prediction time
  ↓
Preserve raw data; check formats, sources, and duplicate relationships
  ↓
Split into training, validation, and test sets by independent sample, group, or time
  ↓
Use training data to choose preprocessing methods and estimate imputation values, means, etc.
  ↓
Apply the chosen rules to training data, then train the model on the processed inputs
  ↓
Apply the same rules to validation data and obtain predictions from the trained model
  ↓
Use validation results to adjust preprocessing, model training settings, and classification thresholds
  ↓
Once the final approach is fixed, apply the same rules to test data and evaluate the model
  ↓
Save preprocessing rules, estimated statistics, field specifications, and the model
```

![Only training data fit preprocessing state; training, validation, and test data reuse that state for transformation, with a separate fit inside each cross-validation training fold.](/assets/img/posts/01000002/01000002-001.svg)

_**Figure 1. Fitting and reusing preprocessing state.** **a.** Only training data fit the preprocessing state. **b.** Training, validation, and test data reuse the same state for transformation rather than re-estimating statistics separately. Each cross-validation training fold requires a new fit. Training-only random augmentation and resampling are not shown._

Applying the same rules means that training, validation, test, and new production data use the same established basic preprocessing methods and values. For example, if a particular median fills missing ages in the training set, validation and test data reuse that median rather than calculating their own.[^pitfalls]

Training-specific operations, such as augmentation and class resampling, are exceptions and should not be applied unchanged to validation or test data. After changing preprocessing or training settings, process the training data again as needed, train the model, and compare validation results.[^vision][^sampling-pitfalls]

### 2.1. Distinguish Fixed Rules from Rules Learned from Data

Fixed rules do not require estimating parameters from the current data distribution. Examples include converting meters to centimeters, parsing dates in a specified format, and marking damaged files as invalid. These can be consistent data-ingestion rules.

Other operations require **fitting**: estimating parameters from data. Median imputation requires calculating a median, while standardization requires calculating a mean and standard deviation. A **transformation** then applies those established parameters.[^compose]

For example, suppose a training feature has a mean of 50 and a standard deviation of 10. A validation value of 70 becomes `(70 - 50) / 10 = 2`. Although the validation set has its own mean, that does not mean a separate scaler should be fitted to it, since doing so would change the input coordinate system.[^standard-scaler]

### 2.2. Ways to Split a Dataset

Relationships between records determine how the dataset should be split.

- **Random split:** Appropriate when samples are approximately independent and no time ordering must be preserved. For example, hold out some independently collected product records.
- **Stratified split:** Approximately preserve class proportions. For example, if positives make up about 10% of records, ensure each split contains enough positives when sample size permits.
- **Group split:** Keep users, patients, devices, or other groups together. For example, when evaluating generalization to new patients, images from one patient must not be scattered across training and test sets.
- **Temporal split:** Split chronologically. For example, train on earlier months, validate on subsequent months, and test on the final period.[^validation]

“80% for training and validation, 20% for testing” only specifies proportions. It does not establish whether the split is appropriate. Satisfy independence, grouping, and time constraints before choosing proportions.

**Cross-validation (CV)** compares approaches across multiple training-fold and validation-fold splits. Each training fold must independently fit imputation, encoding, scaling, and feature selection. Preprocessing the entire dataset before cross-validation lets validation-fold information enter training in advance.[^pitfalls][^validation]

### 2.3. Deduplication and Exploration Serve Different Purposes

Before splitting, sample identifiers, file contents, or source relationships can identify duplicates and near-duplicates so that related samples remain in one split. Do not mechanically delete every row with identical features: such rows may represent distinct real events.

After splitting, use training data as the main basis for exploring distributions, selecting methods, and setting outlier thresholds. Test data can undergo predefined structural-integrity checks, but should not be repeatedly used to select whichever cleaning approach produces the most favorable result.[^pitfalls]

### 2.4. Use Validation Data to Guide Model Training

The validation set helps answer this question: **Based on performance on data not used in the current training run, are the preprocessing and training settings appropriate?** It can guide adjustments to:

- **Preprocessing:** For example, compare mean and median imputation to determine which works better with the current model.
- **Model training settings:** Usually called **hyperparameters**, such as learning rate, number of training epochs, and maximum tree depth. Try different settings, train each model on training data, and select based on validation results.[^hyperparameters]
- **Classification decision threshold:** The rule that converts a model's scores or probabilities into class labels. For example, change “predict a purchase when its probability reaches 0.5” to “predict a purchase only when it reaches 0.7.” This is an output decision rule, not the same thing as a training setting.[^threshold]

**Validation data guide the choice of approach and training settings, while internal model parameters are learned from training data.** For example, neural-network weights and biases are **model parameters**. Validation data measure performance rather than directly updating those parameters. Reserve the test set for final evaluation after choosing the approach.[^hyperparameters][^validation]

## 3. Tabular Data: Classification, Regression, and Unsupervised Tasks

Tabular data often combine numerical values, categories, dates, and missing entries. The following methods are organized by their purpose.

### 3.1. Start with Types, Units, and Obvious Errors

Base this step primarily on data definitions rather than model scores:

- **Consistent types:** Parse `"12.5"` as a number and `"2026-11-01"` as a date. Record why any parsing fails.
- **Consistent units:** Convert mixed meters and centimeters to one unit. A height of `1.75 meters` should represent the same quantity as `175 centimeters`.
- **Consistent categories:** Merge equivalent English and Chinese city names when their business meanings match, and remove excess whitespace.
- **Range checks:** An age of `-3` may be a recording error. Investigate its source or mark it as missing.
- **Label checks:** Standardize class mappings and investigate conflicting annotations for the same sample. Do not arbitrarily change labels based on whether the model finds them easy to predict.

Distinguish data errors from rare but genuine records. In device-failure detection, extreme temperatures may be exactly the signal that must be preserved. These are examples of data rules; valid ranges should come from the data specification and task context.

### 3.2. Missing Values: Deletion, Imputation, and Indicators

**Missing-value imputation** fills absent entries using a rule or an estimate. Common options include the following.[^imputation]

| Method | Example | Uses and limitations |
| --- | --- | --- |
| Delete records or fields | A small number of records lack target labels and cannot be used for the current supervised training task | Record the removal rate and check whether removals concentrate in particular groups |
| Mean or median imputation | If observed training ages are `20, 30, 100`, median imputation uses `30` | Simple and reproducible, but reduces variation among imputed entries |
| Most-frequent or constant imputation | Replace missing cities with `"Unknown"` | Suitable for categorical fields; distinguish unknown values from genuine categories |
| Missing indicator | Add `income_missing = 1` when income is absent | Gives the model access to missingness patterns; check whether those patterns remain stable |
| K-nearest neighbors imputation (KNN imputation) | Estimate missing income from similar training samples using age, occupation, and other features | Similarity depends on feature scales; high dimensionality or extensive missingness can limit its usefulness |
| Iterative imputation | Repeatedly use other fields to predict missing income and age | Uses relationships between fields, but increases computation and validation costs |

Imputation values must come from training data. Missing indicators are not automatically useful. For example, a model can still fail if a field is always collected during training but frequently absent in production. Unlabeled records may have other uses, but assigning an arbitrary class does not turn it into a genuine label.

### 3.3. Outliers: Investigate the Cause Before Choosing a Treatment

An **outlier** differs substantially from the current distribution or domain expectations. It can be an error or an important observation.

Common initial checks include:

- **Quantiles and interquartile range (IQR):** Suppose the first quartile, or 25th percentile, is 10 and the third quartile, or 75th percentile, is 20. Then `IQR = 10`. The screening interval `[Q1 - 1.5 × IQR, Q3 + 1.5 × IQR]` is `[-5, 35]`. A box plot can help visualize this. It is a screening rule, not an automatic deletion rule.[^boxplot]
- **Z-score:** In a feature with mean 50 and standard deviation 10, a value of 90 has a z-score of 4. Simple thresholds can mistake genuine tails for errors in skewed or heavy-tailed data.
- **Winsorization:** For example, cap values above the training-set 99th percentile at that boundary. This retains records but loses distinctions in the tail.
- **Keep and transform:** For example, retain large transactions when amounts span several orders of magnitude, then consider a log transformation or robust scaling.[^robust-scaler][^power]

These screening examples do not imply that every dataset should be clipped. In fraud or failure detection, check whether clipping removes the target signal. When thresholds are estimated from training data, recalculate them within each training fold.

### 3.4. Handling Numerical Scales

The Chinese term often translated as “normalization” can refer broadly to several scaling operations. In practice, specify the exact formula and the dimension along which it operates. “Feature scaling” is a useful general term for these operations.

| Method | Operation | Calculation example | Main considerations |
| --- | --- | --- | --- |
| Standardization | Subtract each feature's training mean and divide by its training standard deviation | With mean 50 and standard deviation 10, 70 becomes 2 | A linear transformation that does not make a non-normal distribution normal; sensitive to extreme values |
| Min-max scaling | Map a feature's training range to a specified interval | With training minimum 10 and maximum 30, 20 maps to 0.5 | A test value of 40 maps to 1.5, so new data need not remain in `[0, 1]` |
| Robust scaling | Scale using robust statistics such as the median and IQR | With median 20 and IQR 10, 40 becomes 2 | Reduces the influence of extreme values on scaling statistics; does not remove outliers |
| Vector normalization | Adjust the length of each sample's whole vector | Normalizing `(3, 4)` by its Euclidean length gives `(0.6, 0.8)` | Preserves direction but discards magnitude; appropriate only when magnitude is not important |

The standardization formula is:

$$
z = \frac{x - \mu_{\mathrm{train}}}{\sigma_{\mathrm{train}}}
$$

Here, $x$ is a value of one feature, while $\mu_{\mathrm{train}}$ and $\sigma_{\mathrm{train}}$ are that feature's training mean and standard deviation. Constant features with zero standard deviation require separate handling.[^standard-scaler][^preprocessing][^robust-scaler][^normalizer]

Scaling choices depend on the model:

- Distance-based methods such as **K-nearest neighbors (KNN)** and **K-means clustering** can be dominated by features with larger numerical scales. For example, differences in annual income may be numerically much larger than differences in age.
- For **support vector machines (SVMs)**, regularized linear models, and many neural networks, it is usually worth comparing results with scaled features.
- **Decision trees** that split on individual feature thresholds generally do not need standardization merely to equalize units, although missing values and categories still need handling appropriate to the implementation.[^scaling-example]

Sparse matrices also require attention to memory. Subtracting means can turn many zeros into nonzero values. When using `StandardScaler` with sparse inputs, disable centering where appropriate rather than unconditionally converting the matrix to a dense representation.[^standard-scaler]

### 3.5. Distribution Transformations

A **log transformation** is commonly used for nonnegative, long-tailed features. For example, applying `log1p(x) = log(1 + x)` to amounts `0, 9, 99` gives approximately `0, 2.30, 4.61`, compressing large differences. This can express relative differences more effectively, but changes how the model sees absolute gaps.

**Power transformations** include Box–Cox and Yeo–Johnson transformations. Box–Cox requires strictly positive values, while Yeo–Johnson supports zero and negative values. For example, Yeo–Johnson is a candidate for a feature containing negative, zero, and positive returns, whereas Box–Cox cannot be applied directly. Fit transformation parameters only on training data.[^power]

Regression targets can also be transformed. For example, train on `log1p(house_price)` and use `expm1` to restore the original units. Evaluate on the price scale that matters in practice. An inverse-transformed prediction does not automatically equal the conditional mean on the original scale, so a lower transformed-scale error alone does not establish better price predictions.[^target-transform][^transform-bias]

Two other common transformations are:

- **Quantile transformation:** Use the training data's empirical distribution to map values to a uniform or normal distribution. For example, values near the median map near 0.5 in a uniform distribution. This changes feature spacing nonlinearly and can compress differences among extreme values; it is not equivalent to preserving original distances.[^quantile]
- **Discretization or binning:** Convert continuous values into intervals. For example, use specified boundaries to group ages into `[0,18)`, `[18,60)`, and `[60,+∞)`. Binning can express interval effects but loses within-bin differences. If training quantiles determine the boundaries, fit those boundaries only on training data.[^binning]

### 3.6. Categorical Encoding

**Categorical encoding** converts discrete values into representations that a model can process.[^preprocessing][^one-hot]

| Method | Example | Selection considerations |
| --- | --- | --- |
| One-hot encoding | Represent red, blue, and green as `(1,0,0)`, `(0,1,0)`, and `(0,0,1)` | Suitable for unordered categories; many categories can create high-dimensional inputs |
| Ordinal encoding | Map low, medium, and high to `0, 1, 2` | The order should be meaningful; numerical spacing can still affect the model |
| Frequency encoding | Map a city appearing in 20% of training records to `0.2` | Compact, but different categories can receive the same frequency |
| Target encoding | Encode a merchant using its smoothed training-data purchase rate | Uses labels and requires strict leakage controls |
| Embedding | Map an item identifier to a trainable 32-dimensional vector | Useful for high-cardinality categories; training learns vectors rather than treating identifier magnitudes as meaningful |

Having three cities does not make `Beijing=0, Shanghai=1, Guangzhou=2` a meaningful distance relationship. Some tree models support native categorical inputs, but follow the library's field-type and categorical-feature interfaces. Arbitrary integer encodings are not all equivalent to native categorical handling.

Target encoding requires particular care. If a category appears only once and its encoding uses that record's own label, the input can reveal the answer. **Cross-fitting** encodes each fold using label statistics from other folds to reduce this self-leakage. For example, divide the training set into folds and encode one fold using only the others. Temporal and grouped tasks also need encoding designs that respect their constraints.[^target-encoder]

Inference can introduce new categories. One-hot encoding can ignore unknown categories or use an infrequent-category bucket, while embedding models usually need a reserved unknown identifier. Save vocabularies and mappings rather than generating separate numbering systems for training and production.[^one-hot][^recommender]

### 3.7. Class Imbalance

**Class imbalance** means that classes differ substantially in sample count. For example, if only 100 of 10,000 transactions are fraudulent, predicting every transaction as normal achieves 99% accuracy but detects no fraud.

Common responses include:

- **Random over-sampling:** Repeatedly sample minority-class training records, such as expanding 100 records into a larger resampled set. This does not add new independent information.
- **Random under-sampling:** Reduce majority-class records, such as retaining a subset of 9,900 examples. This lowers computation but can discard important variation.
- **Synthetic Minority Over-sampling Technique (SMOTE):** Create samples between nearby minority-class examples. For example, `(2,4)` and `(4,6)` in a continuous feature space might generate `(3,5)`. Distances and interpolation must be meaningful; ordinary SMOTE is unsuitable for directly interpolating category identifiers.
- **Class weights:** Increase the minority class's contribution to the training loss. This is a training strategy and does not change the number of original samples.[^oversampling][^under-sampling][^class-weight]

For example, the midpoint 1 between city identifiers 0 and 2 does not represent a meaningful new city. For mixed numerical and categorical fields, consider resampling variants that support categorical features rather than applying ordinary SMOTE to every column.[^oversampling]

Resampling belongs only in training data or within each training fold. Validation and test sets should retain the target setting's class distribution, not be balanced simply to make results look better. Decide whether to resample, how to weight classes, and where to set thresholds using validation precision, recall, and the practical costs of errors.[^sampling-pitfalls]

### 3.8. Feature Construction, Selection, and Dimensionality Reduction

**Feature engineering** constructs inputs useful for the task. For example, calculate average area per room from floor area and room count, or count transactions in the last seven days using only records available at prediction time. Define rules for zero denominators and insufficient history.

**Feature selection** retains a subset of existing fields:

- **Filter methods:** Select using variance or statistical relationships with the target. For example, remove a field that is constant throughout the training set.
- **Wrapper methods:** Repeatedly select fields based on model validation performance. For example, **recursive feature elimination (RFE)** progressively removes weaker features.
- **Embedded methods:** Select features through structures learned during training. For example, an L1-regularized linear model can drive some coefficients to zero.[^feature-selection]

**Dimensionality reduction** transforms original features into fewer dimensions. **Principal component analysis (PCA)** finds linear directions that explain relatively large amounts of variance. For example, a few principal components can summarize shared variation among highly correlated sensor readings. PCA focuses on variance and does not directly guarantee preservation of the most useful classification directions.[^decomposition]

Feature selection, dimensionality choices, and fitted projections all belong within the training process. For clustering, removing redundant features may improve the meaning of distances, but visually separated groups in a low-dimensional plot do not prove that genuine classes have been recovered.

### 3.9. Adjustments for Clustering and Anomaly Detection

Unsupervised tasks do not have ready-made class labels to guide every preprocessing decision. For example, when clustering customers by spending behavior, handle missing values and scale amounts and counts, then check whether correlated features repeatedly amplify one behavior. Including both annual spending and average monthly spending can change distance weighting through highly redundant information.

Purely exploratory clustering can be fitted to the dataset being analyzed without mechanically copying supervised-learning test proportions. Claims about identifying groups among future new customers, however, require additional holdout data or temporal validation.[^clustering]

Anomaly detection also requires distinguishing training assumptions. **Outlier detection** finds anomalies in data that may already contain them. **Novelty detection** generally establishes a baseline from relatively clean normal samples, then evaluates new records. For example, when building a baseline from normal device operation, do not clip genuine failures into ordinary readings and then claim to evaluate failure detection.[^outlier-detection]

## 4. A Complete Tabular Preprocessing Pipeline

A **pipeline** chains preprocessing steps and a model together. A **ColumnTransformer** applies different processing to numerical and categorical columns, then combines the outputs. This reduces manual mistakes such as forgetting to reuse statistics, omitting fields, or changing column order.[^compose]

The following code uses 40 synthetic records to demonstrate binary classification. Numerical columns are imputed and standardized; categorical columns are imputed and one-hot encoded; a **logistic regression** model is then trained. The data have no real business meaning and do not demonstrate model effectiveness.

**Environment and execution:** Use Python 3.10 or later with NumPy, pandas, and scikit-learn. The example uses interfaces available in scikit-learn 1.3 and later. Save the code as `preprocess_demo.py` and run it in an isolated environment:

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
# Synthetic labels are used only to demonstrate the interface.
y = pd.Series([0, 1, 1, 0, 1, 0, 0, 1] * 5, name='purchased')
X.loc[3, 'age'] = np.nan
X.loc[5, 'annual_spend'] = np.nan
X.loc[7, 'city'] = np.nan

# Hold out test data, then split validation data from the remainder.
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

# Fit imputation values, means, standard deviations, categories, and model parameters only on training data.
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

# In practice, finish validation and approach selection before the final test evaluation.
# Here the approach is assumed fixed, with no further changes based on test results.
print('test accuracy:', model.score(X_test, y_test))
```

The expected first line is `train=24, valid=6, test=10`. The transformed validation data should have six rows. Its column count depends on categories present in training data and the missing-indicator columns identified during fitting. The final two lines report accuracy.[^one-hot][^compose]

The example has three limitations:

1. It assumes the 40 records can be split independently. Real grouped or temporal data require a different split.
2. `sparse_output=False` makes this small example easier to inspect. For high-cardinality categories, assess sparse output and memory costs.
3. A `Pipeline` cannot automatically repair inputs that already leak information. If `annual_spend` includes spending after the prediction time, wrapping it in a pipeline does not make it valid.

## 5. Image Tasks: Process Pixels and Annotations Together

**Computer vision (CV)** tasks usually begin by decoding files and standardizing color channels and dimensions, then converting inputs into tensors as the model requires. CV is also the abbreviation for cross-validation, so distinguish the two meanings by context.

### 5.1. Basic Steps for Classification

For animal-image classification, a baseline can follow these steps:

1. **Check files and labels:** Exclude undecodable files, verify class mappings, and keep an original image and its near-duplicates in the same split.
2. **Standardize channels:** Handle grayscale, three-channel color, and transparency according to model requirements. Use consistent conversion rules in training and inference.
3. **Resize, crop, or pad:** Standardize input dimensions. For example, resize a rectangular image while preserving its aspect ratio, then pad it, or apply a predefined crop.
4. **Convert value ranges:** For example, convert 8-bit pixel values from `0–255` to floating-point values in `0–1` if required.
5. **Standardize by channel:** Use training-set statistics or the preprocessing explicitly required by the pretrained model.
6. **Apply suitable random augmentation only during training:** Use fixed rules for validation and testing.[^vision][^vision-weights]

For example, pixel value 128 becomes approximately `0.502` when scaled to `[0, 1]`. If a pretrained model requires particular means and standard deviations, apply those too. Dividing by 255 alone does not guarantee matching inputs.

### 5.2. Augmentation Must Preserve Label Meaning

**Data augmentation** introduces controlled variation through random flips, crops, small rotations, color perturbations, and similar transformations. It should simulate changes that can occur in the task while leaving labels correct.[^vision]

- Horizontal flipping may preserve the class of some animal images.
- Mirroring can change characters in text recognition, so it is not universally appropriate.
- Strong color perturbations can destroy the evidence needed for a color-dependent task.

These examples illustrate how to judge augmentation choices. Inspect transformed samples and validate whether they help, rather than stacking every available augmentation together.

### 5.3. Requirements for Detection, Segmentation, and Video

**Object detection** predicts categories and **bounding boxes**. When images are resized, flipped, or cropped, box coordinates must change accordingly.[^detection-transforms]

For example, resizing a `640 × 480` image to `320 × 240` changes a box `(100, 60, 300, 200)` to `(50, 30, 150, 100)`. If resizing preserves aspect ratio and adds padding, coordinates also need the corresponding padding offset. After cropping, check for out-of-bounds or invalid boxes.

**Semantic segmentation** assigns a class to each pixel. Integers in segmentation **masks** usually identify classes. Resize them using interpolation that preserves discrete identifiers rather than ordinary continuous interpolation that creates nonexistent classes. For example, interpolation between classes 0 and 2 should not automatically create class 1. Apply the same geometric transformations to images and masks.[^detection-transforms]

Video tasks also require decisions about frame sampling and clip boundaries. For action recognition, neighboring clips cut from the same video should generally be grouped by source video, avoiding nearly identical frames in both training and test sets.

![A synthetic car image, bounding box, and segmentation mask are flipped horizontally together; the box changes from (25, 45, 105, 115) to (95, 45, 175, 115), while class IDs remain 0 and 1.](/assets/img/posts/01000002/01000002-002.svg)

_**Figure 2. Synchronized image and annotation transformations.** **a.** The original synthetic image, bounding box, and segmentation mask. **b.** Their horizontally flipped counterparts. Using continuous edge coordinates with the origin at the upper left, image width W = 200 and height H = 140, x′min = W − xmax and x′max = W − xmin; vertical coordinates are unchanged. Mask class IDs 0 and 1 are preserved without interpolation that creates intermediate class values._

## 6. Text Tasks: Different Inputs for Traditional Features and Pretrained Models

**Natural language processing (NLP)** converts text into inputs for classification, retrieval, extraction, or generation. Cleaning should preserve meaning relevant to the task.

For example, removing a negation as a stop word must not turn “not good” into “good” in sentiment analysis. Spaces, capitalization, and symbols can also carry syntactic meaning in code. Decide whether to standardize full-width and half-width characters, normalize whitespace, change case, or remove markup according to the task.

### 6.1. Traditional Text Classification and Retrieval

A common process is:

```text
Clean and deduplicate → Tokenize into words or characters → Fit a vocabulary
  → Count or TF–IDF representation → Classification or retrieval model
```

- **Tokenization:** Split text into words, subwords, characters, or other units. For example, the Chinese phrase meaning “introduction to machine learning” can be segmented into units meaning “machine learning” and “introduction,” or processed as a character sequence.
- **Bag of words (BoW):** Count occurrences of vocabulary terms. For example, with a vocabulary of “cat, dog,” the token sequence “cat cat dog” becomes `(2, 1)`, without preserving its original order.
- **Term frequency–inverse document frequency (TF–IDF):** Weight a term using its occurrence in the current document and the overall training corpus. A common term appearing in every article may distinguish documents less effectively than a topic-specific term appearing in only a few.
- **N-grams:** Use adjacent groups of words or characters as features. For example, a bigram can retain the local combination “not good” rather than only counting “good” independently.[^text-features]

Learn vocabularies, rare-term filtering rules, and inverse document frequencies from training text. Validation and test data only reuse those fitted states. For Chinese, compare word segmentation, character splitting, and word-level features according to text type. Do not assume that English-style whitespace splitting also works for Chinese.

### 6.2. A Typical Pretrained Language-Model Workflow

Use the **tokenizer** and vocabulary that match the pretrained model. Inputs can contain subword identifiers, special tokens, and position-related information. Arbitrarily replacing the numbering system does not preserve the model's understanding.[^tokenizer]

The main steps are:

1. Preserve required text structure and convert it into an identifier sequence using the matching tokenizer.
2. Set a **truncation** strategy according to model capacity and task requirements.
3. Apply **padding** within batches so different-length sequences form regular tensors.
4. Provide an **attention mask** distinguishing actual inputs from padding.
5. Check how task labels align with positions after tokenization.[^padding][^tokenizer]

For example, suppose two inputs have lengths five and eight after special tokens are added. Padding to the longest sequence in the batch adds three padding tokens to the first input. Its mask might be `[1,1,1,1,1,0,0,0]`. This illustrates actual-input positions without requiring every model to use the same mask format.

Do not handle long documents simply by taking “the first 512 words.” Model limits usually count tokens after tokenization, including special tokens. If important information occurs near the end, compare chunking, overlapping windows, and hierarchical summarization.[^padding]

### 6.3. Label Alignment for Different Text Tasks

- **Text classification:** An entire text receives one or more labels, such as “positive” for a review. Check whether truncation retains the evidence needed for classification.
- **Named entity recognition (NER):** A word may split into multiple subwords. Define how entity labels are assigned to those subwords and how special tokens are ignored.[^token-classification]
- **Causal language modeling:** Predict subsequent tokens from preceding tokens. Label shifting is often handled by the model or training component, so do not shift twice without checking the interface.[^language-modeling]
- **Supervised fine-tuning (SFT) on instructions:** Conversations need matching role and template formats. If the objective is to learn only the answer, exclude prompt and padding positions from the loss. For example, the model receives the full “question + answer” sequence, but the target loss is calculated only on answer tokens.[^sft]

![A Chinese example meaning a pony lives in Beijing is mapped through a toy vocabulary to token IDs, padding, and an attention mask; location entity labels align with the Beijing tokens.](/assets/img/posts/01000002/01000002-003.svg)

_**Figure 3. Text encoding and entity-label alignment.** **a.** A character-sized toy subword vocabulary illustrates tokenization, ID mapping, padding, and an attention mask; these are not outputs from a pretrained tokenizer. **b.** The two tokens for Beijing receive beginning and continuation location tags; O denotes a non-entity. Label IDs 0, 1, and 2 represent O, B-LOC, and I-LOC. Special and padding positions use −100 to exclude them from the loss under this example’s convention. Attention masks and loss-ignore markers serve different purposes._

## 7. Time Series: Respect the Prediction Time in Every Input

**Time series** contain temporal order and dependencies. In forecasting, every sample must use only information available at the time of prediction.[^time-series]

### 7.1. Align Times, Frequencies, and Missing Observations

Standardize time zones, timestamp meanings, and collection frequencies before handling duplicate timestamps and missing observations.

**Time resampling** aggregates records to a target frequency. For example, sum water volumes recorded for each minute to obtain hourly water consumption, whereas temperature might require a mean or the last observation. Choose the aggregation according to the physical quantity, not merely a function's defaults.

Imputation in forecasting also has a direction. If the temperature at 10:00 is missing, **forward fill** from an already observed 09:00 temperature generally respects availability. Filling it from an 11:00 temperature is not possible for a prediction made at 10:00. **Interpolation** has the same problem if it uses future endpoints.

### 7.2. Construct Lag, Rolling, and Calendar Features

A **lag feature** uses a past value as an input. For example, predict today's sales `y_t` using yesterday's sales `y_(t-1)`.

**Rolling statistics** summarize a historical interval. For example, the mean of sales `10, 20, 30` over the previous three days is 20, which can be an input for predicting day four. In pandas, this rule can be expressed as:

```python
# Assume records are sorted by time and each sales row represents one day.
# These feature expressions illustrate the idea; this is not a standalone program.
df['sales_lag_1'] = df['sales'].shift(1)
df['sales_mean_3'] = df['sales'].shift(1).rolling(3).mean()
```

Applying `shift(1)` first prevents today's unknown sales from entering features used to predict today. Early rows lack sufficient history and produce missing values, so define in advance whether to retain, impute, or discard them.

Calendar features can include weekdays, months, and holidays. **Cyclical encoding** uses sine and cosine to express a cycle. For example, hour $h$ can be represented as:

$$
\left(\sin\frac{2\pi h}{24},\ \cos\frac{2\pi h}{24}\right)
$$

Here, $h$ ranges from 0 to 23 and 24 is the number of hours in a day. This places 23:00 next to 00:00 on a circle rather than at opposite ends of a number line. Some patterns are not strictly periodic, so validate whether this representation helps.[^time-series]

### 7.3. Sliding Windows in Deep Learning

A **sliding window** cuts consecutive observations into an input segment and prediction targets. For example, use three sensor variables from the previous 24 hours to predict electricity consumption over the following six hours:

- A single input can have shape `[24, 3]`.
- A single target can have shape `[6, 1]`.
- A batch of inputs can have shape `[batch_size, 24, 3]`.[^time-series]

Assign splits according to the time of the prediction targets. Do not generate many overlapping windows and then split them randomly. Under a predefined protocol, validation windows can use historical observations known before the boundary, but not future validation targets as inputs.

Also distinguish evaluation protocols. Suppose forecasts are made for two consecutive days. If day one's sales are genuinely observed before making a new forecast for day two, they can update the history. If both days are forecast at the same initial time, the second step must not use day one's actual sales. Where appropriate, use **rolling-origin validation** to simulate repeated forecasts from past observations into the future.[^time-validation]

![Training covers hours 1–36, validation 37–48, and testing 49–60; each example predicts six hours from 24 known hours, distinguishing available history from future target leakage.](/assets/img/posts/01000002/01000002-004.svg)

_**Figure 4. Time windows and forecast origins.** **a.** Chronological training, validation, and test intervals. **b.** Blue input windows contain 24 hours of history and orange target windows the next six hours; dashed vertical lines mark forecast origins. Origin 36 uses hours 13–36 to predict 37–42, and origin 48 uses 25–48 to predict 49–54. **c.** In this rolling evaluation, observations arrive over time, so previously observed validation values may become test-time history. Future true targets cannot enter the input. Preprocessing statistics remain fitted only on the training range._

## 8. Audio Tasks: Sampling Rates, Duration, and Supervision Alignment

Audio data are common in **automatic speech recognition (ASR)** and sound-event classification. Preprocessing must first satisfy the model's sampling-rate, channel, and length requirements.[^audio]

### 8.1. Basic Steps for Waveform Inputs

1. Decode and inspect files, checking sampling rates, channel counts, duration, and corruption.
2. Standardize channels as the task requires. Speech recognition may need mono audio, but spatial sound localization cannot arbitrarily discard channel information.
3. Perform **audio resampling** to the model's required sampling rate. For example, convert a 48 kHz recording to 16 kHz by actually resampling the waveform, not merely editing its file header.
4. Apply waveform scaling or feature extraction according to model requirements, avoiding removal of meaningful loudness differences.
5. Segment, crop, or pad by duration, retaining actual lengths and required masks.[^audio]

For example, five seconds of mono audio at 16 kHz contain approximately 80,000 samples. Splitting into two-second segments produces full segments of 32,000 samples each. Define whether to retain, pad, or discard the final partial segment.

### 8.2. Common Acoustic Representations

- **Short-time Fourier transform (STFT):** Analyze frequency content in neighboring short segments. For example, inspect how the main frequencies of an alarm appear over time.
- **Mel spectrogram:** Aggregate spectral energy into mel-frequency bands, producing a time-by-frequency-band representation. For example, convert an environmental recording into a feature map for a classifier.
- **Mel-frequency cepstral coefficients (MFCCs):** Further summarize the spectral envelope, often for traditional sound analysis or classification. They are not the required input for every pretrained audio model.[^audio-features]

Some models accept waveforms and others accept log-mel spectrograms. Follow the model configuration rather than extracting MFCCs and passing them off as raw waveforms.

### 8.3. Labels, Segmentation, and Augmentation

Speech-recognition transcripts must match the audio content. For example, after cutting a ten-second recording to its first five seconds, the entire ten-second transcript cannot remain the label for that segment.

**SpecAugment** perturbs acoustic features using techniques such as time or frequency masking. For example, masking a narrow frequency band encourages the model not to rely entirely on local frequency cues. Adding noise, changing speed, and other augmentations must also keep labels meaningful and must not contaminate validation or test data.[^specaugment]

Segments from one long recording should generally be grouped by source recording. If the goal is to recognize speech from new speakers, split by speaker too. Otherwise, familiar voice characteristics can make evaluation overly optimistic.

## 9. Recommendation and Ranking: Histories, Candidates, and Negatives Are Part of Data Design

Recommendation tasks turn users, items, and their interactions into model inputs. They combine ordinary numerical and text preprocessing with specific historical boundaries.[^recommender]

### 9.1. Identifier Mappings and Side Information

Map user and item **identifiers (IDs)** to consecutive indices for embedding lookups. For example, original item IDs `10001, 85042` can map to `1, 2`. The difference between identifier values does not indicate similarity.

**Side information** can include prices, categories, and titles. For example, transform prices numerically, encode item categories, and represent titles as text features. For new users or items without history, define unknown identifiers and available side information.[^recommender]

### 9.2. Histories Include Only Events That Have Already Happened

For example, use the most recent 20 clicks to predict the next one. Sort chronologically and select behavior before the target event. If fewer than 20 events are available, pad and provide a mask. The click being predicted cannot also appear in the history.

When simulating future recommendations, aggregates such as a user's cumulative click count or an item's popularity must also use only records available by prediction time. Do not compute them once over the entire dataset period and fill them back into earlier records.

### 9.3. Negative Samples Do Not Necessarily Mean Dislike

**Negative sampling** selects candidate records for contrast. If a user clicked A, sample B and C from other items that existed and met candidate conditions at that time. Retrieval models can also use items belonging to other samples in the same batch as contrasting candidates.[^retrieval]

“No click” can mean “not seen,” not necessarily “disliked.” Sampling must match task assumptions, exclude known positives for the current example, and check conflicts caused by duplicate items. Items released in the future must not enter past candidate sets simply because they eventually appear in the offline dataset.

Record candidate-set and negative-sampling construction during evaluation. Ranking among a few sampled candidates and retrieving from a full catalog are different evaluation problems. Scores cannot be directly compared without considering candidate scope.[^retrieval]

## 10. Consistency Across Training, Validation, and Deployment

Preprocessing is not limited to the period before training. Every input in deployment and online serving must follow the same processing rules and enter the same feature space.[^compose][^recommender]

Save the following states and specifications with the model:

| What to save | Example | Problem prevented |
| --- | --- | --- |
| Fields and units | `age` in years; `annual_spend` in yuan | Changes in column order or units |
| Fitted parameters | Training means, imputation medians, and transformation parameters | A different coordinate system estimated in production |
| Category and vocabulary mappings | City encodings, tokenizer configuration, and user-ID tables | The same identifier meaning different things across environments |
| Task configuration | Image dimensions, sampling rate, window length, and special tokens | Inputs with a different structure |
| Versions and data boundaries | Data snapshots, split indices, dependency versions, and random seeds | Inability to reproduce an experiment |

Monitor **distribution shift**, where production data differ in distribution from training data. Examples include more users from new cities, higher missingness, or images from different devices. Investigate causes and performance effects rather than silently replacing scalers or vocabularies with estimates from current production data.[^monitoring]

Finish with this checklist:

- Do any inputs contain information unavailable at prediction time?
- Do samples from the same source, augmented versions, records from the same patient, or neighboring windows cross dataset splits?
- Are imputation, scaling, vocabularies, projections, and feature selection fitted only on training data?
- Are class resampling and random augmentation limited to training?
- Are there defined rules for new categories, missing fields, empty text, short audio, and insufficient history?
- Are images and boxes, text and labels, and audio and transcripts still aligned?
- Do validation and testing use only data and candidates available in the real setting?
- Are preprocessing states saved with the model and reused in production?

## Summary

Three questions organize preprocessing: **Are the data trustworthy? Does their representation suit the model? Are evaluation boundaries valid?**

Tabular tasks emphasize missingness, scales, categories, and feature relationships. Image tasks emphasize input specifications and geometric annotations. Text tasks emphasize tokenization, lengths, and supervised positions. Time series must respect prediction time. Audio requires matching sampling rates, acoustic representations, and transcripts. Recommendation tasks also require well-defined histories, candidates, and negative samples.

In practice, start with a baseline combining an appropriate split, simple preprocessing, and a basic model. Add methods one at a time and compare them under the same validation protocol. Preprocessing is valuable because it matches inputs to the task, not because it executes every technique on a checklist.

## Figure Notes

Figures 1–4 are original teaching diagrams, not real samples, research results, or software screenshots. Figure 2 uses a programmatically drawn car scene. Chinese text in Figure 3 is the example input; its IDs and labels come from the specified toy vocabulary, not an actual pretrained model. The other figure annotations are in English.

The [figure-generation script](/assets/files/01000002/01000002-001.py) uses only the Python standard library and was run with Python 3.14.7. Bounding-box flips, input/label lengths, and time-window boundaries were checked. From the repository root, run `python assets/files/01000002/01000002-001.py` to regenerate the four SVGs in this article’s image directory and print the example coordinates and sequences. Back up manual edits first. The figures were rendered and inspected with Inkscape 1.4.4.

## References

The sources below are primarily official documentation, original papers, and materials by the original authors. Check API details against the versions you actually install.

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
