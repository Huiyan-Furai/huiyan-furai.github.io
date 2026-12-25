---
lang: en
translation_key: "01000005"
title: Deep Learning Hyperparameters and Training Behavior
date: 2026-12-10 00:00:00 +0800
categories: [Study Notes, Deep Learning]
tags: [Deep Learning, Hyperparameters, Model Training, Optimization, Regularization]
description: How common hyperparameters affect loss curves, training stability, and generalization in image, text, time series, tabular, and recommendation tasks.
toc: true
math: true
---

Hyperparameters determine a deep learning model's structure, how it updates, how long it trains, and what constraints shape its learning. With the same data and network, one configuration might learn slowly, another might oscillate, and a third might fit the training set while predicting poorly on new data.[^dl][^optimization]

Three questions guide the discussion: **Which part of training changes? What happens when the value goes up or down? What evidence should guide the next adjustment?** A basic understanding of inputs, predictions, loss functions, and training and validation sets is enough to get started. See the [machine learning overview]({% post_url 01000001 %}) and [data preprocessing]({% post_url 01000002 %}) for background. Figures use exact calculations, constructed curves, or seeded runs on synthetic data, as indicated in their captions.

## 1. Where Hyperparameters Act

### Parameters and hyperparameters

An optimizer learns model parameters from data. A person or a search procedure selects hyperparameters. Some, such as the learning rate, can follow a predefined schedule during training.[^dl]

| Setting | Examples | What controls it |
| --- | --- | --- |
| Model parameters | Network weights and biases | Gradient updates |
| Architecture | Depth, hidden width, embedding dimension | Model design or search |
| Optimization | Learning rate, batch size, momentum, update budget | Training configuration and schedules |
| Regularization | Weight decay, dropout probability, augmentation strength | Training configuration |
| Inputs and objectives | Input size, sequence length, loss weights | Data and task configuration |
| Inference | Classification threshold, sampling temperature | Prediction or generation settings |

In a house-price model, a connection weight going from 0.1 to 0.12 is parameter learning. Changing a hidden layer from 64 to 128 units or the learning rate from 0.001 to 0.0003 is hyperparameter tuning. Changing a classification threshold from 0.5 to 0.3 changes how existing scores become predictions.

### One training update

In mini-batch stochastic gradient descent (SGD),[^optimization]

$$
g_t=\frac{1}{B}\sum_{i\in\mathcal{B}_t}\nabla_\theta\ell_i(\theta_t),
\qquad
\theta_{t+1}=\theta_t-\eta_t g_t.
$$

Here $\theta_t$ is the parameter vector before update $t$, $\mathcal{B}_t$ is a batch of $B$ samples, $\ell_i$ is the loss for sample $i$, $g_t$ is the batch gradient estimate, and $\eta_t$ is the learning rate. This basic update isolates the effect of the gradient and learning rate.

![Training samples are batched and augmented before prediction. The loss supplies gradients, the optimizer updates the parameters, and validation guides configuration choices.]({{ '/assets/img/posts/01000005/01000005-001.svg' | relative_url }})

_**Figure 1. Hyperparameters act at different points in training.** Solid arrows show the flow of computation in one update. The dashed arrow feeds the updated parameters back into the model. Validation guides configuration and checkpoint selection._

### Steps, epochs, and the training budget

An **optimizer step** is one parameter update. An **epoch** typically covers one pass through the training data. **Batch size** is the number of samples in one batch computation; the effective batch per update can span several such batches. A budget can be measured in updates, samples, valid tokens, or elapsed time.

For 3,200 samples on one device, using every sample and updating after each batch:

| Batch size | Updates per epoch | Updates in 10 epochs | Samples seen in 10 epochs |
| --- | --- | --- | --- |
| 32 | 100 | 1,000 | 32,000 |
| 128 | 25 | 250 | 32,000 |

Equal epochs and equal update counts answer different questions. Review step-based learning rate schedules, validation intervals, and stopping criteria when changing batch size.

## 2. Reading Training Curves

### Three kinds of evidence

Read **training metrics** for fit, **validation metrics** for performance on held-out data, and **process measurements** such as learning rate, gradient norms, throughput, and memory use for context. Match metrics to the task: classification scores, forecast errors, or ranking quality. Compare numeric losses on a common objective and scale.[^dl][^metrics]

