/* MSc MLAI 2027 learning data. Original practice content aligned to the SU module
   framework weightings; NOT reproductions of SU assessment items. */
window.MLAI = window.MLAI || {};

MLAI.program = {
  name: "MSc Machine Learning and Artificial Intelligence",
  uni: "Stellenbosch University",
  year: 2027,
  credits: 180,
  mode: "Part-time (two-year split agreed with coordinator)",
  structure: "4 core x 15cr + 6 of 7 electives x 10cr + 60cr research project"
};

MLAI.modules = [
  { id: "mml", name: "Mathematics for Machine Learning", type: "core", cr: 15,
    weeks: "18 Jan - 5 Feb", code: "14394-811",
    desc: "Linear algebra, analytic geometry, matrix decompositions, vector calculus, probability, optimisation, regression, PCA, GMM, SVM.",
    labs: ["transform", "geometry", "svd", "gradient", "gaussian", "optim", "regression", "pca", "gmm", "svm"],
    prereq: [] },
  { id: "pmr", name: "Probabilistic Modelling and Reasoning", type: "core", cr: 15,
    weeks: "22 Feb - 5 Mar",
    desc: "Probability, marginalisation, sum-product, Markov blankets, HMMs, EM, graphical models, information theory.",
    labs: ["gaussian", "gmm", "montecarlo"], prereq: [] },
  { id: "fodl", name: "Foundations of Deep Learning", type: "core", cr: 15,
    weeks: "1 Mar - 19 Mar",
    desc: "ML recap, gradient-based training, architectures, autoencoders, generative models. Gateway to DGM/CV/NLP.",
    labs: ["neural", "optim", "gradient"], prereq: [] },
  { id: "amls", name: "Applied Machine Learning at Scale", type: "core", cr: 15,
    weeks: "19 Jul - 13 Aug",
    desc: "A/B testing, ranking, recommender systems, user/content modelling, network effects.",
    labs: ["regression", "embeddings"], prereq: [] },
  { id: "dgm", name: "Deep Generative Models", type: "elective", cr: 10,
    weeks: "29 Mar - 2 Apr", desc: "VAEs, GANs, diffusion, autoregressive generative models.",
    labs: ["neural", "gmm", "gaussian"], prereq: ["fodl"] },
  { id: "brain", name: "AI and the Brain", type: "elective", cr: 10,
    weeks: "5 - 9 Apr", desc: "Hebbian learning, perceptrons, predictive coding, reward prediction, visual/auditory hierarchy.",
    labs: ["neural", "rl"], prereq: [] },
  { id: "cv", name: "Computer Vision", type: "elective", cr: 10,
    weeks: "12 Apr - 14 May", desc: "CNNs, detection, segmentation, style transfer, captioning, image generation.",
    labs: ["cnn", "neural"], prereq: ["fodl"] },
  { id: "mc", name: "Monte Carlo Methods", type: "elective", cr: 10,
    weeks: "26 - 30 Apr", desc: "Metropolis-Hastings, Gibbs, importance/slice sampling, exact sampling, annealing.",
    labs: ["montecarlo", "gaussian"], prereq: [] },
  { id: "nlp", name: "Natural Language Processing", type: "elective", cr: 10,
    weeks: "3 - 7 May", desc: "Embeddings, tagging/parsing, topic models, RNN/conv language models, seq2seq + attention.",
    labs: ["embeddings", "neural"], prereq: ["fodl"] },
  { id: "apm", name: "Advanced Probabilistic Modelling", type: "elective", cr: 10,
    weeks: "7 - 11 Jun", desc: "RBMs, belief propagation, variational inference, Gaussian/Dirichlet processes, collapsed Gibbs.",
    labs: ["gmm", "montecarlo", "gaussian"], prereq: ["pmr"] },
  { id: "rl", name: "Reinforcement Learning and Planning", type: "elective", cr: 10,
    weeks: "14 - 18 Jun", desc: "MDPs, exploration, Q-learning, policy gradients, hierarchical/model-based/multi-agent RL, planning.",
    labs: ["rl", "montecarlo"], prereq: ["mc"] },
  { id: "proj", name: "Research Project", type: "project", cr: 60,
    weeks: "Aug - Nov (target 15-19 Nov)", desc: "Supervised individual project; conference/journal-style paper + oral presentation.",
    labs: [], prereq: [] }
];

