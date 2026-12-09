/* Master's-level class tests: original rigorous items with worked explanations.
   Eight tests across the programme's theory spine. Pass 60%, mastery 80%.
   Answer positions are varied; explanations derive the result, not just state it. */
window.MLAI = window.MLAI || {};
MLAI.classTests = [
  {
    id: "CT1", mod: "mml", title: "Advanced Linear Algebra and Matrix Calculus",
    notes: [
      { h: "Study notes", html: "At master's level you must move fluently between the four views of a matrix (map, factorisation, quadratic form, block object). Key facts: null(A^T A) = null(A), so rank(A^T A) = rank(A); the Rayleigh quotient x^T A x / x^T x of a symmetric matrix ranges exactly over [lambda_min, lambda_max]; the spectral norm ||A||_2 = sigma_max(A) bounds eigenvalue perturbations (Weyl: |lambda_i(A+E) - lambda_i(A)| <= ||E||_2 for symmetric A, E)." },
      { h: "Matrix calculus and blocks", html: "Memorise the differentials, not just the results: d tr(X^T A X) = tr((dX)^T (A + A^T) X), hence the gradient is (A + A^T) X. For a block matrix M = [[A, B],[B^T, C]] with A positive definite, the Schur complement S = C - B^T A^{-1} B decides definiteness: M > 0 iff S > 0. This single identity underlies Gaussian conditioning, the Woodbury formula and convex quadratic constraints." }
    ],
    questions: [
      { q: "A is m x n with rank r. What is rank(A^T A)?", o: ["min(m, n)", "r", "n - r", "r^2"], a: 1,
        e: "null(A^T A) = null(A): if A^T A x = 0 then x^T A^T A x = ||Ax||^2 = 0 so Ax = 0; the converse is immediate. Equal null spaces in R^n give equal rank r." },
      { q: "For symmetric A, lambda_max(A) equals:", o: ["the spectral norm ||A||_2", "max over unit x of x^T A x", "trace(A) / n", "max absolute row sum"], a: 1,
        e: "Rayleigh-Ritz: the quotient x^T A x over ||x||=1 attains its maximum at the top eigenvector. The spectral norm is max |lambda_i|, which differs when the most negative eigenvalue dominates." },
      { q: "The gradient of f(X) = tr(X^T A X) with respect to X is:", o: ["2 A X always", "(A + A^T) X", "A X A^T", "X^T (A + A^T)"], a: 1,
        e: "df = tr((dX)^T A X) + tr(X^T A dX) = tr((dX)^T (A + A^T) X). Only when A is symmetric does this simplify to 2AX; the general answer keeps both terms." },
      { q: "A and B are positive semidefinite. Which is guaranteed PSD?", o: ["A B", "A - B", "A + B", "A^{-1} B"], a: 2,
        e: "x^T (A+B) x = x^T A x + x^T B x >= 0. Products of PSD matrices need not be symmetric (AB != BA in general), differences can be indefinite, and A may be singular." },
      { q: "M = [[A, B],[B^T, C]] with A positive definite. M is positive definite iff:", o: ["C is positive definite", "C - B^T A^{-1} B is positive definite", "B = 0", "det(A) det(C) > 0"], a: 1,
        e: "Block elimination (Schur complement): congruence by [[I, 0],[-B^T A^{-1}, I]] diagonalises M into diag(A, C - B^T A^{-1} B). Congruence preserves definiteness, and A > 0 already." },
      { q: "Symmetric A is perturbed by symmetric E. Weyl's inequality bounds |lambda_i(A+E) - lambda_i(A)| by:", o: ["||E||_F", "||E||_2 (largest singular value)", "n ||E||_max", "trace(E)"], a: 1,
        e: "Weyl: each ordered eigenvalue moves by at most the spectral norm of the perturbation. Frobenius is larger and valid but not the tight standard statement; the sharp bound is ||E||_2." },
      { q: "A has singular values 5, 3, 1. The Frobenius error of the best rank-1 approximation is:", o: ["4", "sqrt(10)", "3", "sqrt(26)"], a: 1,
        e: "Eckart-Young: truncate the SVD. Error^2 = sum of dropped squared singular values = 3^2 + 1^2 = 10, so error = sqrt(10). (Spectral-norm error would be 3.)" }
    ]
  },
  {
    id: "CT2", mod: "mml", title: "Convex Optimisation, Duality and KKT",
    notes: [
      { h: "Study notes", html: "The Lagrangian L(x, lambda) = f(x) + sum lambda_i g_i(x) (lambda >= 0 for inequalities) turns constraints into prices. The dual function theta(lambda) = inf_x L is a pointwise infimum of affine functions of lambda, hence <b>concave even when the primal is not convex</b>, and theta(lambda) <= p* always (weak duality). Strong duality (zero gap) holds for convex problems under Slater's condition: a strictly feasible point exists." },
      { h: "Rates and non-smoothness", html: "For L-smooth convex f, gradient descent with step 1/L gives f(x_k) - f* <= L ||x_0 - x*||^2 / (2k): sublinear O(1/k). Add mu-strong convexity and the rate becomes linear: ||x_k - x*||^2 <= (1 - mu/L)^k ||x_0 - x*||^2. The condition number kappa = L/mu controls everything. For non-smooth f (L1, hinge), replace gradients by subgradients; Fermat's rule is 0 in the subdifferential, and at x_i = 0 the subdifferential of |x_i| is the whole interval [-1, 1] - the source of sparsity." }
    ],
    questions: [
      { q: "The Lagrange dual function theta(lambda) = inf_x L(x, lambda) is always:", o: ["convex", "concave", "linear", "non-convex if the primal is"], a: 1,
        e: "For fixed x, L is affine in lambda; a pointwise infimum of affine functions is concave. This holds regardless of the primal's convexity - the dual problem is always a convex maximisation." },
      { q: "Weak duality states (d* = dual optimum, p* = primal optimum):", o: ["d* >= p*", "d* = p* always", "d* <= p*", "d* <= 0"], a: 2,
        e: "For any feasible x and lambda >= 0: theta(lambda) <= L(x, lambda) <= f(x). Taking inf over x and sup over lambda gives d* <= p*. The gap p* - d* >= 0 is the duality gap." },
      { q: "For a convex problem, strong duality is guaranteed by:", o: ["compactness of the domain", "Slater's condition (strict feasibility)", "differentiability of f", "uniqueness of the minimiser"], a: 1,
        e: "Slater: if some point satisfies all inequalities strictly (and equalities), the gap is zero and the dual optimum is attained. Differentiability and uniqueness are neither necessary nor sufficient." },
      { q: "Under Slater, the KKT conditions for a convex problem are:", o: ["necessary only", "sufficient only", "necessary and sufficient", "neither"], a: 2,
        e: "Zero duality gap makes stationarity + primal/dual feasibility + complementary slackness characterise optimality exactly: any KKT point is primal-dual optimal, and every optimum satisfies KKT." },
      { q: "Complementary slackness lambda_i g_i(x*) = 0 implies:", o: ["every constraint is active", "inactive constraints have zero multiplier", "all multipliers are zero", "g_i(x*) = 0 for all i"], a: 1,
        e: "If g_i(x*) < 0 (slack), then lambda_i must be 0: you only pay for binding constraints. Active constraints may carry positive price; this is the economic reading of KKT." },
      { q: "GD with step 1/L on L-smooth convex f satisfies f(x_k) - f* <= :", o: ["L ||x_0 - x*||^2 / (2k)", "(1 - mu/L)^k", "L / k^2", "||grad f(x_0)|| / k"], a: 0,
        e: "Standard descent-lemma telescoping gives O(1/k) with constant L||x_0-x*||^2/2. Linear rates need strong convexity; O(1/k^2) needs acceleration (Nesterov)." },
      { q: "The minimum-norm solution of min ||x||^2 subject to Ax = b (A full row rank) is:", o: ["A^{-1} b", "A^T (A A^T)^{-1} b", "(A^T A)^{-1} A^T b", "b / ||A||"], a: 1,
        e: "KKT: 2x + A^T nu = 0 so x = -A^T nu/2 lies in row(A); imposing Ax = b gives x* = A^T (A A^T)^{-1} b. (A^T A)^{-1} fails: A is wide, A^T A singular." }
    ]
  },
  {
    id: "CT3", mod: "pmr", title: "Probability, Statistics and Information",
    notes: [
      { h: "Study notes", html: "Exponential families p(x|eta) = h(x) exp(eta . T(x) - A(eta)) unify Gaussian, Bernoulli, Poisson, Dirichlet. The log-partition A generates moments: grad A = E[T], Hessian A = Cov(T). Conjugate priors keep the posterior in the same family; for a Gaussian mean with known variance, precisions add: tau_post = tau_prior + n / sigma^2. Fisher information I(theta) = E[(d/dtheta log p)^2] lower-bounds unbiased estimator variance (Cramer-Rao: Var >= 1/I)." },
      { h: "Concentration and information", html: "Hoeffding: for iid X_i in [0,1], P(|mean - E| >= t) <= 2 exp(-2 n t^2) - dimension-free, distribution-free, the workhorse of learning-theory bounds. KL(p||q) = E_p[log(p/q)] >= 0 (Gibbs), zero iff p = q; cross-entropy decomposes H(p,q) = H(p) + KL(p||q), which is why minimising cross-entropy is maximum likelihood. Jensen's inequality (phi convex: phi(E X) <= E phi(X)) drives both the EM lower bound and the non-negativity of KL." }
    ],
    questions: [
      { q: "In an exponential family, the gradient of the log-partition A(eta) equals:", o: ["the mode of T(x)", "E[T(x)]", "Var(T(x))", "log h(x)"], a: 1,
        e: "Differentiate the normalisation identity integral h exp(eta.T - A) = 1: grad A = E[T]. The Hessian gives Cov(T) - cumulants generate moments, the family's key computational gift." },
      { q: "Gaussian likelihood (known sigma^2), Gaussian prior on the mean. The posterior precision is:", o: ["prior precision + n / sigma^2", "prior precision * n", "n / sigma^2 only", "sigma^2 / n"], a: 0,
        e: "Conjugate update: tau_post = tau_0 + n/sigma^2 and mu_post = (tau_0 mu_0 + (n/sigma^2) xbar) / tau_post. Data and prior contribute additively in precision (inverse variance), not variance." },
      { q: "Cramer-Rao says any unbiased estimator of theta has variance at least:", o: ["I(theta)", "1 / I(theta)", "n I(theta)", "1 / n^2"], a: 1,
        e: "Var(theta_hat) >= 1 / I(theta) with I the Fisher information. MLEs attain this asymptotically (asymptotic efficiency), which is the frequentist justification for maximum likelihood." },
      { q: "Hoeffding's inequality for iid X_i in [0,1] bounds P(|Xbar - E X| >= t) by:", o: ["2 exp(-2 n t^2)", "exp(-n t)", "1 / (n t^2)", "2 exp(-n^2 t)"], a: 0,
        e: "Bounded differences give sub-Gaussian tails with variance proxy 1/4: P <= 2 exp(-2nt^2). Chebyshev's 1/(nt^2) is weaker (polynomial); Hoeffding needs no variance assumption." },
      { q: "Cross-entropy H(p, q) decomposes as:", o: ["H(p) - KL(p||q)", "H(q) + KL(q||p)", "H(p) + KL(p||q)", "KL(p||q) - H(p)"], a: 2,
        e: "H(p,q) = -E_p log q = -E_p log p + E_p log(p/q) = H(p) + KL(p||q). Since H(p) is fixed by the data, minimising cross-entropy over q is exactly minimising KL - i.e. MLE." },
      { q: "In the collider X -> Y <- Z (X, Z independent parents):", o: ["X and Z are dependent given Y", "X and Z are independent given Y", "X and Z are marginally dependent", "Y is independent of X"], a: 0,
        e: "d-separation: a collider blocks the path marginally (X indep Z) but conditioning on Y (or its descendants) opens it - explaining away. Chains and forks behave oppositely: conditioning blocks them." },
      { q: "Jensen's inequality for convex phi gives:", o: ["phi(E X) >= E phi(X)", "phi(E X) <= E phi(X)", "E phi(X) = phi(E X)", "phi(E X) <= phi(X) pointwise"], a: 1,
        e: "Convex functions lie below their chords: phi(E X) <= E phi(X). With phi = -log (convex) this yields the EM evidence lower bound; with phi = x^2 it gives E[X^2] >= (E X)^2." }
    ]
  },
  {
    id: "CT4", mod: "fodl", title: "Statistical Learning Theory",
    notes: [
      { h: "Study notes", html: "Expected squared prediction error decomposes as bias^2 + variance + irreducible noise. Complexity trades the first two: richer classes approximate the target better (bias down) but fluctuate more across samples (variance up). Uniform-convergence bounds scale with capacity measures (VC dimension d+1 for affine classifiers in R^d; Rademacher complexity for data-dependent bounds). Regularisation is Bayesian MAP: L2 <=> Gaussian prior, L1 <=> Laplace prior." },
      { h: "Estimation and selection", html: "The Gaussian MLE variance sigma_hat^2 = (1/n) sum (x_i - xbar)^2 is biased: E = (n-1)/n sigma^2; dividing by n-1 corrects it. Model selection: AIC = 2k - 2 log Lhat targets prediction (efficient), BIC = k log n - 2 log Lhat targets the true model (consistent) and penalises complexity more once n > 7. Validation discipline: the test set is touched once; selecting on it leaks information and biases the estimate optimistically. Modern interpolation regimes (double descent) show the classical U-curve is not universal." }
    ],
    questions: [
      { q: "In the bias-variance decomposition of expected squared error, increasing model complexity typically:", o: ["increases bias, decreases variance", "decreases bias, increases variance", "decreases both", "increases both"], a: 1,
        e: "Richer hypothesis classes approximate the target better (bias^2 down) but fit sampling noise more (variance up); the irreducible noise term is untouched. The sum is U-shaped classically." },
      { q: "The MLE of Gaussian variance (dividing by n) has expectation:", o: ["sigma^2", "(n-1)/n * sigma^2", "n/(n-1) * sigma^2", "sigma^2 / n"], a: 1,
        e: "Estimating the mean consumes one degree of freedom: E[(1/n) sum (x_i - xbar)^2] = (n-1)/n sigma^2. The unbiased estimator divides by n-1; the bias vanishes as n grows." },
      { q: "The VC dimension of affine classifiers in R^d is:", o: ["d", "d + 1", "2^d", "infinite"], a: 1,
        e: "d+1 points in general position can be shattered (the bias adds one degree of freedom); d+2 points cannot (Radon's theorem). Sample-complexity bounds scale like (d+1)/epsilon^2 up to logs." },
      { q: "L1-regularised regression is MAP estimation under which prior?", o: ["Gaussian", "Laplace (double exponential)", "uniform", "Cauchy"], a: 1,
        e: "-log of a Laplace density is |w|/b + const, giving the L1 penalty; Gaussian gives L2. The Laplace cusp at zero is why L1 produces exact sparsity while L2 only shrinks." },
      { q: "Compared with AIC, BIC:", o: ["penalises complexity less for large n", "penalises complexity more for n >= 8", "is identical", "uses validation error"], a: 1,
        e: "AIC penalty 2k; BIC penalty k log n. log n > 2 once n > e^2 ~ 7.4, so BIC prefers smaller models for any realistic dataset and is consistent for model identification." },
      { q: "Selecting hyperparameters on the test set causes:", o: ["higher variance only", "an optimistically biased generalisation estimate", "no effect if n is large", "underfitting"], a: 1,
        e: "Every look at the test set leaks information into the choice; the reported error is then a training-style minimum over choices, not an unbiased estimate. Use train/validation/test or nested CV." },
      { q: "5-fold cross-validation on 100 samples trains each fold on:", o: ["20 samples", "80 samples", "100 samples", "50 samples"], a: 1,
        e: "Each fold validates on 100/5 = 20 and trains on the remaining 80. Five fits, each scored on its held-out fifth; average the five errors." }
    ]
  }
  ,
  {
    id: "CT5", mod: "fodl", title: "Deep Learning Theory: initialisation, gradients, landscapes",
    notes: [
      { h: "Study notes", html: "Signal propagation dictates initialisation. For a linear-ish layer with n_in inputs and weights of variance v, activation variance scales by n_in * v; Xavier sets v = 1/n_in (or 2/(n_in+n_out)) to preserve it. ReLU zeroes half the mass, so He initialisation doubles the variance: v = 2/n_in. Through depth L, sigmoid derivatives (max 1/4) multiply: gradients can shrink like (1/4)^L - the vanishing-gradient problem; ReLU and residual paths are the structural fixes." },
      { h: "Capacity and optimisation", html: "Universal approximation: one hidden layer with a non-polynomial activation approximates any continuous function on a compact set arbitrarily well - width suffices in principle, depth buys efficiency. BatchNorm normalises per mini-batch (running statistics at test time) with learned gamma, beta restoring capacity; it smooths the loss landscape rather than merely fixing 'covariate shift'. In high dimensions saddle points vastly outnumber local minima, and SGD noise helps escape them. On separable data with logistic loss, gradient descent's direction converges to the max-margin (hard SVM) solution - implicit regularisation." }
    ],
    questions: [
      { q: "He initialisation (Var w = 2/n_in) rather than Xavier is correct for ReLU because:", o: ["ReLU doubles the variance", "ReLU zeroes roughly half the activations, halving variance", "n_in is larger", "ReLU is smooth"], a: 1,
        e: "E[ReLU(z)^2] = E[z^2]/2 for symmetric z: half the mass is killed. To keep activation variance constant across layers the weight variance must double: 2/n_in." },
      { q: "With sigmoid activations (max derivative 1/4), a depth-L chain can shrink gradients like:", o: ["L/4", "(1/4)^L", "4^L", "1/sqrt(L)"], a: 1,
        e: "Backprop multiplies per-layer derivatives; each factor <= 1/4 (attained only at 0, and weights add more shrinkage), giving exponential decay in depth. This is why deep sigmoid nets train poorly." },
      { q: "The universal approximation theorem says a feedforward net with one hidden layer can approximate any continuous function on a compact set:", o: ["only if depth grows", "arbitrarily well given enough width (non-polynomial activation)", "only for linear functions", "with zero error using finitely many units"], a: 1,
        e: "Cybenko/Hornik: width suffices for density in C(K); the activation must be non-polynomial. The theorem is existential - it says nothing about the width required or trainability, which is where depth helps." },
      { q: "At test time BatchNorm uses:", o: ["the current batch statistics", "running (population) statistics accumulated in training", "zero mean, unit variance always", "the validation batch"], a: 1,
        e: "Training normalises per mini-batch; inference uses exponential moving averages of mean/variance so predictions do not depend on batch composition. Learned gamma, beta undo the normalisation if useful." },
      { q: "A 'dead ReLU' neuron:", o: ["outputs zero for all inputs and receives zero gradient", "explodes", "oscillates", "has derivative 1 everywhere"], a: 0,
        e: "If its pre-activation is negative for every training input, ReLU outputs 0 with gradient 0, so weights never update again. Leaky ReLU / careful init / lower learning rates mitigate it." },
      { q: "In high-dimensional non-convex loss landscapes, critical points are typically:", o: ["mostly local minima", "mostly saddles", "all global minima", "non-existent"], a: 1,
        e: "Random-matrix intuition: at a critical point the Hessian eigenvalues must all share a sign for a minimum - exponentially unlikely in high dimension. Saddles dominate; SGD's noise helps escape them." },
      { q: "Gradient descent on separable data with logistic loss drives the weight direction toward:", o: ["the minimum-norm interpolator of labels", "the max-margin separator", "zero", "the mean of the data"], a: 1,
        e: "Soudry et al.: weights diverge in norm but their direction converges to the hard-margin SVM solution - implicit regularisation by the optimisation algorithm, no explicit penalty needed." }
    ]
  },
  {
    id: "CT6", mod: "apm", title: "Graphical Models and Approximate Inference",
    notes: [
      { h: "Study notes", html: "On trees, sum-product (belief propagation) is exact and costs O(|E| K^2) versus K^N brute force - the exponential win is factorisation plus reuse of messages. On loopy graphs BP is heuristic: fixed points correspond to stationary points of the Bethe free energy, not necessarily the true marginals. EM decomposes the evidence: log p(x) = ELBO(q) + KL(q || p(z|x)); the E-step tightens the bound (q = posterior), the M-step raises it, so likelihood never decreases." },
      { h: "Variational and sampling inference", html: "Variational inference maximises the ELBO over a tractable family, equivalently minimising KL(q||p) - reverse KL is mode-seeking and underestimates support. Mean-field assumes q factorises. MCMC instead targets stationarity via detailed balance pi(x) T(x->x') = pi(x') T(x'->x); Metropolis-Hastings accepts with min(1, [pi(x') q(x|x')] / [pi(x) q(x'|x)]). Gibbs sampling proposes from exact conditionals, so its acceptance probability is 1." }
    ],
    questions: [
      { q: "Sum-product on a tree with N nodes and K states costs:", o: ["O(K^N)", "O(N K^2)", "O(N^2 K)", "O(K N^2)"], a: 1,
        e: "Each edge passes a K-vector computed from K x K factor tables: O(|E| K^2) = O(N K^2) on a tree. Brute-force marginalisation is K^N; reuse of messages is the whole point." },
      { q: "Loopy belief propagation fixed points are:", o: ["exact marginals", "stationary points of the Bethe free energy", "always divergent", "MAP assignments"], a: 1,
        e: "Yedidia et al.: BP fixed points extremise the Bethe approximation. They can be accurate in practice but carry no exactness or convergence guarantee on graphs with cycles." },
      { q: "The identity behind EM's monotonicity is:", o: ["log p(x) = ELBO(q) + KL(q || p(z|x))", "log p(x) = ELBO(q) - KL(q || p(z|x))", "log p(x) = KL(q||p) only", "ELBO = log p(x) always"], a: 0,
        e: "Since KL >= 0, ELBO lower-bounds the evidence. E-step sets q = posterior (KL = 0, bound tight); M-step maximises the bound over parameters; hence each iteration cannot decrease log p(x)." },
      { q: "Variational inference minimising KL(q||p) tends to:", o: ["cover all modes of p", "seek one mode and underestimate variance", "match moments exactly", "equal reverse KL"], a: 1,
        e: "Reverse KL penalises q placing mass where p is small, so q concentrates on a single mode (mode-seeking) and is overconfident. Forward KL(p||q) is mass-covering - the opposite failure." },
      { q: "Detailed balance pi(x) T(x->x') = pi(x') T(x'->x) guarantees:", o: ["fast mixing", "pi is a stationary distribution of the chain", "ergodicity", "zero variance estimates"], a: 1,
        e: "Summing detailed balance over x gives pi T = pi: stationarity. It says nothing about mixing speed or ergodicity - those need separate arguments (irreducibility, aperiodicity)." },
      { q: "Gibbs sampling accepts proposed moves with probability:", o: ["min(1, ratio)", "always 1", "1/2", "the conditional probability"], a: 1,
        e: "The proposal is the exact conditional p(x_i | x_-i); substituting into the MH ratio cancels everything to 1. Gibbs is MH with a perfectly matched proposal - no rejections, but slow mixing under strong correlation." },
      { q: "For an HMM, the forward algorithm and Viterbi differ as:", o: ["sum-product vs max-product", "both compute the MAP path", "max-product vs sum-product", "they are identical"], a: 0,
        e: "Forward sums over paths (marginal likelihood, O(TK^2)); Viterbi maximises (single best path). Posterior decoding (argmax per-time marginals) can differ from the Viterbi path - they answer different questions." }
    ]
  },
  {
    id: "CT7", mod: "dgm", title: "Deep Generative Models: VAEs, GANs, diffusion, flows",
    notes: [
      { h: "Study notes", html: "VAEs maximise the ELBO = E_q[log p(x|z)] - KL(q(z|x) || p(z)), a lower bound on log p(x). The reparameterisation z = mu + sigma * eps (eps ~ N(0,I)) moves sampling out of the gradient path so mu, sigma receive gradients. GANs play minimax: the optimal discriminator is D*(x) = p_data/(p_data + p_g); substituting it turns the generator objective into 2 JS(p_data || p_g) - log 4, minimised exactly when p_g = p_data." },
      { h: "Diffusion, flows, autoregression", html: "Diffusion forward marginals are closed-form: q(x_t | x_0) = N(sqrt(alpha_bar_t) x_0, (1 - alpha_bar_t) I); training regresses the added noise. Normalising flows use the change-of-variables formula log p(x) = log p(z) + log |det dz/dx| with invertible, tractable-Jacobian maps - exact likelihood. Autoregressive models factorise p(x) = prod p(x_i | x_<i): exact likelihood, sequential sampling. Watch for posterior collapse: if the KL term vanishes the decoder ignores z; KL annealing / free bits / weaker decoders counter it." }
    ],
    questions: [
      { q: "The VAE training objective is:", o: ["E_q[log p(x|z)] + KL(q||p(z))", "E_q[log p(x|z)] - KL(q(z|x)||p(z))", "-KL(q||p(z)) only", "the GAN minimax value"], a: 1,
        e: "ELBO = reconstruction - KL regulariser. Maximising it raises a lower bound on log p(x); the KL pulls the approximate posterior toward the prior, enabling prior sampling at generation time." },
      { q: "Reparameterisation writes z = mu + sigma * eps because:", o: ["it is faster", "it makes the sampling node deterministic in the parameters, so gradients flow to mu and sigma", "it removes the KL term", "eps is learned"], a: 1,
        e: "With eps ~ N(0,I) external, z is a differentiable function of (mu, sigma): pathwise gradients replace high-variance score-function estimators. This is what makes VAEs trainable by backprop." },
      { q: "The optimal GAN discriminator at fixed generator is D*(x) =", o: ["p_g(x) / p_data(x)", "p_data(x) / (p_data(x) + p_g(x))", "1/2 everywhere", "p_data(x) p_g(x)"], a: 1,
        e: "Pointwise maximisation of p_data log D + p_g log(1-D) gives D* = p_data/(p_data+p_g). At p_g = p_data, D* = 1/2 and the minimax value is -log 4." },
      { q: "With the optimal discriminator, the generator minimises:", o: ["KL(p_data||p_g)", "2 JS(p_data||p_g) - log 4", "reverse KL", "the reconstruction error"], a: 1,
        e: "Substituting D* yields the Jensen-Shannon divergence (up to constants), zero iff the distributions match. JS's vanishing gradients on disjoint supports motivate Wasserstein/least-squares variants." },
      { q: "The diffusion forward marginal q(x_t | x_0) is:", o: ["N(x_0, t I)", "N(sqrt(alpha_bar_t) x_0, (1 - alpha_bar_t) I)", "uniform", "a mixture"], a: 1,
        e: "Composing Gaussian noising steps telescopes: x_t = sqrt(alpha_bar_t) x_0 + sqrt(1 - alpha_bar_t) eps. This closed form lets training jump to any t and regress eps." },
      { q: "Normalising flows compute exact likelihood via:", o: ["the ELBO", "log p(x) = log p(z) + log |det dz/dx|", "a discriminator", "ancestral sampling"], a: 1,
        e: "Change of variables under an invertible map; architectures (coupling layers, autoregressive flows) make the Jacobian determinant tractable (triangular => product of diagonal)." },
      { q: "Posterior collapse in a VAE means:", o: ["the encoder diverges", "KL(q||p(z)) ~ 0 and the decoder ignores z", "the prior collapses", "reconstruction is perfect"], a: 1,
        e: "A powerful decoder can model p(x) alone, so the optimiser pays no KL cost and uses no latent information. Fixes: KL annealing, free bits, weakening the decoder - restore pressure to use z." }
    ]
  },
  {
    id: "CT8", mod: "rl", title: "Reinforcement Learning and Monte Carlo Theory",
    notes: [
      { h: "Study notes", html: "The Bellman optimality operator (T Q)(s,a) = sum p(s',r|s,a)[r + gamma max_a' Q(s',a')] is a gamma-contraction in sup norm, so it has a unique fixed point Q* and value iteration converges geometrically. Q-learning is off-policy (its target uses max regardless of behaviour); SARSA is on-policy. The policy gradient theorem gives grad J = E[grad log pi(a|s) Q^pi(s,a)]; any state-dependent baseline reduces variance without introducing bias because E[grad log pi b(s)] = 0." },
      { h: "Sampling theory", html: "Metropolis-Hastings with a symmetric proposal accepts with min(1, pi(x')/pi(x)) - only density ratios are needed, normalisation cancels. Importance sampling estimates E_p[f] = E_q[f p/q]; it fails (infinite variance) when q has lighter tails than p. Monte Carlo error decays as O(1/sqrt(N)) regardless of dimension - the reason sampling beats quadrature in high dimensions; CLT intervals are estimate +/- 1.96 s/sqrt(N). GLIE exploration (epsilon_t -> 0 but sum epsilon_t = infinity) guarantees convergence to optimal while exploring forever." }
    ],
    questions: [
      { q: "Value iteration converges because the Bellman optimality operator is:", o: ["linear", "a gamma-contraction in sup norm", "non-expansive only", "stochastic"], a: 1,
        e: "||T Q1 - T Q2||_inf <= gamma ||Q1 - Q2||_inf. Banach's fixed-point theorem gives a unique Q* and geometric convergence at rate gamma - the max makes it non-linear but still contracting." },
      { q: "Q-learning differs from SARSA in that its update target:", o: ["uses the action actually taken next", "uses max over next actions regardless of the behaviour policy", "has no bootstrap", "uses eligibility traces"], a: 1,
        e: "Q-learning: r + gamma max_a' Q(s',a') (off-policy, learns Q* even while exploring). SARSA: r + gamma Q(s',a') with a' from the behaviour policy (on-policy, learns the policy's own values - safer near cliffs)." },
      { q: "A state-dependent baseline b(s) in REINFORCE:", o: ["biases the gradient", "reduces variance without bias", "increases variance", "changes the optimal policy"], a: 1,
        e: "E_a[grad log pi(a|s) b(s)] = b(s) grad sum_a pi = 0, so subtracting b(s) leaves the expectation unchanged while shrinking estimator variance - the core idea behind advantage actors." },
      { q: "MH with a symmetric proposal accepts a move with probability:", o: ["pi(x')/pi(x)", "min(1, pi(x')/pi(x))", "always", "min(1, q ratio)"], a: 1,
        e: "The general MH ratio [pi(x') q(x|x')] / [pi(x) q(x'|x)] collapses to the density ratio when q is symmetric; cap at 1. Normalising constants cancel - only unnormalised densities are needed." },
      { q: "Importance sampling E_p[f] = E_q[f p/q] can have infinite variance when:", o: ["q has heavier tails than p", "q has lighter tails than p where f p is large", "f is bounded", "N is large"], a: 1,
        e: "The weight p/q explodes in regions q rarely visits; if q's tails decay faster than p's, second moments of the weighted estimator diverge. Heavy-tailed proposals (or defensive mixtures) protect against this." },
      { q: "Monte Carlo integration error scales as:", o: ["O(1/N)", "O(1/sqrt(N)) independent of dimension", "O(N^{-1/d})", "O(log N / N)"], a: 1,
        e: "CLT: standard error = sigma/sqrt(N) with no dimension in the rate - unlike grid quadrature whose cost explodes as N^{-1/d}. This dimension-free rate is MC's decisive advantage." },
      { q: "GLIE exploration requires:", o: ["epsilon constant", "epsilon_t -> 0 and sum_t epsilon_t = infinity", "epsilon_t -> 1", "no exploration after convergence"], a: 1,
        e: "Every state-action must be tried infinitely often (sum diverges) yet exploration must vanish (epsilon -> 0) so the policy settles on greedy-optimal. epsilon_t = 1/t satisfies both." }
    ]
  }
];