### Common interpretations

- **Validation loss below training loss.** Training can use dropout or augmentation while validation uses clean inputs. An epoch's training log can also average several model states, whereas validation uses the end-of-epoch checkpoint. Align evaluation conditions before comparing.
- **A smoother curve.** Larger batches, more averaging, or log smoothing can all smooth a curve. Use validation metrics to assess performance.
- **Validation loss rises while accuracy stays flat.** Predictions can keep the same labels while becoming more confidently wrong. Assigning the correct class a probability of 0.01 incurs much more cross-entropy than assigning it 0.49, even when both predictions are wrong.[^cross-entropy]
- **Loss suddenly drops.** Check for a change in learning rate, sampling, augmentation, or aggregation.
- **Both curves remain poor.** Check optimization, labels, preprocessing, and implementation alongside model capacity.

## 3. Optimization: Step Size and Direction

### Learning rate

The learning rate scales each update. Its useful range depends on the optimizer, data scale, model, initialization, and stage of training. A small value can stabilize training but take too long. A larger value can accelerate early progress, while an excessive one can cause oscillation or divergence.[^dl]

For $L(w)=\frac12w^2$, gradient descent gives

$$
w_{t+1}=(1-\eta)w_t.
$$

For $w_0\ne0$, $0<\eta<1$ approaches zero from one side, $\eta=1$ reaches it in one step, and $1<\eta<2$ alternates sides while the loss falls. At $\eta=2$ the loss stays constant, and above 2 it grows. **An oscillating parameter can still have a steadily falling loss.**

![Static comparison of normalized quadratic losses for three learning rates.]({{ '/assets/img/posts/01000005/01000005-002.svg' | relative_url }})

![A parameter moves along a quadratic loss surface while a second plot tracks normalized loss for four learning rates.]({{ '/assets/img/posts/01000005/01000005-002.gif' | relative_url }})

_**Figure 2. Learning rates on a quadratic loss.** All runs start at $w_0=1$. The loss plot shows $L_t/L_0$. The animation adds 1.8 to the static comparison: the parameter alternates around zero while the loss falls. At 2.1 the trajectory leaves the fixed plot range._

For a small convolutional neural network (CNN) trained from scratch, compare learning rates across orders of magnitude, then narrow the search. Search separately when fine-tuning a pretrained model.[^transfer]

### Batch size and gradient noise

At fixed parameters with approximately independent samples, variance in the batch mean gradient falls roughly as $1/B$. Smaller batches usually use less memory per computation and make more updates per epoch; larger batches yield steadier gradient estimates and can improve throughput. Compare generalization separately from the noise in the loss of the current sampled batch.[^dl][^large-batch]

![Mean gradients for batches of 8, 32, and 128 samples, followed by batch and fixed-validation losses against samples processed.]({{ '/assets/img/posts/01000005/01000005-003.gif' | relative_url }})

_**Figure 3. Batch size changes gradient noise and update frequency.** The animation first samples repeatedly at fixed parameters, then compares three independently trained linear regressions on synthetic data. The horizontal axis counts samples processed, and the legend shows the updates made at each batch size._

Gradient accumulation combines microbatches before an optimizer update. One device using 16 samples per microbatch and accumulating four microbatches per update gives $B_{\text{effective}}=16\times4=64$. Normalize the accumulated gradients appropriately, especially when batches contain different numbers of valid samples or tokens. Batch normalization (BN) may still use statistics from each microbatch.[^accumulation][^bn] Treat the reported linear learning rate scaling rule as a result for a specific SGD setup and check it against your own configuration.[^large-batch]

### Optimizers, momentum, and adaptive statistics

An optimizer is a choice of update rule. The settings inside each rule are what you tune.

- **SGD with momentum:** In $v_t=\mu v_{t-1}+g_t$, a larger $\mu$ retains earlier directions longer. It can smooth movement through a narrow valley, but can carry an update too far after the direction changes. This form also changes the scale of the accumulated update.[^sgd]
- **Adaptive Moment Estimation (Adam):** Adam estimates first and second gradient moments. Values of $\beta_1$ and $\beta_2$ closer to 1 usually give those estimates longer memory and a slower response. $\epsilon$ supports numerical stability.[^adam]
- **AdamW:** AdamW decouples weight decay from the adaptive gradient update. With Adam, adding an L2 loss term and applying decoupled decay produce different updates.[^adamw]