/* MML assessment calendar, exactly as the module framework lists it. */
MLAI.mmlAssessments = [
  { id: "A1", kind: "assignment", weight: 10, release: "2027-01-18", due: "2027-01-22", covers: "Week 1 (Ch2-5)" },
  { id: "Q1", kind: "quiz", weight: 14, date: "2027-01-20", covers: "Ch2 Linear Algebra, Ch3 Analytic Geometry" },
  { id: "Q2", kind: "quiz", weight: 14, date: "2027-01-25", covers: "Ch4 Matrix Decompositions, Ch5 Vector Calculus" },
  { id: "A2", kind: "assignment", weight: 10, release: "2027-01-23", due: "2027-01-29", covers: "Week 2 (Ch6-9)" },
  { id: "Q3", kind: "quiz", weight: 14, date: "2027-01-27", covers: "Ch6 Probability, Ch7 Continuous Optimisation" },
  { id: "Q4", kind: "quiz", weight: 14, date: "2027-02-01", covers: "Ch8 When Models Meet Data, Ch9 Linear Regression" },
  { id: "A3", kind: "assignment", weight: 10, release: "2027-01-30", due: "2027-02-05", covers: "Week 3 (Ch10-12)" },
  { id: "Q5", kind: "quiz", weight: 14, date: "2027-02-03", covers: "Ch10 PCA, Ch11 GMM" }
];

MLAI.timeline = [
  { weeks: "18 Jan - 5 Feb", label: "Mathematics for Machine Learning", type: "core" },
  { weeks: "8 - 12 Feb", label: "UG term 1 starts", type: "note" },
  { weeks: "22 Feb - 5 Mar", label: "Probabilistic Modelling and Reasoning", type: "core" },
  { weeks: "1 Mar - 19 Mar", label: "Foundations of Deep Learning", type: "core" },
  { weeks: "22 - 26 Mar", label: "Break (Mon/Fri holidays; UG term 1 ends 25 Mar)", type: "break" },
  { weeks: "29 Mar - 2 Apr", label: "Deep Generative Models", type: "elective" },
  { weeks: "5 - 9 Apr", label: "AI and the Brain", type: "elective" },
  { weeks: "12 Apr - 14 May", label: "Computer Vision", type: "elective" },
  { weeks: "26 - 30 Apr", label: "Monte Carlo Methods", type: "elective" },
  { weeks: "3 - 7 May", label: "Natural Language Processing", type: "elective" },
  { weeks: "24 - 28 May", label: "Break", type: "break" },
  { weeks: "7 - 11 Jun", label: "Advanced Probabilistic Modelling", type: "elective" },
  { weeks: "14 - 18 Jun", label: "Reinforcement Learning and Planning", type: "elective" },
  { weeks: "21 Jun - 16 Jul", label: "Break / project", type: "break" },
  { weeks: "19 Jul - 13 Aug", label: "Applied Machine Learning at Scale", type: "core" },
  { weeks: "Aug - Nov", label: "Research Project (target 15-19 Nov)", type: "project" }
];

