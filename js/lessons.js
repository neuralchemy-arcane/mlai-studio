/* Course lessons: authored lecture notes + immersive arena mapping + graded lesson quizzes.
   Original content written for deep fundamentals; not university material. */
window.MLAI = window.MLAI || {};
MLAI.lessons = [
  {
    id: "ch2", mod: "mml", week: "W1 Mon", title: "Linear Algebra: spaces, maps, rank", ch: "MML Ch2", arena: "transform",
    objectives: ["Read a matrix as a linear map, not a table of numbers", "Use rank, nullity and determinant to predict what a map does", "Compute bases, images and kernels"],
    terms: ["vector space", "linear map", "rank", "null space", "determinant", "basis"],
    notes: [
      { h: "The big idea", html: "A matrix is a <b>linear map</b>: it stretches, rotates, shears and collapses space while preserving addition and scaling. Every column is the image of a basis vector. Once you see columns as transformed basis arrows, matrix multiplication becomes composition of maps and the determinant becomes a volume scale factor." },
      { h: "Core structure", html: "For A: R^n -> R^m, the <b>image</b> (column space) has dimension rank(A); the <b>kernel</b> (null space) has dimension n - rank(A) (rank-nullity). A is invertible iff rank = n iff det != 0. Elementary row operations preserve the kernel and rank but not the image; they are how we compute both." },
      { h: "Determinant as volume", html: "det(A) is the signed factor by which A scales n-dimensional volume. |det| = 0 means the map collapses space into a lower dimension (rank deficiency). det(AB) = det(A)det(B); det(cA) = c^n det(A). The sign records orientation flip." },
      { h: "Worked example", html: "A = [[2,1],[1,2]]. Columns (2,1) and (1,2) are independent, rank 2, det = 3: the unit square becomes a parallelogram of area 3. Change the second column to (4,2) = 2x first: rank 1, det 0, the square collapses to a line. The Arena lets you drag entries and watch volume and rank collapse live." },
      { h: "Pitfalls", html: "Rank is not the number of nonzero entries. A matrix can be full of nonzero numbers yet rank 1. Orthogonality is a property of a chosen inner product, not of the array alone." }
    ],
    quiz: [
      { q: "A is 5x5 with rank 3. dim ker(A) =", o: ["2", "3", "5", "0"], a: 0, e: "rank-nullity: 5-3=2." },
      { q: "det(A)=0 implies:", o: ["A collapses dimension (not invertible)", "A is orthogonal", "A is symmetric", "rank = n"], a: 0, e: "Zero determinant = singular = rank deficient." },
      { q: "Columns of A are:", o: ["images of the domain basis vectors", "the kernel", "eigenvalues", "row sums"], a: 0, e: "A e_j = column j." },
      { q: "det(3A) for 2x2 A with det 2 =", o: ["18", "6", "9", "2"], a: 0, e: "3^2 * 2 = 18." }
    ]
  },
  {
    id: "ch3", mod: "mml", week: "W1 Mon", title: "Analytic Geometry: norms, angles, projections", ch: "MML Ch3", arena: "geometry",
    objectives: ["Use inner products to measure length, angle and orthogonality", "Project vectors and decompose into parallel + perpendicular parts", "Recognise norms and the metrics they induce"],
    terms: ["inner product", "norm", "orthogonality", "projection", "Cauchy-Schwarz"],
    notes: [
      { h: "The big idea", html: "Geometry enters ML through the <b>inner product</b>. It defines length (||x|| = sqrt<x,x>), angle (cos theta = <u,v>/(||u|| ||v||)) and orthogonality (<u,v>=0). Similarity, distance and projection all reduce to inner products, which is why kernels and embeddings work." },
      { h: "Projection", html: "The orthogonal projection of x onto a unit vector w is <x,w> w. The residual x - <x,w>w is perpendicular to w. This single operation underlies least squares, PCA and Gram-Schmidt: fit = projection onto a subspace, error = perpendicular remainder." },
      { h: "Norms and metrics", html: "L2 norm gives Euclidean distance; L1 gives Manhattan and promotes sparsity; L-infinity gives max deviation. Every norm induces a metric d(x,y)=||x-y||. Cauchy-Schwarz |<u,v>| <= ||u|| ||v|| bounds correlation and guarantees the angle is well defined." },
      { h: "Worked example", html: "u=(1,2,2), v=(2,0,1). <u,v>=4, ||u||=3, ||v||=sqrt5. cos theta = 4/(3 sqrt5) ~ 0.596. proj_v u = (4/5)(2,0,1) = (1.6,0,0.8); the residual u - proj is orthogonal to v (check dot = 0). The Arena shows the projection and the dashed perpendicular." },
      { h: "Pitfalls", html: "Cosine similarity ignores magnitude; two vectors can be perfectly aligned yet very different in scale. Orthogonal != independent in the probabilistic sense." }
    ],
    quiz: [
      { q: "proj of x onto unit w =", o: ["<x,w> w", "<x,w> x", "w/||x||", "x-w"], a: 0, e: "Coefficient is the inner product with the unit direction." },
      { q: "u perpendicular v means:", o: ["<u,v>=0", "||u||=||v||", "u=v", "u+v=0"], a: 0, e: "Definition of orthogonality." },
      { q: "||u+v||^2 for orthogonal u,v =", o: ["||u||^2+||v||^2", "||u||^2-||v||^2", "2||u||||v||", "0"], a: 0, e: "Pythagoras; cross term vanishes." },
      { q: "Cauchy-Schwarz bounds:", o: ["|<u,v>| <= ||u|| ||v||", "<u,v> >= ||u||+||v||", "||u+v|| >= ||u||+||v||", "det <= rank"], a: 0, e: "Standard inequality." }
    ]
  },
  {
    id: "ch4", mod: "mml", week: "W1 Wed", title: "Matrix Decompositions: eigen, SVD, Cholesky", ch: "MML Ch4", arena: "svd",
    objectives: ["Diagonalise symmetric maps and read eigenstructure", "Use SVD as the universal factorisation", "Know when Cholesky / LU / QR apply"],
    terms: ["eigenvalue", "eigenvector", "SVD", "Cholesky", "positive definite"],
    notes: [
      { h: "The big idea", html: "Decompositions reveal a map's <b>preferred directions</b>. Eigenvectors are directions that only stretch; eigenvalues are the stretch factors. SVD generalises this to any matrix: A = U S V^T rotates, scales along orthogonal axes, rotates again. The singular values are the semi-axes of the ellipsoid that A makes of the unit sphere." },
      { h: "Spectral theorem", html: "Real symmetric A = Q L Q^T with orthonormal Q. Positive definite means all eigenvalues > 0 (a bowl); semidefinite allows 0 (a trough). Covariance matrices are PSD, which is why PCA and Gaussian ellipsoids are eigen-decompositions of covariances." },
      { h: "SVD everywhere", html: "SVD exists for every matrix, gives rank (count nonzero singular values), the best low-rank approximation (truncate), the pseudoinverse, and PCA. sigma_i = sqrt(eigenvalues of A^T A). Condition number = sigma_max/sigma_min measures numerical sensitivity." },
      { h: "Worked example", html: "A symmetric 2x2 [[a,b],[b,c]] sends the unit circle to an ellipse whose axes are the eigenvectors and whose semi-axis lengths are sqrt(eigenvalues). The Arena draws exactly this: slide b and watch the ellipse tilt and the eigenvalues split." },
      { h: "Pitfalls", html: "Non-symmetric matrices may lack a real eigenbasis; use SVD instead. Eigenvalues of A are not singular values unless A is PSD." }
    ],
    quiz: [
      { q: "Singular values of A are sqrt of eigenvalues of:", o: ["A^T A", "A", "A+A^T", "A^{-1}"], a: 0, e: "Definition via A^T A (or A A^T)." },
      { q: "Symmetric positive definite => ", o: ["all eigenvalues > 0", "all eigenvalues = 1", "det = 0", "rank 0"], a: 0, e: "PD means strictly positive spectrum." },
      { q: "Best rank-k approximation in Frobenius norm comes from:", o: ["truncated SVD", "LU", "Cholesky", "rounding entries"], a: 0, e: "Eckart-Young theorem." },
      { q: "Cholesky A=LL^T requires:", o: ["symmetric positive definite", "any matrix", "orthogonal", "singular"], a: 0, e: "SPD precondition." }
    ]
  },
  {
    id: "ch5", mod: "mml", week: "W1 Wed", title: "Vector Calculus: gradients, Jacobians, Hessians", ch: "MML Ch5", arena: "gradient",
    objectives: ["Differentiate scalar/vector fields and compose via chain rule", "Read gradient as steepest ascent and Hessian as curvature", "Linearise with Taylor and tangent planes"],
    terms: ["gradient", "Jacobian", "Hessian", "chain rule", "Taylor"],
    notes: [
      { h: "The big idea", html: "Calculus tells ML how to <b>improve</b>. The gradient points uphill fastest; its negative is the descent direction used by every optimiser. The Jacobian is the local linear map of a vector function; the Hessian is the local curvature of a scalar function. Backpropagation is just the chain rule applied to a composition graph." },
      { h: "Derivatives as maps", html: "For f: R^n->R, grad f is a vector; for f: R^n->R^m, J is m x n with J_ij = df_i/dx_j. Chain rule: J(f∘g) = J(f) J(g). For f = x^T A x with symmetric A, grad = 2Ax; Hessian = 2A." },
      { h: "Curvature and optimality", html: "At a stationary point, Hessian PD => local min, ND => local max, indefinite => saddle. Second-order Taylor f(x+d) ~ f + grad.d + ½ d^T H d is the local quadratic model that Newton's method minimises." },
      { h: "Worked example", html: "f(x,y)=0.4(x²+y²)+0.3 sin2x cos2y. grad = (0.8x+0.6 cos2x cos2y, 0.8y-0.6 sin2x sin2y). At (1,1) the Arena draws the gradient arrow and the tangent plane; move the probe and watch the arrow shrink near the minimum where grad -> 0." },
      { h: "Pitfalls", html: "Gradient magnitude is scale-dependent; a small gradient does not guarantee proximity to a minimum in ill-conditioned problems. Mixed partials commute only under continuity (Clairaut)." }
    ],
    quiz: [
      { q: "grad of x^T A x (A sym) =", o: ["2Ax", "Ax", "x^T A", "2x"], a: 0, e: "(A+A^T)x = 2Ax." },
      { q: "Jacobian of f:R^n->R^m shape:", o: ["m x n", "n x m", "n x n", "m x m"], a: 0, e: "outputs x inputs." },
      { q: "Hessian PD at stationary point =>", o: ["local minimum", "local maximum", "saddle", "global max"], a: 0, e: "Second-order sufficient condition." },
      { q: "Backprop is an application of:", o: ["chain rule", "Cramer's rule", "Bayes rule", "product rule only"], a: 0, e: "Composition of Jacobians." }
    ]
  },
  {
    id: "ch6", mod: "mml", week: "W2 Mon", title: "Probability: distributions, Bayes, Gaussians", ch: "MML Ch6", arena: "gaussian",
    objectives: ["Manipulate joint/marginal/conditional distributions", "Apply Bayes and the product/sum rules", "Use Gaussian closure properties"],
    terms: ["random variable", "marginal", "conditional", "Bayes", "covariance"],
    notes: [
      { h: "The big idea", html: "Probability is the calculus of <b>uncertainty</b>. A model is a joint distribution; learning is conditioning on data; prediction is marginalising over what you don't observe. The sum rule (marginalise) and product rule (condition) are the two moves everything else is built from." },
      { h: "Bayes", html: "P(theta|D) = P(D|theta)P(theta)/P(D). Prior x likelihood -> posterior; the evidence P(D) normalises and enables model comparison. Independence removes covariance; uncorrelated Gaussians are independent (special to Gaussians)." },
      { h: "Gaussian closure", html: "Gaussians are closed under marginalisation, conditioning and affine maps. A joint Gaussian's conditionals are Gaussian with mean shifted by the correlation and variance shrunk by (1-rho²). This is why Gaussian processes, Kalman filters and Bayesian regression are tractable." },
      { h: "Worked example", html: "Bivariate normal with rho=0.6: the bell tilts along the diagonal; conditioning on y moves the x-mean by rho (sx/sy)(y-my) and shrinks x-variance by (1-0.36). The Arena tilts the surface as you slide rho and shows the covariance readout." },
      { h: "Pitfalls", html: "Correlation != causation and != independence in general. A zero covariance only implies independence for jointly Gaussian variables." }
    ],
    quiz: [
      { q: "P(A|B)P(B) =", o: ["P(A cap B)", "P(A cup B)", "P(A)+P(B)", "P(A)/P(B)"], a: 0, e: "Product rule." },
      { q: "Marginal of a joint Gaussian is:", o: ["Gaussian", "uniform", "mixture", "undefined"], a: 0, e: "Closure under marginalisation." },
      { q: "Independent X,Y => Var(X+Y) =", o: ["VarX+VarY", "VarX-VarY", "VarX VarY", "0"], a: 0, e: "Covariance term vanishes." },
      { q: "Bayes updates:", o: ["prior -> posterior via likelihood", "posterior -> prior", "mean -> mode only", "variance -> 0"], a: 0, e: "Definition." }
    ]
  },
  {
    id: "ch7", mod: "mml", week: "W2 Mon", title: "Continuous Optimisation: descent, convexity, constraints", ch: "MML Ch7", arena: "optim",
    objectives: ["Run and tune gradient descent; recognise divergence", "Use convexity to guarantee global optima", "Handle constraints with Lagrange/KKT"],
    terms: ["convex", "learning rate", "momentum", "Lagrangian", "KKT"],
    notes: [
      { h: "The big idea", html: "Training = minimising a loss. <b>Convexity</b> is the property that makes this reliable: any local min is global and the tangent under-estimates the function. Non-convex losses (deep nets) still work because descent finds good basins, but guarantees disappear." },
      { h: "Descent dynamics", html: "x <- x - lr * grad. Too small lr = slow; too large = oscillation or divergence, especially along stiff curvature directions. Momentum averages gradients to damp oscillation; preconditioning (Adam, Newton) rescales by curvature. For L-smooth convex f, lr=1/L gives O(1/k); strong convexity gives linear convergence." },
      { h: "Constraints", html: "Lagrangian L = f + sum lambda g. At an optimum with active constraints, grad f is a combination of constraint gradients (KKT stationarity), plus feasibility and complementary slackness. This is the bridge to SVMs (margin constraints) and regularisation." },
      { h: "Worked example", html: "Bowl f=½(x²+3y²): the y direction is 3x stiffer. With lr near 2/3 the y iterate oscillates; the Arena shows the zig-zag trail. Add momentum and the trail straightens. Switch to the double-well to see a non-convex landscape with two basins." },
      { h: "Pitfalls", html: "A decreasing loss does not prove convexity. Learning-rate tuning is problem-dependent; there is no universal safe lr." }
    ],
    quiz: [
      { q: "Convex differentiable f satisfies:", o: ["f(y) >= f(x)+grad f(x).(y-x)", "f(y) <= tangent", "Hessian ND", "grad=0 everywhere"], a: 0, e: "First-order convexity." },
      { q: "Too-large learning rate causes:", o: ["oscillation/divergence", "faster guaranteed convergence", "convexity", "zero gradient"], a: 0, e: "Overshoot along stiff directions." },
      { q: "Momentum helps by:", o: ["averaging gradients to damp oscillation", "increasing lr", "removing constraints", "making f convex"], a: 0, e: "Velocity smoothing." },
      { q: "KKT stationarity says grad f =", o: ["combination of constraint gradients", "0 always", "the loss", "the Hessian"], a: 0, e: "grad f + sum lambda grad g = 0." }
    ]
  },
  {
    id: "ch8", mod: "mml", week: "W2 Wed", title: "When Models Meet Data: MLE, MAP, bias-variance", ch: "MML Ch8", arena: "regression",
    objectives: ["Turn data into parameter estimates via MLE/MAP", "Diagnose over/underfitting with bias-variance", "Choose models with validation, not training loss"],
    terms: ["likelihood", "MLE", "MAP", "bias-variance", "regularisation"],
    notes: [
      { h: "The big idea", html: "A model plus data gives an <b>objective</b>. MLE picks parameters maximising P(data|theta); MAP maximises the posterior, i.e. MLE plus a prior penalty. Least squares is MLE under Gaussian noise; ridge is MAP under a Gaussian prior. The choice of loss is a choice of noise model." },
      { h: "Bias-variance", html: "Expected error = bias² + variance + noise. Simple models: high bias, low variance (underfit). Complex models: low bias, high variance (overfit). Regularisation and more data trade variance for a little bias. Validation error, not training error, selects complexity." },
      { h: "Evidence and Occam", html: "Marginal likelihood P(D|model) averages over parameters and automatically penalises unnecessary flexibility (Bayesian Occam). Cross-validation approximates the same idea frequentist-style." },
      { h: "Worked example", html: "Fit a plane to noisy 3D points. With noise high and ridge=0 the plane wobbles (variance); raise ridge and it stabilises toward a smoother fit (bias up, variance down). The Arena's noise and lambda sliders make the tradeoff visible; RSS alone keeps falling as you overfit." },
      { h: "Pitfalls", html: "Training loss always improves with complexity; it cannot detect overfitting. MLE can overfit with few samples; MAP/regularisation is the remedy." }
    ],
    quiz: [
      { q: "MLE maximises:", o: ["P(data|theta)", "P(theta|data)", "the prior", "model size"], a: 0, e: "Likelihood." },
      { q: "Ridge = MAP with:", o: ["Gaussian prior", "uniform prior", "no prior", "Laplace prior"], a: 0, e: "L2 penalty = Gaussian prior; L1 = Laplace." },
      { q: "Overfitting shows as:", o: ["low train error, high validation error", "high train error", "low variance", "zero bias"], a: 0, e: "Variance dominates." },
      { q: "Select complexity using:", o: ["validation error", "training error", "number of parameters only", "RSS on train"], a: 0, e: "Generalisation estimate." }
    ]
  },
  {
    id: "ch9", mod: "mml", week: "W2 Wed", title: "Linear Regression: normal equations, geometry, ridge", ch: "MML Ch9", arena: "regression",
    objectives: ["Derive and solve the normal equations", "Read least squares as orthogonal projection", "Stabilise with ridge / pseudoinverse"],
    terms: ["normal equations", "projection", "residual", "ridge", "pseudoinverse"],
    notes: [
      { h: "The big idea", html: "Least squares finds the point in the column space of X closest to y. The residual is <b>orthogonal</b> to that space: X^T(y - Xw)=0, giving the normal equations (X^T X)w = X^T y. Regression is geometry, not algebra memorisation." },
      { h: "Solving and stability", html: "w = (X^T X)^{-1} X^T y when invertible. If X^T X is singular (collinear features), use the pseudoinverse or ridge: (X^T X + lambda I)^{-1} X^T y, which is always invertible for lambda>0 and shrinks weights. Prefer QR/SVD over explicitly inverting." },
      { h: "Bayesian view", html: "With Gaussian prior and likelihood the posterior over w is Gaussian; its mean equals the ridge solution and its covariance quantifies uncertainty. Predictions integrate over w, giving predictive variance that grows away from data." },
      { h: "Worked example", html: "y = 1 + 1.5 x1 - 0.8 x2 + noise. The Arena fits the plane and draws residual segments perpendicular to it; increase lambda and watch weights shrink toward 0 and RSS rise slightly while stability improves." },
      { h: "Pitfalls", html: "Correlated features make X^T X ill-conditioned; small data changes swing weights. Ridge fixes conditioning but introduces bias; report both." }
    ],
    quiz: [
      { q: "Normal equations:", o: ["(X^T X)w = X^T y", "Xw=y always", "(X X^T)w=y", "w=Xy"], a: 0, e: "Stationarity of squared loss." },
      { q: "Residual y-Xw is orthogonal to:", o: ["col(X)", "y", "ker(X)", "w"], a: 0, e: "X^T residual = 0." },
      { q: "Ridge adds:", o: ["lambda I to X^T X", "lambda to y", "rows to X", "nothing"], a: 0, e: "(X^T X+lambda I)." },
      { q: "Singular X^T X => use:", o: ["pseudoinverse or ridge", "more features", "drop y", "ignore"], a: 0, e: "Regularise / pinv." }
    ]
  },
  {
    id: "ch10", mod: "mml", week: "W3 Mon", title: "PCA: variance, eigenfaces, projection", ch: "MML Ch10", arena: "pca",
    objectives: ["Derive PCA as max-variance / min-reconstruction", "Compute components via covariance eigen or SVD", "Choose dimensionality by explained variance"],
    terms: ["covariance", "principal component", "explained variance", "projection", "SVD"],
    notes: [
      { h: "The big idea", html: "PCA finds orthogonal directions of <b>maximum variance</b>, equivalently minimum reconstruction error. Centre the data, form the covariance S, and take its eigenvectors ordered by eigenvalue. Projecting onto the top-k keeps the most information in k dimensions." },
      { h: "Two derivations, one answer", html: "Maximise w^T S w subject to ||w||=1 gives the top eigenvector (Lagrange). Minimising sum of squared reconstruction errors over orthonormal bases gives the same eigenvectors. SVD of the centred data X = U S V^T yields components V and variances S²/(N-1)." },
      { h: "How many components", html: "Explained variance ratio = lambda_i / sum lambda. Keep enough to reach a target (e.g. 95%) or use the elbow / parallel analysis. PCA is unsupervised: it ignores labels, so max variance is not always max discriminability (LDA differs)." },
      { h: "Worked example", html: "A correlated 3D cloud lies near a line. The Arena shows PC1 along the line (large eigenvalue), PC2/PC3 small. Project to top-2 and the cloud flattens with little loss; the readout reports retained variance. Rotate the cloud mentally: PCA rotates with it." },
      { h: "Pitfalls", html: "PCA is scale-sensitive: standardise features first or large-unit features dominate. Components are orthogonal, not necessarily interpretable." }
    ],
    quiz: [
      { q: "PCA directions are eigenvectors of:", o: ["covariance", "mean", "identity", "labels"], a: 0, e: "Max variance of centred data." },
      { q: "Variance captured by a PC =", o: ["its eigenvalue", "its norm", "1", "the mean"], a: 0, e: "w^T S w = lambda." },
      { q: "PCA via decomposition of centred X:", o: ["SVD", "Cholesky", "LU", "QR only"], a: 0, e: "SVD gives components." },
      { q: "Before PCA on mixed-unit features:", o: ["standardise", "sort rows", "drop labels", "square them"], a: 0, e: "Scale sensitivity." }
    ]
  },
  {
    id: "ch11", mod: "mml", week: "W3 Mon", title: "GMM and EM: soft clusters, likelihood ascent", ch: "MML Ch11", arena: "gmm",
    objectives: ["Write the mixture likelihood and responsibilities", "Run E and M steps and know why likelihood rises", "Connect GMM to k-means and model selection"],
    terms: ["mixture", "responsibility", "E-step", "M-step", "EM"],
    notes: [
      { h: "The big idea", html: "A GMM says each point came from one of K Gaussians, but we don't know which. <b>EM</b> alternates: guess the assignment probabilities (E), then re-fit each Gaussian weighted by those probabilities (M). Each round provably does not decrease the observed-data log-likelihood." },
      { h: "The two steps", html: "E: r_nk = pi_k N(x_n|mu_k,S_k) / sum_j pi_j N(x_n|mu_j,S_j). M: N_k = sum r_nk; mu_k = sum r_nk x_n / N_k; S_k = weighted covariance; pi_k = N_k/N. Responsibilities are soft labels; this is why GMM gives elliptical, overlapping clusters unlike k-means spheres." },
      { h: "Why it climbs", html: "EM maximises a lower bound (ELBO) on the log-likelihood that touches it at the current parameters. Raising the bound raises the likelihood. It converges to a local optimum; initialise with k-means and use multiple restarts / BIC to choose K." },
      { h: "Worked example", html: "Two blobs. Start with overlapping guesses; press EM step in the Arena: ellipsoids snap onto the blobs, responsibilities sharpen, log-likelihood climbs and plateaus. Run 10 steps to see convergence. K-means is the limit of spherical covariances -> 0 (hard assignments)." },
      { h: "Pitfalls", html: "Likelihood can diverge if a component collapses onto one point (singular covariance); regularise covariances. EM is slow near optima; monitor the likelihood gap." }
    ],
    quiz: [
      { q: "E-step computes:", o: ["responsibilities", "new means only", "determinants", "hard labels only"], a: 0, e: "Posterior component probabilities." },
      { q: "Each EM iteration:", o: ["non-decreases log-likelihood", "always strictly increases", "decreases", "oscillates"], a: 0, e: "Monotone bound ascent." },
      { q: "M-step updates means as:", o: ["responsibility-weighted averages", "unweighted mean", "median", "mode"], a: 0, e: "Weighted by r_nk." },
      { q: "K-means is GMM limit when:", o: ["spherical covariances -> 0", "weights -> 0", "K=1", "means -> 0"], a: 0, e: "Hard assignments." }
    ]
  },
  {
    id: "ch12", mod: "mml", week: "W3 Wed", title: "SVM: margins, support vectors, kernels", ch: "MML Ch12", arena: "svm",
    objectives: ["Formulate max-margin classification", "Identify support vectors and the dual", "Use kernels for nonlinear boundaries"],
    terms: ["margin", "support vector", "hinge loss", "dual", "kernel"],
    notes: [
      { h: "The big idea", html: "An SVM chooses the separating hyperplane with the <b>largest margin</b>, not just any separator. Only the closest points (support vectors) matter; moving other points changes nothing. This sparsity is what makes SVMs robust and kernelisable." },
      { h: "Primal and dual", html: "Primal: min ½||w||² s.t. y_i(w.x_i+b) >= 1. Margin = 2/||w||, so minimising ||w|| maximises margin. The dual depends only on inner products x_i.x_j, so replacing them with a kernel k(x_i,x_j) yields nonlinear boundaries without leaving the convex problem. Soft margin adds hinge loss for overlap." },
      { h: "Geometry", html: "The decision boundary is w.x+b=0; the margin slab is |w.x+b|=1. Support vectors sit exactly on the slab edges. The Arena shows the slab and highlights the nearest points; widening class separation widens the margin." },
      { h: "Worked example", html: "Two 3D blobs separated along x. The max-margin plane sits midway; the slab thickness equals twice the distance to the nearest point. Slide separation and watch margin grow; the readout reports it. Add an outlier and soft-margin hinge would trade a small violation for a wider margin." },
      { h: "Pitfalls", html: "SVMs are not probabilistic by default; scores are distances, not probabilities (Platt scaling needed). Kernel choice and C matter more than solver details." }
    ],
    quiz: [
      { q: "SVM maximises:", o: ["the margin", "training error", "number of SVs", "kernel width"], a: 0, e: "Max-margin principle." },
      { q: "Margin equals:", o: ["2/||w||", "||w||", "1/||w||²", "||w||²"], a: 0, e: "Slab half-width 1/||w||." },
      { q: "Support vectors are:", o: ["points on the margin boundary", "all points", "the mean", "outliers only"], a: 0, e: "Active constraints." },
      { q: "Kernels work because the dual uses:", o: ["inner products", "determinants", "eigenvalues", "ranks"], a: 0, e: "Kernel trick replaces x_i.x_j." }
    ]
  },
  {
    id: "nn", mod: "fodl", week: "Core Mar", title: "Neural Networks: composition, backprop, activations", ch: "Foundations of DL", arena: "neural",
    objectives: ["See a network as a composition of affine maps + nonlinearities", "Understand backprop as reverse-mode chain rule", "Know why depth and nonlinearity matter"],
    terms: ["layer", "activation", "backprop", "universal approximation", "gradient flow"],
    notes: [
      { h: "The big idea", html: "A network is a <b>composition</b>: affine map, nonlinearity, affine map, nonlinearity. Without the nonlinearity the whole stack collapses to one affine map. Depth buys expressive efficiency: some functions need exponentially many units shallow but few deep." },
      { h: "Backprop", html: "Loss is a scalar at the end of a graph. Reverse-mode differentiation walks the graph backwards, multiplying local Jacobians, reusing intermediates. Cost is one backward pass ~ one forward pass, regardless of parameter count. That is why billion-parameter models train." },
      { h: "Activations and flow", html: "ReLU passes positive gradient unchanged (no saturation) but dies at negative inputs; tanh saturates at extremes causing vanishing gradients. Residual connections and normalisation keep gradient flow healthy in deep stacks." },
      { h: "Worked example", html: "The Arena shows a 3-4-4-2 net with pulses propagating; toggle relu/tanh and watch outputs change. Inputs are sinusoids so you can see the net transform them layer by layer; the readout shows the final output vector." },
      { h: "Pitfalls", html: "More depth is not automatically better; optimisation and regularisation decide. Vanishing/exploding gradients are a flow problem, not a capacity problem." }
    ],
    quiz: [
      { q: "Without nonlinearities a deep net equals:", o: ["one affine map", "a kernel", "a decision tree", "nothing"], a: 0, e: "Composition of affine is affine." },
      { q: "Backprop is:", o: ["reverse-mode chain rule", "forward differences", "grid search", "EM"], a: 0, e: "Reverse accumulation of Jacobians." },
      { q: "ReLU avoids:", o: ["positive-side saturation", "all gradients", "depth", "parameters"], a: 0, e: "Linear for x>0." },
      { q: "Residual connections help:", o: ["gradient flow", "data loading", "label noise", "batch size"], a: 0, e: "Identity path preserves gradient." }
    ]
  },
  {
    id: "cnn", mod: "cv", week: "Elective Apr", title: "Convolution: locality, weight sharing, feature maps", ch: "Computer Vision", arena: "cnn",
    objectives: ["Read convolution as a sliding local dot product", "Explain weight sharing and equivariance", "Build intuition for stacks of feature maps"],
    terms: ["kernel", "feature map", "stride", "padding", "equivariance"],
    notes: [
      { h: "The big idea", html: "Convolution applies the <b>same small kernel everywhere</b>. This encodes two priors: locality (nearby pixels interact) and translation equivariance (a pattern detected anywhere uses the same weights). It slashes parameters versus dense layers and matches image structure." },
      { h: "Mechanics", html: "Output[i,j] = sum over kernel of input[i+a,j+b]*k[a,b]. Stride skips positions; padding controls border size; multiple kernels give multiple feature maps (channels). Stacking layers grows receptive field: deeper units see larger regions." },
      { h: "Why it works", html: "Early layers learn edges/textures; deeper layers compose them into parts and objects. Pooling/striding builds invariance; the hierarchy mirrors the visual system. The Arena slides a vertical-edge kernel over a sinusoidal image and builds the output map one dot product at a time." },
      { h: "Worked example", html: "Kernel [[1,0,-1],[1,0,-1],[1,0,-1]] is a vertical-edge detector: strong positive where intensity rises left-to-right, negative where it falls. Step the kernel in the Arena and watch the output tile colour by sign and magnitude." },
      { h: "Pitfalls", html: "Convolution is equivariant, not invariant; pooling/stride provide invariance. Border effects depend on padding; choose deliberately." }
    ],
    quiz: [
      { q: "Convolution shares weights to encode:", o: ["translation equivariance + locality", "global context", "label smoothing", "depth"], a: 0, e: "Same kernel everywhere." },
      { q: "Output[i,j] is:", o: ["local dot product of kernel and input patch", "global mean", "max over image", "a random projection"], a: 0, e: "Sliding dot product." },
      { q: "Stacking conv layers grows:", o: ["receptive field", "kernel size", "stride", "padding"], a: 0, e: "Deeper units see more." },
      { q: "Multiple kernels produce:", o: ["multiple feature maps/channels", "one scalar", "labels", "gradients"], a: 0, e: "Each kernel = a channel." }
    ]
  },
  {
    id: "emb", mod: "nlp", week: "Elective May", title: "Embeddings: meaning as geometry", ch: "NLP", arena: "embeddings",
    objectives: ["Represent words/tokens as vectors", "Use cosine similarity and vector arithmetic", "Understand distributional semantics"],
    terms: ["embedding", "cosine similarity", "distributional hypothesis", "analogy", "context"],
    notes: [
      { h: "The big idea", html: "The distributional hypothesis: words with similar contexts have similar meanings. Embeddings turn that into <b>geometry</b>: similar words sit close, and relations become directions (king - man + woman ~ queen). Attention and transformers operate on these vectors." },
      { h: "Similarity", html: "Cosine similarity = <a,b>/(||a|| ||b||) measures direction, ignoring magnitude; Euclidean distance measures both. Analogies work because training objectives (skip-gram, GloVe, transformer MLM) align relational directions across pairs." },
      { h: "From static to contextual", html: "Static embeddings give one vector per word; contextual models (transformers) give a vector per token-in-context, resolving polysemy. The Arena shows a static space with the analogy arrow landing near queen; real systems refine this with context." },
      { h: "Worked example", html: "king-man+woman yields a vector whose nearest neighbour is queen (cos ~ high). paris-france+germany ~ berlin. The Arena draws the analogy arrow and reports the cosine to queen, making 'meaning as direction' tangible." },
      { h: "Pitfalls", html: "Embeddings inherit corpus bias; geometry is not truth. Cosine ignores magnitude which sometimes carries frequency information." }
    ],
    quiz: [
      { q: "Distributional hypothesis:", o: ["similar context => similar meaning", "longer words mean more", "frequency = meaning", "syntax = semantics"], a: 0, e: "Foundation of embeddings." },
      { q: "Cosine similarity measures:", o: ["direction alignment", "magnitude", "length", "frequency"], a: 0, e: "Normalised inner product." },
      { q: "king-man+woman ~", o: ["queen", "paris", "dog", "france"], a: 0, e: "Relational direction." },
      { q: "Contextual embeddings resolve:", o: ["polysemy", "spelling", "tokenisation", "padding"], a: 0, e: "Sense depends on context." }
    ]
  },
  {
    id: "mc", mod: "mc", week: "Elective Apr", title: "Monte Carlo: estimation by sampling", ch: "Monte Carlo Methods", arena: "montecarlo",
    objectives: ["Estimate integrals/expectations by random sampling", "Know the 1/sqrt(N) error law", "Recognise importance sampling and MCMC purpose"],
    terms: ["expectation", "estimator", "variance", "importance sampling", "MCMC"],
    notes: [
      { h: "The big idea", html: "When integrals are intractable, <b>sample</b>. E[f(X)] ~ (1/N) sum f(x_i). The estimate is unbiased and its error shrinks as 1/sqrt(N) regardless of dimension - the reason Monte Carlo beats quadrature in high dimensions." },
      { h: "Variance reduction", html: "Importance sampling draws from a proposal q and weights by p/q, concentrating samples where the integrand matters. Antithetic and control variates also cut variance. MCMC (Metropolis-Hastings, Gibbs) constructs a chain whose stationary distribution is the target when direct sampling is impossible." },
      { h: "Diagnostics", html: "Effective sample size, autocorrelation and burn-in matter for MCMC; naive sample count overstates information. The Arena estimates pi by hitting an inscribed sphere: watch the error fall ~1/sqrt(N) as you add samples." },
      { h: "Worked example", html: "pi = 6 * (fraction of uniform cube points inside unit sphere). With N=300 the estimate is rough; add thousands and it tightens. The readout shows N, estimate and absolute error so you can feel the convergence rate." },
      { h: "Pitfalls", html: "More samples reduce variance, not bias (a wrong proposal stays wrong). MCMC convergence is asymptotic; diagnose, don't assume." }
    ],
    quiz: [
      { q: "MC error scales as:", o: ["1/sqrt(N)", "1/N", "1/N²", "log N"], a: 0, e: "CLT rate, dimension-free." },
      { q: "Importance sampling weights by:", o: ["p/q", "q/p", "p*q", "1/p"], a: 0, e: "Target over proposal." },
      { q: "MCMC is used when:", o: ["direct sampling is intractable", "integrals are 1D", "variance is zero", "N is small"], a: 0, e: "Chain targets the distribution." },
      { q: "MC estimator of E[f] is:", o: ["sample mean of f", "sample max", "median", "mode"], a: 0, e: "Unbiased average." }
    ]
  },
  {
    id: "rl", mod: "rl", week: "Elective Jun", title: "Reinforcement Learning: MDPs, value, policy", ch: "RL and Planning", arena: "rl",
    objectives: ["Formulate sequential decisions as an MDP", "Compute values by Bellman backup / value iteration", "Distinguish value-based and policy-based learning"],
    terms: ["MDP", "reward", "value", "Bellman", "policy", "exploration"],
    notes: [
      { h: "The big idea", html: "RL is optimisation over <b>sequences</b>: an agent acts, receives reward, and seeks a policy maximising expected discounted return. The MDP (states, actions, transition, reward, gamma) makes the problem Markov: the future depends only on the present state." },
      { h: "Bellman and value iteration", html: "V(s) = max_a [ R(s,a) + gamma sum P(s'|s,a) V(s') ]. Value iteration applies this backup repeatedly; value propagates backwards from reward. The Arena runs backups on a gridworld: watch value flood from the goal and the greedy agent then walk the gradient of value." },
      { h: "Learning vs planning", html: "With a model you plan (value iteration / policy iteration). Without one you learn: Q-learning / SARSA (value-based) or policy gradients / actor-critic (policy-based). Exploration (epsilon-greedy, optimism) is essential; greedy-only gets stuck." },
      { h: "Worked example", html: "7x7 grid, goal at far corner, small step cost. Run value iteration x10: tiles rise into a ramp toward the goal; greedy rollout follows it. Lower gamma and the ramp flattens (myopic); raise it and value spreads further." },
      { h: "Pitfalls", html: "Discount gamma changes the objective, not just speed. Function approximation + off-policy + bootstrapping (the deadly triad) can diverge; use target networks / replay carefully." }
    ],
    quiz: [
      { q: "Bellman optimality: V(s) =", o: ["max_a [R + gamma E V(s')]", "mean reward", "min state", "R only"], a: 0, e: "Backup equation." },
      { q: "Value iteration propagates value:", o: ["backwards from reward", "forwards from start", "randomly", "not at all"], a: 0, e: "Backups spread reward." },
      { q: "Q-learning is:", o: ["value-based, model-free", "policy-based with model", "supervised", "unsupervised clustering"], a: 0, e: "Learns action values." },
      { q: "Exploration is needed because:", o: ["greedy-only can miss better actions", "rewards are zero", "states are infinite", "gamma=1"], a: 0, e: "Avoid local optimality." }
    ]
  },
  {
    id: "dgm", mod: "dgm", week: "Elective Mar", title: "Deep Generative Models: latent variables, VAE, GAN", ch: "Deep Generative Models", arena: "gmm",
    objectives: ["Model data via latent variables", "Understand the VAE ELBO and reparameterisation", "Contrast GAN adversarial training"],
    terms: ["latent variable", "ELBO", "reparameterisation", "GAN", "decoder"],
    notes: [
      { h: "The big idea", html: "Generative models explain data as a <b>latent code</b> passed through a decoder. A GMM is the shallow case (latent = component id); VAEs and GANs make the decoder a deep net, capturing rich structure like images." },
      { h: "VAE", html: "Maximise the ELBO = E_q[log p(x|z)] - KL(q(z|x) || p(z)). The reconstruction term fits data; the KL regularises the approximate posterior toward the prior. Reparameterisation (z = mu + sigma*eps) makes the sampling step differentiable so gradients flow." },
      { h: "GAN", html: "A generator and discriminator play a minimax game: generator tries to fool, discriminator to detect. At equilibrium the generator matches the data distribution. No explicit likelihood; training is unstable (mode collapse) but samples are sharp." },
      { h: "Worked example", html: "The GMM Arena is the latent-variable idea in miniature: responsibilities are the posterior over the latent component, and EM is coordinate ascent on the same ELBO that VAEs optimise with gradient steps. Run EM and watch the bound climb." },
      { h: "Pitfalls", html: "ELBO is a lower bound: a high ELBO does not guarantee good samples. Posterior collapse (KL->0) makes the VAE ignore z; anneal or weaken the decoder." }
    ],
    quiz: [
      { q: "VAE maximises:", o: ["the ELBO", "the KL only", "GAN loss", "accuracy"], a: 0, e: "Evidence lower bound." },
      { q: "Reparameterisation enables:", o: ["gradients through sampling", "faster data load", "hard labels", "pooling"], a: 0, e: "z=mu+sigma*eps." },
      { q: "GAN training is:", o: ["a minimax game", "MLE", "EM", "least squares"], a: 0, e: "Generator vs discriminator." },
      { q: "In GMM the latent variable is:", o: ["component identity", "the mean", "the pixel", "the label y"], a: 0, e: "Which component generated x." }
    ]
  }
];