For an image classifier using SGD, moving momentum from 0.9 to 0.99 can make updates more persistent and may require a smaller learning rate. Search for the learning rate again when switching to AdamW.

### Learning rate schedules and warmup

A schedule changes the learning rate over training. Warmup starts low and increases toward the target rate.[^transformer][^large-batch]

| Setting | Smaller or earlier | Larger or later |
| --- | --- | --- |
| Peak learning rate | More conservative, potentially slower | Faster progress or greater instability |
| Warmup length | Reaches the peak sooner, with a greater risk of early instability | More gradual updates, using more of the budget |
| Start of decay | Smaller steps sooner, possibly stalling progress | Longer large updates, possibly making refinement harder |
| Minimum learning rate | Little late movement | More room to adjust, with possible residual oscillation |

Common schedules use steps, cosine decay, or reductions triggered by a validation plateau. The cosine describes the learning rate itself.[^schedulers]

![A shared update marker moves through learning rate schedules above and training and validation losses below.]({{ '/assets/img/posts/01000005/01000005-004.gif' | relative_url }})

_**Figure 4. Warmup, decay, and loss response.** Four schedules share a peak rate and an update budget. The first comparison varies warmup length and the second varies the start of decay. Constructed loss curves illustrate a possible early spike and a possible early plateau._

## 4. Fit and Generalization

### Training length and early stopping

Underfitting leaves useful structure unlearned. Overfitting improves the fit to training data without a corresponding gain on new data.[^dl]

![Training and validation losses stay high, improve together, or diverge after a validation minimum.]({{ '/assets/img/posts/01000005/01000005-005.svg' | relative_url }})

_**Figure 5. Training and validation losses are read together.** **a.** High losses invite checks of optimization, inputs, and capacity. **b.** Both improve. **c.** Training loss keeps falling while validation loss rebounds; the validation metric identifies a checkpoint to keep. Solid lines show training and dashed lines show validation. The curves are schematic._

A short run can end while both curves are still improving. Longer training can improve both or mainly improve training fit, depending on the task and regularization. Early stopping ends a run when a monitored metric stops improving enough. With one check per epoch, `patience=5` means five consecutive checks without the required improvement. Checking every 200 steps gives the same value a different time scale. Configure restoration of the best checkpoint as needed.[^early-stopping]

### Weight decay

Weight decay shrinks parameters toward zero during updates. A simplified AdamW update is[^adamw]

$$
\theta_{t+1}=(1-\eta_t\lambda)\theta_t-\eta_t u_t,
$$

where $\lambda$ is the decay coefficient and $u_t$ is Adam's adaptive update direction. Parameter groups may handle biases and normalization parameters separately. Weaker decay allows closer fitting, including fitting noise. Stronger decay can help when the train–validation gap is large, but too much can suppress useful fitting. For a house-price model following outliers while validation worsens, first check the labels and units, then compare decay settings. The accumulated effect depends on learning rates and update counts. Under particular definitions L2 and decay can be equivalent in plain SGD, while Adam generally treats them differently.[^adamw]

### Dropout

Dropout randomly masks activations during training. In common implementations, $p$ is the drop probability and retained activations are rescaled to preserve their expectation. Evaluation disables the mask. Small $p$ barely disrupts the representation, an intermediate value can reduce dependence on a few features, and a large value may remove too much information. For a small tabular classifier, $p=0$, 0.1, and 0.3 are example search candidates.[^dropout]

![Noisy regression points and fitted curves beside training and validation errors for different L2 and dropout settings.]({{ '/assets/img/posts/01000005/01000005-006.gif' | relative_url }})

_**Figure 6. Regularization strength and fitted shape.** The synthetic regression varies explicit L2 first and feature dropout probability second. Each run starts from the same initialization. Mean squared error is evaluated with dropout off, and the L2 penalty is listed separately._

### Model capacity: depth, width, and embeddings

Capacity is the range of functions a model can represent. Architecture and constraints matter alongside parameter count.[^dl]