/* Original practice questions. Each quiz mirrors a real MML quiz's chapter pair and 14% weight. */
MLAI.quizzes = [
  { id: "Q1", title: "Quiz 1 practice: Linear Algebra + Analytic Geometry", weight: 14, chapters: "MML Ch2-3",
    questions: [
      { q: "A is 4x4 with rank 3. What is dim(null(A))?", o: ["0", "1", "3", "4"], a: 1,
        e: "Rank-nullity: rank + nullity = n = 4, so nullity = 4 - 3 = 1." },
      { q: "For orthogonal vectors u, v, ||u+v||^2 equals:", o: ["||u||^2 + ||v||^2", "||u||^2 - ||v||^2", "2||u|| ||v||", "||u||^2 ||v||^2"], a: 0,
        e: "Pythagoras: the cross term 2<u,v> vanishes when u and v are orthogonal." },
      { q: "The projection of x onto a unit vector w is:", o: ["(x.w) w", "(x.w) x", "w / (x.w)", "x - (x.w) w"], a: 0,
        e: "proj_w x = <x,w> w for unit w; the scalar coefficient is the inner product." },
      { q: "det(2A) for A a 3x3 matrix with det(A)=5 is:", o: ["10", "20", "40", "5"], a: 2,
        e: "det(cA) = c^n det(A) = 2^3 * 5 = 40." },
      { q: "A set of vectors is a basis of R^3 iff it is:", o: ["any 3 vectors", "3 linearly independent vectors", "3 orthogonal vectors only", "any spanning set of 2"], a: 1,
        e: "In R^3, three linearly independent vectors automatically span, hence form a basis." },
      { q: "The angle between u and v satisfies cos(theta) =", o: ["<u,v> / (||u|| ||v||)", "||u|| ||v|| / <u,v>", "<u,v> / ||u-v||", "||u+v|| / ||u-v||"], a: 0,
        e: "Definition of the inner product: <u,v> = ||u|| ||v|| cos(theta)." }
    ] },
  { id: "Q2", title: "Quiz 2 practice: Matrix Decompositions + Vector Calculus", weight: 14, chapters: "MML Ch4-5",
    questions: [
      { q: "The singular values of A are the square roots of the eigenvalues of:", o: ["A", "A^T A", "A + A^T", "A^{-1}"], a: 1,
        e: "SVD: sigma_i = sqrt(lambda_i(A^T A)); equivalently of A A^T." },
      { q: "A symmetric positive-definite matrix admits which decomposition?", o: ["Cholesky A = L L^T", "only SVD", "Jordan only", "none"], a: 0,
        e: "SPD matrices have a Cholesky factorisation with lower-triangular L." },
      { q: "The gradient of f(x) = x^T A x (A symmetric) is:", o: ["A x", "2 A x", "x^T A", "2 x"], a: 1,
        e: "d/dx x^T A x = (A + A^T) x = 2 A x for symmetric A." },
      { q: "The Jacobian of f: R^n -> R^m has shape:", o: ["n x m", "m x n", "n x n", "m x m"], a: 1,
        e: "J_ij = df_i/dx_j, so m rows (outputs) by n columns (inputs)." },
      { q: "At a local minimum of a twice-differentiable f, the Hessian is:", o: ["positive semidefinite", "negative definite", "zero", "indefinite"], a: 0,
        e: "Second-order necessary condition: Hessian PSD at a local min (PD for strict)." },
      { q: "Eigenvectors of a symmetric matrix belonging to distinct eigenvalues are:", o: ["orthogonal", "parallel", "zero", "equal"], a: 0,
        e: "Spectral theorem: symmetric matrices have an orthonormal eigenbasis." }
    ] },
  { id: "Q3", title: "Quiz 3 practice: Probability + Continuous Optimisation", weight: 14, chapters: "MML Ch6-7",
    questions: [
      { q: "P(A|B) P(B) equals:", o: ["P(A cap B)", "P(A cup B)", "P(A) + P(B)", "P(A)/P(B)"], a: 0,
        e: "Product rule: P(A|B)P(B) = P(A cap B)." },
      { q: "For independent X, Y, Var(X+Y) =", o: ["Var X + Var Y", "Var X - Var Y", "Var X * Var Y", "0"], a: 0,
        e: "Independence removes the covariance term." },
      { q: "A differentiable f is convex iff:", o: ["f(y) >= f(x) + grad f(x).(y-x) for all x,y", "Hessian negative everywhere", "f is linear", "grad f = 0"], a: 0,
        e: "First-order convexity condition: the tangent under-estimates the function." },
      { q: "Gradient descent on a convex L-smooth f with step 1/L converges at rate:", o: ["O(1/k)", "O(1/k^2)", "exponential always", "diverges"], a: 0,
        e: "Sublinear O(1/k) for convex smooth; linear only under strong convexity." },
      { q: "The marginal of a joint Gaussian over a subset of coordinates is:", o: ["Gaussian", "uniform", "mixture", "undefined"], a: 0,
        e: "Gaussians are closed under marginalisation." },
      { q: "At a constrained minimum with active equality constraint, KKT requires grad f =", o: ["lambda grad g", "0 always", "-grad g", "lambda g"], a: 0,
        e: "Stationarity: grad f = lambda grad g, where the multiplier's sign is free (equivalently grad f + lambda grad g = 0 under the opposite sign convention)." }
    ] },
  { id: "Q4", title: "Quiz 4 practice: Models Meet Data + Linear Regression", weight: 14, chapters: "MML Ch8-9",
    questions: [
      { q: "Maximum likelihood chooses parameters that:", o: ["maximise P(data|theta)", "maximise P(theta|data)", "minimise prior", "maximise model size"], a: 0,
        e: "MLE maximises the likelihood; MAP maximises the posterior." },
      { q: "Ordinary least squares solves:", o: ["(X^T X) w = X^T y", "X w = y exactly always", "(X X^T) w = y", "w = X y"], a: 0,
        e: "Normal equations from setting the squared-loss gradient to zero." },
      { q: "Ridge regression adds which penalty?", o: ["lambda ||w||_2^2", "lambda ||w||_1", "lambda ||w||_0", "none"], a: 0,
        e: "Ridge = L2 penalty; Lasso = L1." },
      { q: "Increasing model complexity typically:", o: ["reduces bias, increases variance", "reduces both", "increases bias, reduces variance", "changes neither"], a: 0,
        e: "Bias-variance tradeoff." },
      { q: "Bayesian linear regression with a Gaussian prior yields a posterior that is:", o: ["Gaussian", "uniform", "point mass", "mixture"], a: 0,
        e: "Conjugacy: Gaussian prior x Gaussian likelihood = Gaussian posterior." },
      { q: "MLE as orthogonal projection: the residual y - Xw is orthogonal to:", o: ["the column space of X", "y", "the null space of X", "w"], a: 0,
        e: "Normal equations say X^T (y - Xw) = 0, i.e. residual perpendicular to col(X)." }
    ] },
  { id: "Q5", title: "Quiz 5 practice: PCA + Gaussian Mixture Models", weight: 14, chapters: "MML Ch10-11",
    questions: [
      { q: "PCA directions are eigenvectors of:", o: ["the data covariance matrix", "the mean vector", "the identity", "the label matrix"], a: 0,
        e: "Principal components = eigenvectors of covariance, ordered by eigenvalue." },
      { q: "The variance captured by a PC equals:", o: ["its eigenvalue", "its eigenvector norm", "the mean", "1 always"], a: 0,
        e: "Projected variance onto unit eigenvector v is v^T S v = lambda." },
      { q: "PCA can be computed via which decomposition of the centred data matrix?", o: ["SVD", "Cholesky", "LU", "QR only"], a: 0,
        e: "SVD of centred X gives principal directions and singular values^2/(N-1) = variances." },
      { q: "In EM for GMM, the E-step computes:", o: ["responsibilities (posterior component probs)", "new means only", "the determinant", "hard labels only"], a: 0,
        e: "E-step: r_nk = posterior probability that component k generated x_n." },
      { q: "Each EM iteration guarantees the log-likelihood:", o: ["does not decrease", "always increases strictly", "decreases", "oscillates"], a: 0,
        e: "EM monotonically non-decreases the observed-data log-likelihood." },
      { q: "K-means is a limiting case of GMM EM when:", o: ["covariances -> 0 (hard assignments)", "means -> 0", "weights equal 0", "K=1"], a: 0,
        e: "As spherical covariance shrinks, responsibilities become hard assignments = k-means." }
    ] }
];

