# Titanic Lab

A browser-based companion to [Digit Lab](https://github.com/groneatsmeats-ui/digit-lab) for beginning business students. Train a logistic classifier and a small nonlinear neural network, explore hypothetical passenger profiles and inspect real held-out errors.

## Classroom activity
1. Train the default four-neuron network alongside the linear baseline.
2. Compare training loss and held-out accuracy. More neurons need not improve either result.
3. Change age or recorded sex and compare estimates across ticket classes.
4. Reveal one passenger's recorded outcome. Identify a limitation of the records.
5. Change only the number of hidden neurons and retrain.

## Running the lab
Serve the repository root with GitHub Pages or run `python -m http.server 8000` and open http://localhost:8000. No packages or API keys are needed. The worker runs entirely in the browser.

## Method and data
The bundled rows are selected columns from [Data Science Dojo's Titanic CSV](https://github.com/datasciencedojo/datasets/blob/master/titanic.csv), the familiar 891 labeled passenger records also used in the [course's Kaggle dataset](https://www.kaggle.com/datasets/yasserh/titanic-dataset). Columns in passengers.js are ID, survived, class, recorded female indicator and age. A seeded shuffle gives 713 training and 178 held-out records. Only training ages determine the imputation median. Class uses two indicator variables and age is centered and scaled by fixed constants. Both models train for 60 passes using the same shuffled examples, binary cross-entropy and a decaying step size. The network uses tanh hidden units and a sigmoid output. Logistic regression uses an additive score and a sigmoid output. Both predict survival at probability ≥ 0.5. Repeated model comparisons on the same held-out set are exploratory.