| Hyperparameter | Smaller | Larger | Example |
| --- | --- | --- | --- |
| Depth | Fewer levels of representation, often cheaper | More complex compositions, harder optimization or higher cost | Image layers combining local patterns |
| Hidden width | Fewer features, possible bottleneck | More complex fits, potentially including noise | Widening a tabular layer from 64 to 128 units |
| Embedding dimension | Compact representation, possible loss of distinctions | More relationships, higher memory and data needs | Longer vectors for users and items |

![Classifiers of widths 3, 12, and 36 form decision boundaries while training and validation error are plotted.]({{ '/assets/img/posts/01000005/01000005-007.gif' | relative_url }})

_**Figure 7. Width and decision boundaries.** Three single-hidden-layer models share synthetic data, Adam settings, and an update budget. Circles and squares identify training classes, and the right panel tracks training and validation classification error._

## 5. Image Tasks: Augmentation, Resolution, and Loss Weights

### Augmentation strength in classification

Data augmentation varies training inputs through operations such as cropping, flipping, and color changes. A useful transformation preserves the meaning of the label. Weak augmentation can leave shortcuts such as the background or a fixed position intact. Moderate changes can improve robustness while making training harder. Strong changes can remove the evidence for a label.[^vision]

For a cat-versus-dog classifier, a crop that still shows the animal is useful; a crop containing only lawn has lost the evidence. Arbitrary rotations can also change the meaning of a digit.

![A diamond under light, medium, and heavy occlusion beside loss curves from three independent training runs.]({{ '/assets/img/posts/01000005/01000005-008.gif' | relative_url }})

_**Figure 8. Occlusion changes the information available to the model.** The square's side is 15%, 42%, or 82% of the image width. The runs train independently and share the same unmasked validation set. The corner marker often matches the class in training but is independent of it in validation, so validation loss can rise while training loss falls._

### Input resolution in detection and segmentation

Object detection predicts categories and locations; semantic segmentation assigns a class to each pixel. Resolution determines how much detail reaches either model.[^vision]

Lower resolution usually saves memory and computation, but can reduce small objects to a few pixels. Higher resolution can preserve boundaries and small targets, often at the cost of a smaller batch. Upsampling a low-resolution source enlarges the pixels already available. Doubling width and height quadruples the pixel count and can roughly quadruple the size of many convolutional activations. Global attention can scale more steeply, depending on the implementation.

![Equal-size views of a resampled synthetic scene, with magnified insets showing thin lines and small objects blending into the background.]({{ '/assets/img/posts/01000005/01000005-009.gif' | relative_url }})

_**Figure 9. Input resolution and small objects.** The scene is sampled from 192 × 192 down to 12 × 12 and displayed at the same size. Insets show thin lines and small squares mixing with the background within individual pixels._

### Class imbalance and multiple loss terms

When background dominates an image, average loss can hide foreground errors. Class weights and the weights of individual task losses shift the optimization emphasis.[^cross-entropy][^focal] A weighted binary loss for one example is

$$
\ell=-\alpha y\log p-(1-y)\log(1-p),
$$

where $y\in\{0,1\}$ is the label, $p$ is the foreground probability, and $\alpha$ weights the foreground term. Check the framework's reduction rule when applying this across a batch. Raising $\alpha$ can improve recall at the cost of false positives. Lowering it can reduce false positives while missing more targets. Oversampling also changes the contribution of the foreground and belongs in the comparison.

For small-lesion segmentation, use recall, precision, and overlap as well as overall pixel accuracy. Precision is the fraction of predicted foreground that is correct, and recall is the fraction of true foreground found. Intersection over Union (IoU) and Dice measure overlap.[^metrics]

A larger focal loss exponent $\gamma$ reduces easy examples' relative contribution. This differs from class weighting, and emphasizing hard examples can amplify label errors. Detection also has relative weights for classification and localization losses.[^focal]

![Decision regions for three foreground weights at a fixed threshold, with missed positives and false alarms marked and precision and recall plotted.]({{ '/assets/img/posts/01000005/01000005-010.gif' | relative_url }})

_**Figure 10. Foreground weight, misses, and false alarms.** Three classifiers train independently and share a validation set and a 0.5 threshold. Red rings mark false negatives, purple slashes mark false positives, and the right panel tracks precision and recall._

## 6. Text Tasks: Fine-Tuning and Context Length

### Fine-tuning a pretrained review classifier