MLAI.assignments = [
  { id: "A1", title: "Assignment 1 practice: Week 1 computations", weight: 10,
    questions: [
      { q: "u=(1,2,2), v=(2,0,1). <u,v> =", o: ["4", "5", "6", "3"], a: 0, e: "1*2+2*0+2*1 = 4." },
      { q: "||u|| for u=(1,2,2) =", o: ["3", "5", "9", "sqrt5"], a: 0, e: "sqrt(1+4+4)=3." },
      { q: "det([[2,1],[1,2]]) =", o: ["3", "4", "5", "2"], a: 0, e: "2*2-1*1=3." },
      { q: "Rank of [[1,2],[2,4]] =", o: ["1", "2", "0", "3"], a: 0, e: "Second row = 2x first, so rank 1." }
    ] },
  { id: "A2", title: "Assignment 2 practice: Week 2 computations", weight: 10,
    questions: [
      { q: "grad f at x for f=x1^2+3 x2^2, x=(1,1) =", o: ["(2,6)", "(1,3)", "(2,3)", "(6,2)"], a: 0, e: "(2 x1, 6 x2) = (2,6)." },
      { q: "Eigenvalues of [[2,0],[0,5]] =", o: ["2 and 5", "0 and 7", "10 and 1", "2 and 2"], a: 0, e: "Diagonal entries." },
      { q: "For fair coin twice, P(exactly one head) =", o: ["0.5", "0.25", "0.75", "1"], a: 0, e: "HT or TH = 2/4." },
      { q: "Minimise f(x)=x^2-4x+5; x* =", o: ["2", "4", "5", "0"], a: 0, e: "f'=2x-4=0 -> x=2." }
    ] },
  { id: "A3", title: "Assignment 3 practice: Week 3 computations", weight: 10,
    questions: [
      { q: "Covariance eigenvalues 6 and 2; fraction variance of first PC =", o: ["0.75", "0.5", "0.6", "0.25"], a: 0, e: "6/(6+2)=0.75." },
      { q: "Two-component GMM equal weights, responsibilities for a point equidistant in likelihood =", o: ["0.5 each", "1 and 0", "0.25 each", "0"], a: 0, e: "Equal likelihood x equal weight -> 0.5." },
      { q: "SVM maximises:", o: ["the margin", "the training error", "the number of SVs", "the kernel"], a: 0, e: "Maximum-margin separating hyperplane." },
      { q: "OLS with X^T X singular requires:", o: ["regularisation or pseudoinverse", "more features", "dropping y", "nothing"], a: 0, e: "Singular normal matrix -> ridge/pinv." }
    ] }
];