Fine-tuning continues training from existing weights. For sentiment classification with a pretrained Transformer encoder such as Bidirectional Encoder Representations from Transformers (BERT), the aim is to adapt to the new labels while retaining useful representations.[^bert][^transformer]

1. **Set the scope.** Training the classification head and unfreezing the entire encoder require different update magnitudes and resources.
2. **Start with the learning rate.** Large updates can disrupt existing representations; small ones can leave adaptation incomplete within the budget.
3. **Monitor duration.** Extra epochs on small datasets may mainly improve training loss.
4. **Record parameter groups.** The head and pretrained encoder can use different learning rates.

The BERT paper considered $2\times10^{-5}$, $3\times10^{-5}$, and $5\times10^{-5}$ for full-model classification fine-tuning. These illustrate a narrow search for that setup.[^bert]

### Maximum sequence length

A token is a unit produced by a tokenizer. The maximum sequence length controls how much of each input the model sees. Short limits can cut off a conclusion or a negation. Longer limits retain context and can increase memory and computation. With dynamic padding, the actual cost depends on the lengths in the batch. The architecture and pretrained position representations also constrain usable length.

Standard dense self-attention has $T^2$ possible token pairs at length $T$. Implementations can reduce storage or execution cost, so measure the cost of increasing the context in the actual setup.[^transformer]

![Longer retained prefixes reveal the review's negative ending, and the grid grows with the number of retained tokens.]({{ '/assets/img/posts/01000005/01000005-011.gif' | relative_url }})

_**Figure 11. Truncation and evidence at the end of a review.** One tokenization rule is used throughout. The longest setting retains “not come back.” The grid counts $T^2$ possible attention pairs._

### Comparing text generation by valid tokens

The same number of sequences can contain different counts of valid tokens. Record supervised positions and padding along with batch size.

- **Supervised positions:** Scoring only the reply and scoring the entire conversation define different objectives.
- **Perplexity:** With natural logarithms, it is the exponential of mean negative log likelihood. Compare using the same tokenizer and evaluation corpus.[^perplexity]
- **Label smoothing:** Moving some target mass to other classes discourages extreme confidence and changes the training objective. Use a common evaluation metric across smoothing strengths.[^transformer][^cross-entropy]
- **Temperature and top-p:** These usually control sampling at inference and can change the style or randomness of generated text.

For 32 sequences, mean valid lengths of 128 and 512 differ by a factor of four in tokens. State whether the budget and throughput count updates, sequences, or valid tokens.

## 7. Time Series, Tabular Data, and Recommendation

### Lookback windows and forecast horizons

The lookback window sets how much history the model sees; the forecast horizon sets how far ahead it predicts.[^time-series] In hourly electricity forecasting, 24 hours cover one day, while 168 hours can capture weekday and weekend patterns. Forecasts one and 24 hours ahead define different tasks. Longer windows may include outdated patterns and change how many examples can be formed; use common evaluation times when comparing.

![Three aligned timelines show 24 hours of history for a 24-hour forecast, 168 for 24, and 168 for one, with all inputs before the forecast origin.]({{ '/assets/img/posts/01000005/01000005-012.svg' | relative_url }})

_**Figure 12. Lookback and forecast horizon change different parts of the example.** **a.** Use 24 past hours to forecast 24 future hours. **b.** Extend the history to 168 hours. **c.** Keep that history and shorten the horizon to one hour. The shared scale uses blue for history, orange for targets, and a dashed line for the forecast origin._

Split training, validation, and test data along meaningful time boundaries, fitting normalization on training data alone. Report errors by forecast step so distant errors remain visible.[^time-series][^pitfalls]

### Gradient clipping

Global norm clipping limits the size of a gradient:[^clipping]

$$
g'_t=g_t\min\left(1,\frac{c}{\lVert g_t\rVert_2}\right).
$$

The threshold $c$ is positive; a zero gradient stays zero. Smaller thresholds rescale more updates and may suppress normal learning. Larger thresholds preserve more of the original gradient. For plain SGD the update norm is bounded by the learning rate times $c$; momentum and adaptive scaling affect the final update differently.

For a long short-term memory network (LSTM) trained on long sequences, inspect gradient norms and clipping frequency to see whether the rule catches occasional spikes or shrinks almost every update.[^clipping]

![The same gradient norms are replayed at four thresholds, and arrows show shorter gradients retaining their direction.]({{ '/assets/img/posts/01000005/01000005-013.gif' | relative_url }})

_**Figure 13. Thresholds change the clipped gradient norm.** Dashed gray is the original norm, solid green the clipped norm, and dashed orange the threshold. The same constructed record is replayed four times. Arrows compare magnitude and direction before and after clipping._

### Tabular regression: width and target scale

For a multilayer perceptron (MLP) predicting house prices:

1. **Set feature scales.** Estimate preprocessing statistics from training data.
2. **Tune learning rate and capacity.** A narrow model can underfit; a wider model has more parameters and can fit more noise.
3. **Compare on a common target scale.** When training on log or standardized prices, also report a suitable metric after mapping predictions back to real units.
4. **Use the validation gap to guide regularization.** Check the split, capacity, decay, and early stopping.

Mean squared error (MSE) and mean absolute error (MAE) respond differently to large errors. A lower number is meaningful only on a common metric and scale.[^metrics][^pitfalls]

### Recommendation ranking: embeddings and negative samples

Recommendation models often embed users and items and sample unobserved interactions as negatives.[^bpr] Larger embeddings can represent more relationships, but sparse users or items may provide too little data to learn them. More negatives add contrast and computational cost, and some may be items the user would like. Harder negatives can teach finer distinctions while increasing exposure to false negatives.

For example, keep the embedding dimension fixed and compare one, four, and 16 negatives per positive. Report how the loss is normalized. Use the same candidate set and sampling protocol for validation, and compare Recall@K or normalized discounted cumulative gain (NDCG@K).[^metrics][^bpr]

## 8. Tuning Priorities by Task

Use these priorities as starting points after checking the data and implementation.

| Task | Start with | Then check | Metric or comparison to interpret carefully |
| --- | --- | --- | --- |
| Cat and dog classification | Learning rate, batch size, training length | Augmentation, decay, capacity | Smoothness of training loss |
| Small-object detection or segmentation | Input size, visibility, loss weights | Batch size, sampling, augmentation | Overall pixel accuracy |
| Review classification fine-tuning | Learning rate, frozen layers, truncation | Training length, warmup, regularization | A generic default configuration |
| Language model training or fine-tuning | Valid token budget, learning rate, supervised positions | Context, schedule, gradient stability | Perplexity across tokenizers |
| Hourly electricity forecasting | Temporal split, lookback, horizon | Learning rate, capacity, clipping | Errors averaged across horizons |
| House-price regression | Feature and target scales, learning rate | Width, decay, early stopping | Losses in different units |
| Product recommendation | Candidate evaluation protocol, negative sampling | Embeddings, regularization, learning rate | Summed losses across negative counts |

### A comparison sequence

1. **Establish a baseline.** Fix the split, preprocessing, metric, and budget. Save the configuration and checkpoint, and verify that the model can fit a small subset.
2. **Check training stability.** Inspect inputs, labels, learning rates, and numerical behavior. Log gradient norms and unusual steps.
3. **Find a usable learning rate range.** Try coarse orders of magnitude such as $10^{-5}$, $10^{-4}$, and $10^{-3}$, guided by the model and optimizer.
4. **Set the batch size and budget.** Compare memory, throughput, and target accuracy, and name the budget unit.
5. **Improve validation performance.** Tune capacity, weight decay, dropout, and task-specific settings.
6. **Recheck interactions.** Changing batch size, resolution, or training length can affect the learning rate, feasible batch size, or schedule and decay.
7. **Repeat the strongest candidates.** Compare means, variability, and compute across seeds. Use the test set after settling on the final configuration.

One-factor comparisons help explain effects; the best combination can depend on interactions. Random search samples from chosen ranges and can cover useful values more efficiently than a fixed grid under a limited budget. Search positive scale parameters logarithmically and decide separately whether to include zero.[^random-search]

![A tuning flowchart checks data and stability, then uses poor fit or a generalization gap to choose the next experiment before a final test.]({{ '/assets/img/posts/01000005/01000005-014.svg' | relative_url }})

_**Figure 14. Evidence guides the next experiment.** Arrows indicate diagnostic priorities. Validation selects the configuration, and the test set is reserved for the final evaluation._

### A minimal experiment record

- **Data:** Split version, sample or token count, input size or length, augmentation, and sampling.
- **Model:** Architecture, pretrained source, trainable parameters, and parameter groups.
- **Optimization:** Optimizer, learning rate schedule, effective batch, decay, clipping, and budget.
- **Results:** Best validation metric, corresponding checkpoint, run time, peak memory, and seed.
- **Decision:** What changed, which effect was expected, and whether the evidence supports the next comparison.

A random seed helps control initialization, shuffling, and other random operations. Repeating important comparisons is more informative than selecting the best seed, especially across devices or implementations.[^reproducibility]

## 9. Takeaways

- **Start with the mechanism.** Learning rate sets update scale, batch size changes the gradient estimate and update count, and the schedule changes step size over time.
- **Separate fit from generalization.** Read training and validation evidence together when changing capacity, duration, or regularization.
- **Look for information bottlenecks.** Small objects, trailing text evidence, and useful seasonal cycles can disappear when input settings are too restrictive.
- **Tune settings as a configuration.** Learning rate, batch size, decay, schedule, and budget interact.
- **Give the next experiment a clear question.** Choose plots and metrics that distinguish the explanations you want to compare.

## References

[^dl]: Goodfellow, Bengio, and Courville, [Deep Learning, Chapters 7 and 8](https://www.deeplearningbook.org/), 2016.
[^optimization]: PyTorch, [Optimizing Model Parameters](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html).
[^metrics]: scikit-learn, [Metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html).
[^cross-entropy]: PyTorch, [CrossEntropyLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html).
[^transfer]: PyTorch, [Transfer Learning for Computer Vision Tutorial](https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html).
[^large-batch]: Goyal et al., [Accurate, Large Minibatch SGD: Training ImageNet in 1 Hour](https://arxiv.org/abs/1706.02677), 2017.
[^accumulation]: PyTorch, [Automatic Mixed Precision examples: Gradient accumulation](https://docs.pytorch.org/docs/stable/notes/amp_examples.html#gradient-accumulation).
[^bn]: Ioffe and Szegedy, [Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift](https://arxiv.org/abs/1502.03167), 2015.
[^sgd]: PyTorch, [SGD](https://docs.pytorch.org/docs/stable/generated/torch.optim.SGD.html).
[^adam]: Kingma and Ba, [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980), 2014.
[^adamw]: Loshchilov and Hutter, [Decoupled Weight Decay Regularization](https://arxiv.org/abs/1711.05101), 2017.
[^transformer]: Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.
[^schedulers]: PyTorch, [How to adjust learning rate](https://docs.pytorch.org/docs/stable/optim.html#how-to-adjust-learning-rate).
[^early-stopping]: Keras, [EarlyStopping](https://keras.io/api/callbacks/early_stopping/).
[^dropout]: Srivastava et al., [Dropout: A Simple Way to Prevent Neural Networks from Overfitting](https://jmlr.org/papers/v15/srivastava14a.html), 2014. See also PyTorch's [Dropout](https://docs.pytorch.org/docs/stable/generated/torch.nn.Dropout.html) for the probability and scaling conventions.
[^vision]: Torchvision, [Transforming and augmenting images](https://docs.pytorch.org/vision/stable/transforms.html).
[^focal]: Lin et al., [Focal Loss for Dense Object Detection](https://arxiv.org/abs/1708.02002), 2017.
[^bert]: Devlin et al., [BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](https://arxiv.org/abs/1810.04805), 2018.
[^perplexity]: Hugging Face Transformers, [Perplexity of fixed-length models](https://huggingface.co/docs/transformers/perplexity).
[^time-series]: TensorFlow, [Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series).
[^pitfalls]: scikit-learn, [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html).
[^clipping]: Pascanu, Mikolov, and Bengio, [On the difficulty of training Recurrent Neural Networks](https://arxiv.org/abs/1211.5063), 2012.
[^bpr]: Rendle et al., [BPR: Bayesian Personalized Ranking from Implicit Feedback](https://arxiv.org/abs/1205.2618), originally published in 2009; arXiv version from 2012.
[^random-search]: Bergstra and Bengio, [Random Search for Hyper-Parameter Optimization](https://jmlr.org/papers/v13/bergstra12a.html), 2012.
[^reproducibility]: PyTorch, [Reproducibility](https://docs.pytorch.org/docs/stable/notes/randomness.html).