/* Textbook manifest: official free copies downloaded locally where permitted;
   paywalled / gated texts are link-only (no redistribution). */
MLAI.textbooks = [
  { module: "MML", title: "Mathematics for Machine Learning", authors: "Deisenroth, Faisal, Ong",
    local: "../mml-book.pdf", free: true, url: "https://mml-book.github.io/", note: "Prescribed text; official free PDF (personal use)." },
  { module: "Foundations of DL / DGM", title: "Understanding Deep Learning", authors: "Simon J.D. Prince",
    local: "../textbooks/prince_UnderstandingDeepLearning.pdf", free: true, url: "https://udlbook.github.io/udlbook/", note: "Official free PDF (MIT Press open access)." },
  { module: "RL and Planning", title: "Reinforcement Learning: An Introduction (2nd)", authors: "Sutton & Barto",
    local: "../textbooks/sutton_barto_RL2020.pdf", free: true, url: "http://incompleteideas.net/book/the-book-2nd.html", note: "Official free PDF." },
  { module: "PMR / Adv PM", title: "Information Theory, Inference, and Learning Algorithms", authors: "David MacKay",
    local: "../textbooks/mackay_ITILA.pdf", free: true, url: "http://www.inference.org.uk/itila/", note: "Official free PDF." },
  { module: "PMR / Adv PM", title: "Bayesian Reasoning and Machine Learning", authors: "David Barber",
    local: null, free: true, url: "http://web4.cs.ucl.ac.uk/staff/d.barber/brml/", note: "Official free PDF at author site (download gated/unavailable here; link)." },
  { module: "Optimisation / MML Ch7", title: "Convex Optimization", authors: "Boyd & Vandenberghe",
    local: "../textbooks/boyd_convex_optimization.pdf", free: true, url: "https://stanford.edu/~boyd/cvxbook/", note: "Official free PDF at author site." },
  { module: "Applied ML / MML Ch9", title: "The Elements of Statistical Learning", authors: "Hastie, Tibshirani, Friedman",
    local: null, free: true, url: "https://hastie.su.domains/ElemStatLearn/", note: "Official free PDF (link)." },
  { module: "Applied ML / MML Ch9", title: "An Introduction to Statistical Learning", authors: "James, Witten, Hastie, Tibshirani",
    local: null, free: true, url: "https://www.statlearning.com/", note: "Official free PDF (link)." },
  { module: "Computer Vision", title: "Computer Vision: Algorithms and Applications (2nd)", authors: "Richard Szeliski",
    local: null, free: true, url: "https://szeliski.org/Book/", note: "Free after author download form (link; not bypassed)." },
  { module: "NLP", title: "Speech and Language Processing (3rd draft)", authors: "Jurafsky & Martin",
    local: null, free: true, url: "https://web.stanford.edu/~jurafsky/slp3/", note: "Free online (link)." },
  { module: "MML Ch2 supplement", title: "Linear Algebra Done Right (4th)", authors: "Sheldon Axler",
    local: null, free: true, url: "https://linear.axler.net/", note: "Open access (Springer); link." },
  { module: "MML Ch6 supplement", title: "Introduction to Probability", authors: "Blitzstein & Hwang",
    local: null, free: true, url: "https://probabilitybook.net/", note: "Free author PDF (link)." },
  { module: "Monte Carlo", title: "Monte Carlo theory, methods and examples", authors: "Art B. Owen",
    local: null, free: true, url: "https://statweb.stanford.edu/~owen/mc/", note: "Free online (link)." },
  { module: "PMR / Adv PM (reference)", title: "Probabilistic Graphical Models", authors: "Koller & Friedman",
    local: null, free: false, url: "https://mitpress.mit.edu/9780262013192/probabilistic-graphical-models/", note: "Paywalled; library/link only." },
  { module: "DL (reference)", title: "Deep Learning", authors: "Goodfellow, Bengio, Courville",
    local: null, free: true, url: "https://www.deeplearningbook.org/", note: "Free online HTML (link)." },
  { module: "AI and the Brain (reference)", title: "Theoretical Neuroscience", authors: "Dayan & Abbott",
    local: null, free: false, url: "https://mitpress.mit.edu/9780262041997/theoretical-neuroscience/", note: "Paywalled; library/link only." }
];

/* Two-year journey: 2027 coursework (120 cr) + 2028 research project (60 cr).
   Part-time split agreed with the coordinator; research dates are planning targets
   anchored to the framework's mid-November submission window. */
MLAI.journey = {
  hoursBudget: "60 cr ~ 600 notional hours ~ 15 h/week over 40 weeks",
  phases: [
    { id: "prestudy", label: "Pre-study", start: "2026-12-01", end: "2027-01-17",
      focus: "Work MML Ch2-12 with coding labs CA1-CA5 and the ML Foundations track before the block starts. Target: pass every MML lesson check." },
    { id: "mml", label: "MML block", start: "2027-01-18", end: "2027-02-05",
      focus: "Quiz-dominated (5 x 14%). Sit each practice quiz at full weight two days before the real one; protect the assignment deadlines." },
    { id: "pmr", label: "PMR block", start: "2027-02-22", end: "2027-03-05",
      focus: "Graphical models and inference. Finish the graph lesson and CT3/CT6; EL5 (HMMs) is the coding warm-up." },
    { id: "fodl", label: "Foundations of DL block", start: "2027-03-01", end: "2027-03-19",
      focus: "Overlaps PMR - plan evenings carefully. CT4/CT5 and ML4-ML5 (backprop) carry the theory." },
    { id: "electives1", label: "Elective blocks I", start: "2027-03-29", end: "2027-05-14",
      focus: "DGM, Brain, CV, MC, NLP run in short blocks. Use the elective planner below to lock your six; do the matching EL labs in advance." },
    { id: "electives2", label: "Elective blocks II", start: "2027-06-07", end: "2027-06-18",
      focus: "Advanced PM and RL. CT6/CT8 are the theory checks; EL3/EL4 the coding labs." },
    { id: "amls", label: "Applied ML at Scale block", start: "2027-07-19", end: "2027-08-13",
      focus: "A/B testing, ranking, recommenders. ML8 (anomaly detection + collaborative filtering) maps directly." },
    { id: "scoping", label: "Project scoping", start: "2027-08-16", end: "2028-02-10",
      focus: "Between blocks: identify supervisor and topic, read 10-15 anchor papers, sketch the research question. Use the worksheet below." },
    { id: "research", label: "Research project (60 cr)", start: "2028-02-11", end: "2028-11-17",
      focus: "Execute the milestone plan below. ~15 h/week: protect experiment blocks and a weekly writing block." },
    { id: "defence", label: "Submission and oral", start: "2028-11-18", end: "2028-12-15",
      focus: "Final revisions, submission, then prepare the conference-style oral presentation." }
  ],
  milestones: [
    { id: "M1", label: "Supervisor and topic confirmed", date: "2028-02-11", detail: "Agree scope, meeting cadence (fortnightly minimum) and expectations in writing." },
    { id: "M2", label: "Literature review complete", date: "2028-03-24", detail: "30-50 papers logged in the tracker; gap statement written; anchor papers identified." },
    { id: "M3", label: "Proposal submitted", date: "2028-04-28", detail: "Question, gap, method, evaluation protocol, timeline, risks. One page of contributions." },
    { id: "M4", label: "Ethics / data access cleared", date: "2028-05-12", detail: "Screen whether human data or licensed datasets need clearance; start early - it gates experiments." },
    { id: "M5", label: "Baselines reproduced, protocol frozen", date: "2028-06-23", detail: "Strong baselines running; metric, splits and seeds pre-declared and logged." },
    { id: "M6", label: "Main experiments and ablations done", date: "2028-08-25", detail: "Multiple seeds, variance reported, one-change-at-a-time ablations." },
    { id: "M7", label: "Analysis and results chapter draft", date: "2028-09-22", detail: "Figures finalised; claims matched to evidence; limitations written honestly." },
    { id: "M8", label: "Full draft to supervisor", date: "2028-10-20", detail: "Complete thesis draft, not fragments. Allow two revision rounds." },
    { id: "M9", label: "Final submission", date: "2028-11-17", detail: "Target the framework's 15-19 November window; format check a week early." },
    { id: "M10", label: "Oral presentation / defence", date: "2028-12-08", detail: "Conference-style talk: question, method, evidence, limitations. Rehearse twice." }
  ],
  thesis: [
    { id: "intro", name: "Introduction", guide: "Question, gap, contributions, roadmap. 3-4k words." },
    { id: "background", name: "Background and literature", guide: "Only what the method needs; position against the gap. 5-7k words." },
    { id: "method", name: "Method", guide: "Precise enough to reimplement: model, objective, training, complexity. 4-6k words." },
    { id: "experiments", name: "Experiments and results", guide: "Protocol, baselines, ablations, seeds, variance, figures. 5-7k words." },
    { id: "discussion", name: "Discussion and limitations", guide: "What the evidence supports, what it does not, threats to validity. 2-3k words." },
    { id: "conclusion", name: "Conclusion and future work", guide: "Contributions restated, concrete next steps. 1-2k words." }
  ]
};
