/* Coding assignments with full automarking. Original exercises written for this course;
   the ML Foundations track follows the classic public MOOC topic progression
   (regression -> logistic -> neural nets -> backprop -> bias/variance -> clustering ->
   anomaly detection / recommenders -> RL) with original briefs, data and tests.
   Test protocol: each assignment's `tests` Python defines TESTS = [(name, points, fn), ...].
   The grader worker executes student code, then the tests, in one namespace and reports
   per-test pass/fail. Helper `approx(a, b, tol)` is injected by the worker. */
window.MLAI = window.MLAI || {};

MLAI.codingTracks = [
  { id: "mml", name: "MML core computations", blurb: "Code the mathematics of the five quiz areas: linear algebra, decompositions, probability/optimisation, regression, PCA/EM/SVM." },
  { id: "mlf", name: "ML Foundations (Coursera-style progression)", blurb: "The classic applied-ML sequence, rebuilt as original graded coding labs: supervised learning, neural networks, diagnostics, unsupervised learning, recommenders." },
  { id: "elective", name: "Elective coding labs", blurb: "Hands-on preparation for the electives: convolution, embeddings, Monte Carlo, Q-learning, HMMs." }
];

MLAI.coding = [
  /* ================= MML track ================= */
  {
    id: "CA1", track: "mml", lesson: "ch2", title: "Linear algebra toolkit",
    skills: ["inner products", "norms", "projections", "rank-nullity"],
    brief: [
      { h: "Why", html: "Every MML quiz starts here. The inner product measures alignment, the norm measures length, and the projection splits a vector into a component along another vector plus a perpendicular remainder. Rank-nullity predicts what a linear map collapses." },
      { h: "Task", html: "Implement the five functions below with NumPy. <b>proj(u, v)</b> projects u onto v: (u&middot;v / v&middot;v) v. Guard against projecting onto the zero vector by raising <b>ValueError</b>. <b>rank_nullity(A)</b> returns the tuple (rank, n - rank) where n is the number of columns." }
    ],
    specs: [
      { sig: "dot(u, v)", desc: "Inner product of two 1-D arrays; return a float." },
      { sig: "norm(u)", desc: "Euclidean (L2) norm; return a float." },
      { sig: "proj(u, v)", desc: "Orthogonal projection of u onto v as a 1-D array; ValueError if v is zero." },
      { sig: "matvec(A, x)", desc: "Matrix-vector product A @ x as a 1-D array." },
      { sig: "rank_nullity(A)", desc: "Tuple (rank, nullity) using np.linalg.matrix_rank; nullity = ncols - rank." }
    ],
    starter: `import numpy as np

def dot(u, v):
    """Inner product of u and v (float)."""
    raise NotImplementedError

def norm(u):
    """Euclidean norm of u (float)."""
    raise NotImplementedError

def proj(u, v):
    """Projection of u onto v. Raise ValueError if v is the zero vector."""
    raise NotImplementedError

def matvec(A, x):
    """Matrix-vector product."""
    raise NotImplementedError

def rank_nullity(A):
    """Return (rank, nullity) of A."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_dot():
    assert approx(dot([1,2,2],[2,0,1]), 4.0), "1*2+2*0+2*1 = 4"
def t_norm():
    assert approx(norm([1,2,2]), 3.0), "sqrt(1+4+4)=3"
def t_proj_axis():
    assert approx(proj([3,4],[1,0]), [3,0]), "projection onto x-axis keeps x, kills y"
def t_proj_parallel_perp():
    assert approx(proj([2,2],[1,1]), [2,2]), "parallel vector projects to itself"
    assert approx(proj([1,-1],[1,1]), [0,0], tol=1e-9), "perpendicular vector projects to zero"
def t_matvec():
    assert approx(matvec([[2,1],[1,2]],[1,1]), [3,3])
def t_rank_deficient():
    r = rank_nullity([[1,2],[2,4]])
    assert tuple(int(x) for x in r) == (1,1), "row2 = 2*row1 -> rank 1, nullity 1"
def t_rank_full():
    r = rank_nullity(np.eye(3))
    assert tuple(int(x) for x in r) == (3,0)
def t_proj_zero_guard():
    try:
        proj([1,2],[0,0])
    except ValueError:
        return
    raise AssertionError("proj onto zero vector must raise ValueError")
TESTS = [
    ("dot product", 10, t_dot),
    ("euclidean norm", 10, t_norm),
    ("projection onto axis", 15, t_proj_axis),
    ("parallel / perpendicular projections", 15, t_proj_parallel_perp),
    ("matrix-vector product", 15, t_matvec),
    ("rank-nullity, deficient matrix", 15, t_rank_deficient),
    ("rank-nullity, identity", 10, t_rank_full),
    ("zero-vector guard", 10, t_proj_zero_guard),
]
`,
    hints: ["np.dot or the @ operator both give the inner product; wrap the result in float().", "proj = (dot(u,v)/dot(v,v)) * v. Check dot(v,v) == 0 first.", "np.linalg.matrix_rank counts independent columns; nullity uses A.shape[1]."]
  },
  {
    id: "CA2", track: "mml", lesson: "ch4", title: "Decompositions and gradients",
    skills: ["eigenvalues", "Cholesky", "quadratic gradients", "finite differences"],
    brief: [
      { h: "Why", html: "Quiz 2 covers matrix decompositions and vector calculus. Eigendecomposition exposes the axes a symmetric map stretches; Cholesky is the SPD square root used everywhere in Gaussian models; numerical Jacobians/Hessians let you check analytic gradients." },
      { h: "Task", html: "<b>eig_sorted</b> returns eigenvalues of a symmetric matrix in descending order. <b>cholesky</b> computes the lower-triangular L with L L^T = A by the standard column recursion (no np.linalg.cholesky); raise ValueError if a pivot is not positive. <b>grad_quadratic</b> returns (A + A^T) x. <b>num_jacobian</b> and <b>num_hessian</b> use central differences." }
    ],
    specs: [
      { sig: "eig_sorted(A)", desc: "Eigenvalues of symmetric A, descending, as a 1-D array." },
      { sig: "cholesky(A)", desc: "Lower-triangular L with L @ L.T = A; ValueError if not SPD." },
      { sig: "grad_quadratic(A, x)", desc: "Gradient of x^T A x, i.e. (A + A.T) @ x." },
      { sig: "num_jacobian(f, x, h=1e-5)", desc: "Central-difference Jacobian, shape (m, n) for f: R^n -> R^m." },
      { sig: "num_hessian(f, x, h=1e-4)", desc: "Central-difference Hessian of scalar f, shape (n, n)." }
    ],
    starter: `import numpy as np

def eig_sorted(A):
    """Eigenvalues of symmetric A, sorted descending."""
    raise NotImplementedError

def cholesky(A):
    """Lower-triangular Cholesky factor L (L @ L.T == A). ValueError if not SPD."""
    raise NotImplementedError

def grad_quadratic(A, x):
    """Gradient of f(x) = x^T A x."""
    raise NotImplementedError

def num_jacobian(f, x, h=1e-5):
    """Central-difference Jacobian of f at x, shape (m, n)."""
    raise NotImplementedError

def num_hessian(f, x, h=1e-4):
    """Central-difference Hessian of scalar f at x."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_eig_diag():
    assert approx(eig_sorted([[2,0],[0,5]]), [5,2]), "diagonal entries, descending"
def t_eig_sym():
    assert approx(eig_sorted([[2,1],[1,2]]), [3,1]), "eigenvalues of [[2,1],[1,2]] are 3 and 1"
def t_cholesky_reconstruct():
    A = np.array([[4.,2.],[2.,3.]])
    L = np.asarray(cholesky(A))
    assert L.shape == (2,2)
    assert approx(np.triu(L,1), np.zeros((2,2)), tol=1e-9), "L must be lower triangular"
    assert approx(L @ L.T, A), "L L^T must reconstruct A"
def t_cholesky_guard():
    try:
        cholesky([[1.,2.],[2.,1.]])
    except ValueError:
        return
    raise AssertionError("indefinite matrix must raise ValueError")
def t_grad_quadratic():
    A = np.array([[1.,2.],[0.,1.]]); x = np.array([1.,1.])
    assert approx(grad_quadratic(A,x), [4,4]), "(A+A^T)x = [[2,2],[2,2]] @ [1,1]"
def t_num_jacobian():
    f = lambda x: np.array([x[0]**2, x[0]*x[1]])
    J = np.asarray(num_jacobian(f, np.array([2.,3.])))
    assert J.shape == (2,2)
    assert approx(J, [[4,0],[3,2]], tol=1e-4)
def t_num_hessian():
    f = lambda x: x[0]**2 + 3*x[1]**2
    H = np.asarray(num_hessian(f, np.array([1.,1.])))
    assert approx(H, [[2,0],[0,6]], tol=1e-3)
TESTS = [
    ("eigenvalues, diagonal", 15, t_eig_diag),
    ("eigenvalues, symmetric 2x2", 15, t_eig_sym),
    ("Cholesky reconstruction", 15, t_cholesky_reconstruct),
    ("Cholesky SPD guard", 10, t_cholesky_guard),
    ("quadratic gradient (non-symmetric A)", 15, t_grad_quadratic),
    ("numerical Jacobian", 15, t_num_jacobian),
    ("numerical Hessian", 15, t_num_hessian),
]
`,
    hints: ["np.linalg.eigvalsh is for symmetric matrices; sort with [::-1].", "Cholesky: L[j,j] = sqrt(A[j,j] - sum(L[j,:j]**2)); L[i,j] = (A[i,j] - L[i,:j]@L[j,:j]) / L[j,j] for i>j.", "Central difference: (f(x+h e_i) - f(x-h e_i)) / (2h). Hessian diagonal: (f(x+h)-2f(x)+f(x-h))/h^2; off-diagonal uses the four-corner formula."]
  },
  {
    id: "CA3", track: "mml", lesson: "ch6", title: "Probability and gradient descent",
    skills: ["normalisation", "entropy", "KL divergence", "gradient descent"],
    brief: [
      { h: "Why", html: "Quiz 3 pairs probability with continuous optimisation. Entropy and KL divergence quantify uncertainty and distribution mismatch; gradient descent is the workhorse that trains every model in this course." },
      { h: "Task", html: "<b>normalize</b> scales a non-negative vector to sum 1 (ValueError if the sum is 0). <b>entropy</b> is Shannon entropy in bits with 0 log 0 = 0. <b>kl</b> is KL(p||q) in bits. <b>gd</b> runs n_steps of gradient descent from x0 and returns the full trajectory as an array of shape (n_steps+1, d), row 0 being x0." }
    ],
    specs: [
      { sig: "normalize(p)", desc: "Probability vector summing to 1; ValueError if sum <= 0." },
      { sig: "entropy(p)", desc: "-sum p log2 p, treating 0 log 0 as 0; float." },
      { sig: "kl(p, q)", desc: "KL(p||q) in bits; assume q > 0 wherever p > 0." },
      { sig: "gd(f, grad, x0, lr, n_steps)", desc: "Trajectory array (n_steps+1, d); x_{k+1} = x_k - lr*grad(x_k)." }
    ],
    starter: `import numpy as np

def normalize(p):
    """Scale p to sum to 1. ValueError if sum <= 0."""
    raise NotImplementedError

def entropy(p):
    """Shannon entropy in bits (0 log 0 = 0)."""
    raise NotImplementedError

def kl(p, q):
    """KL(p||q) in bits."""
    raise NotImplementedError

def gd(f, grad, x0, lr, n_steps):
    """Gradient descent trajectory, shape (n_steps+1, d), starting at x0."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_normalize():
    assert approx(normalize([2,2]), [0.5,0.5])
    try:
        normalize([0,0])
    except ValueError:
        pass
    else:
        raise AssertionError("zero vector must raise ValueError")
def t_entropy():
    assert approx(entropy([0.5,0.5]), 1.0), "fair coin = 1 bit"
    assert approx(entropy([1,0]), 0.0, tol=1e-9), "certain outcome = 0 bits"
def t_kl_self():
    assert approx(kl([0.25,0.75],[0.25,0.75]), 0.0, tol=1e-9)
def t_kl_positive():
    assert kl([0.5,0.5],[0.25,0.75]) > 0, "KL >= 0, strictly > for different distributions"
def t_gd_1d():
    f = lambda x: float(x[0]**2)
    g = lambda x: np.array([2*x[0]])
    traj = np.asarray(gd(f, g, np.array([3.0]), 0.1, 100))
    assert traj.shape == (101,1), "trajectory includes x0 plus one row per step"
    assert approx(traj[0], [3.0])
    assert abs(traj[-1,0]) < 1e-3, "x^2 with lr 0.1 converges to 0"
    assert np.all(np.abs(traj[1:,0]) <= np.abs(traj[:-1,0]) + 1e-12), "monotone approach to the minimum"
def t_gd_2d():
    f = lambda x: float(x[0]**2 + 10*x[1]**2)
    g = lambda x: np.array([2*x[0], 20*x[1]])
    traj = np.asarray(gd(f, g, np.array([1.0,1.0]), 0.05, 500))
    assert traj.shape == (501,2)
    assert approx(traj[-1], [0,0], tol=1e-3), "ill-conditioned quadratic still converges with small lr"
TESTS = [
    ("normalise + guard", 10, t_normalize),
    ("entropy: fair and certain", 15, t_entropy),
    ("KL(p||p) = 0", 10, t_kl_self),
    ("KL positivity", 15, t_kl_positive),
    ("gradient descent, 1-D quadratic", 25, t_gd_1d),
    ("gradient descent, ill-conditioned 2-D", 25, t_gd_2d),
]
`,
    hints: ["Mask zeros before taking log: p[p>0] * np.log2(p[p>0]).", "KL = sum over i with p[i]>0 of p[i]*log2(p[i]/q[i]).", "Store a copy of x at each step (x.copy()), otherwise every row aliases the same array."]
  },
  {
    id: "CA4", track: "mml", lesson: "ch9", title: "Linear regression from scratch",
    skills: ["normal equations", "ridge", "MSE", "R-squared"],
    brief: [
      { h: "Why", html: "Quiz 4 and Assignment 2 territory: least squares is an orthogonal projection onto the column space of X. Ridge regularisation makes the normal matrix invertible and trades bias for variance." },
      { h: "Task", html: "<b>add_bias</b> prepends a column of ones. <b>ols</b> solves the normal equations with np.linalg.pinv so singular X still works. <b>ridge</b> solves (X^T X + lam*R)^-1 X^T y where R is identity with R[0,0]=0 (the bias is never penalised). <b>mse</b> and <b>r2</b> score predictions; r2 = 1 - SS_res/SS_tot." }
    ],
    specs: [
      { sig: "add_bias(X)", desc: "X with a leading column of ones, shape (m, n+1)." },
      { sig: "ols(X, y)", desc: "Least-squares coefficients via pinv of the normal equations." },
      { sig: "ridge(X, y, lam)", desc: "Ridge coefficients; bias column unpenalised." },
      { sig: "mse(yhat, y)", desc: "Mean squared error, float." },
      { sig: "r2(yhat, y)", desc: "Coefficient of determination, float." }
    ],
    starter: `import numpy as np

def add_bias(X):
    """Prepend a column of ones."""
    raise NotImplementedError

def ols(X, y):
    """Ordinary least squares via the normal equations (use pinv)."""
    raise NotImplementedError

def ridge(X, y, lam):
    """Ridge regression; do not penalise the bias (first) column."""
    raise NotImplementedError

def mse(yhat, y):
    """Mean squared error."""
    raise NotImplementedError

def r2(yhat, y):
    """1 - SS_res / SS_tot."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(7)
Xraw = rng.normal(size=(40,3))
wtrue = np.array([2.0,-1.0,0.5])
y = Xraw @ wtrue
X = np.column_stack([np.ones(40), Xraw])
def t_add_bias():
    B = np.asarray(add_bias(Xraw))
    assert B.shape == (40,4)
    assert approx(B[:,0], np.ones(40))
    assert approx(B[:,1:], Xraw)
def t_ols_recovers():
    w = np.asarray(ols(X,y))
    assert approx(w, np.concatenate([[0.0],wtrue]), tol=1e-6), "noiseless data: OLS recovers the true weights"
def t_ols_singular():
    Xs = np.column_stack([np.ones(10), np.arange(10.), np.arange(10.)])
    ys = np.arange(10.) * 2.0
    w = np.asarray(ols(Xs,ys))
    assert np.all(np.isfinite(w)), "pinv must handle duplicate columns"
    assert mse(Xs @ w, ys) < 1e-10
def t_ridge_zero():
    w0 = np.asarray(ols(X,y)); wr = np.asarray(ridge(X,y,0.0))
    assert approx(wr, w0, tol=1e-6), "lam=0 ridge equals OLS"
def t_ridge_shrinks():
    w0 = np.asarray(ols(X,y))
    wn = np.asarray(ridge(X,y,1000.0))
    assert np.linalg.norm(wn[1:]) < np.linalg.norm(w0[1:]), "large lam shrinks non-bias weights"
def t_mse():
    assert approx(mse([1,2,3],[1,2,4]), 1/3)
def t_r2():
    assert approx(r2(y, y), 1.0)
    assert approx(r2(np.full(40, y.mean()), y), 0.0, tol=1e-9), "predicting the mean gives R^2 = 0"
TESTS = [
    ("bias column", 10, t_add_bias),
    ("OLS recovers true weights", 20, t_ols_recovers),
    ("OLS on singular design", 15, t_ols_singular),
    ("ridge(0) == OLS", 15, t_ridge_zero),
    ("ridge shrinks weights", 15, t_ridge_shrinks),
    ("MSE", 10, t_mse),
    ("R-squared edge cases", 15, t_r2),
]
`,
    hints: ["np.column_stack([np.ones(len(X)), X]) adds the bias column.", "theta = np.linalg.pinv(X.T @ X) @ X.T @ y.", "Build R = np.eye(n); R[0,0] = 0; then solve (X.T@X + lam*R) theta = X.T@y."]
  },
  {
    id: "CA5", track: "mml", lesson: "ch10", title: "PCA, k-means, EM and the SVM hinge",
    skills: ["SVD-based PCA", "Lloyd's algorithm", "GMM responsibilities", "hinge loss"],
    brief: [
      { h: "Why", html: "Quiz 5 and Assignment 3: PCA finds maximum-variance directions, EM soft-assigns points to Gaussian components, k-means is the hard-assignment limit, and the SVM maximises the margin via the hinge loss." },
      { h: "Task", html: "<b>pca(X,k)</b> centres X, takes the SVD and returns (Z, components, evr): projected data, top-k unit directions as rows, explained-variance ratios. <b>kmeans(X,k,n_iters,seed)</b> initialises centroids by choosing k data points with a seeded Generator, then runs Lloyd's algorithm; return (labels, centroids). <b>em_responsibilities</b> computes posterior component probabilities for spherical Gaussians. <b>hinge</b> is the mean hinge loss with labels in {-1,+1}." }
    ],
    specs: [
      { sig: "pca(X, k)", desc: "(Z, components, evr) via SVD of centred X; components rows are unit vectors." },
      { sig: "kmeans(X, k, n_iters, seed)", desc: "(labels, centroids); seeded init from data points, Lloyd iterations." },
      { sig: "em_responsibilities(X, means, variances, weights)", desc: "(n,k) posterior probabilities, rows sum to 1; spherical covariances." },
      { sig: "hinge(w, b, X, y)", desc: "Mean max(0, 1 - y*(X@w + b)), y in {-1,+1}; float." }
    ],
    starter: `import numpy as np

def pca(X, k):
    """Return (Z, components, evr) from the SVD of centred X."""
    raise NotImplementedError

def kmeans(X, k, n_iters, seed):
    """Lloyd's algorithm. Init: idx = np.random.default_rng(seed).choice(len(X), k, replace=False); C = X[idx]. Return (labels, centroids)."""
    raise NotImplementedError

def em_responsibilities(X, means, variances, weights):
    """Posterior component probabilities for spherical Gaussians, shape (n, k)."""
    raise NotImplementedError

def hinge(w, b, X, y):
    """Mean hinge loss, labels in {-1, +1}."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(3)
t = rng.normal(size=60)
Xp = np.column_stack([3*t, 0.3*t + 0.02*rng.normal(size=60)])
def t_pca_direction():
    Z, C, evr = pca(Xp, 1)
    Z = np.asarray(Z); C = np.asarray(C); evr = np.asarray(evr)
    assert Z.shape == (60,1) and C.shape == (1,2)
    assert approx(np.linalg.norm(C[0]), 1.0), "components must be unit vectors"
    assert evr[0] > 0.95, "almost all variance lies along the first component"
def t_pca_reconstruct():
    Z, C, evr = pca(Xp, 1)
    mu = Xp.mean(axis=0)
    Xhat = np.asarray(Z) @ np.asarray(C) + mu
    assert np.mean((Xhat - Xp)**2) < 0.01, "rank-1 reconstruction of near-rank-1 data"
blobs = np.vstack([rng.normal(0,0.15,(20,2)), rng.normal(5,0.15,(20,2)), rng.normal([0,5],0.15,(20,2))])
def t_kmeans_separates():
    labels, cents = kmeans(blobs, 3, 30, 5)
    labels = np.asarray(labels); cents = np.asarray(cents)
    assert labels.shape == (60,) and cents.shape == (3,2)
    for a, b in [(0,20),(20,40),(40,60)]:
        assert len(set(labels[a:b])) == 1, "each blob must get a single label"
    assert len(set(labels)) == 3, "blobs must get different labels"
def t_em_sums():
    means = np.array([[0.,0.],[5.,5.]]); vars_ = np.array([1.,1.]); wts = np.array([0.5,0.5])
    R = np.asarray(em_responsibilities(blobs, means, vars_, wts))
    assert R.shape == (60,2)
    assert approx(R.sum(axis=1), np.ones(60)), "responsibilities are probabilities"
    assert R[0,0] > 0.9, "point near component 0 belongs mostly to component 0"
def t_hinge_zero():
    X = np.array([[2.,0.],[-2.,0.]]); y = np.array([1.,-1.])
    assert approx(hinge(np.array([1.,0.]), 0.0, X, y), 0.0), "margin > 1 gives zero hinge"
def t_hinge_value():
    X = np.array([[0.5,0.]]); y = np.array([1.])
    assert approx(hinge(np.array([1.,0.]), 0.0, X, y), 0.5), "max(0, 1-0.5) = 0.5"
TESTS = [
    ("PCA: direction and variance ratio", 20, t_pca_direction),
    ("PCA: reconstruction", 15, t_pca_reconstruct),
    ("k-means separates blobs", 20, t_kmeans_separates),
    ("EM responsibilities", 15, t_em_sums),
    ("hinge loss: zero outside margin", 15, t_hinge_zero),
    ("hinge loss: exact value", 15, t_hinge_value),
]
`,
    hints: ["Xc = X - X.mean(0); U,S,Vt = np.linalg.svd(Xc, full_matrices=False); components = Vt[:k]; Z = Xc @ components.T; evr = S[:k]**2 / (S**2).sum().", "Init: idx = np.random.default_rng(seed).choice(len(X), k, replace=False). Each Lloyd step: assign by squared distance, then recompute means; keep the old centroid if a cluster empties.", "Gaussian log-density: -0.5*d*log(2*pi*var) - ||x-mu||^2/(2*var); add log weights, subtract the row max, exponentiate, normalise (log-sum-exp trick)."]
  }
  ,
  /* ================= ML Foundations track (Coursera-style progression) ================= */
  {
    id: "ML1", track: "mlf", lesson: "ch9", title: "Linear regression with one variable",
    skills: ["squared-error cost", "simultaneous updates", "convergence"],
    brief: [
      { h: "Why", html: "The first lab of the classic MOOC sequence: fit a line by minimising the squared-error cost J(theta) = (1/2m) sum (h(x) - y)^2 with batch gradient descent. The 1/2 makes the gradient clean; the 1/m averages over the dataset." },
      { h: "Task", html: "X already contains the bias column: X[i] = [1, x_i]. <b>compute_cost</b> returns J. <b>gradient_step</b> performs ONE simultaneous update of both coordinates. <b>gradient_descent</b> runs n_iters steps and returns (theta, history) where history is the list of costs starting with the cost of the initial theta (length n_iters+1)." }
    ],
    specs: [
      { sig: "compute_cost(X, y, theta)", desc: "J(theta) = mean((X@theta - y)**2) / 2; float." },
      { sig: "gradient_step(X, y, theta, alpha)", desc: "One batch gradient-descent step; return the new theta." },
      { sig: "gradient_descent(X, y, theta, alpha, n_iters)", desc: "(final_theta, cost_history); history length n_iters+1." }
    ],
    starter: `import numpy as np

def compute_cost(X, y, theta):
    """J(theta) = (1/2m) * sum((X@theta - y)^2)."""
    raise NotImplementedError

def gradient_step(X, y, theta, alpha):
    """One simultaneous gradient-descent update of theta."""
    raise NotImplementedError

def gradient_descent(X, y, theta, alpha, n_iters):
    """Return (theta, history); history[0] is the initial cost."""
    raise NotImplementedError
`,
    tests: `import numpy as np
X = np.array([[1.,1.],[1.,2.],[1.,3.]]); y = np.array([1.,2.,3.])
def t_cost_zero():
    assert approx(compute_cost(X, y, np.array([0.,0.])), 14/6), "(1+4+9)/(2*3)"
def t_cost_line():
    assert approx(compute_cost(X, y, np.array([0.,1.])), 0.0, tol=1e-12), "perfect fit has zero cost"
def t_step_hand():
    th = np.asarray(gradient_step(X, y, np.array([0.,0.]), 0.1))
    assert approx(th, [0.2, 14/30], tol=1e-9), "grad = X.T@(pred-y)/m = [-2, -14/3]; theta -= 0.1*grad"
def t_converges():
    th, hist = gradient_descent(X, y, np.array([0.,0.]), 0.1, 2000)
    assert approx(np.asarray(th), [0.,1.], tol=1e-2), "y=x is fit by theta=[0,1]"
def t_history():
    th, hist = gradient_descent(X, y, np.array([0.,0.]), 0.1, 50)
    assert len(hist) == 51, "history includes the initial cost"
    assert approx(hist[0], compute_cost(X, y, np.array([0.,0.])))
    assert all(hist[i+1] <= hist[i] + 1e-12 for i in range(len(hist)-1)), "cost must not increase with a safe learning rate"
TESTS = [
    ("cost at theta=0", 15, t_cost_zero),
    ("cost of a perfect fit", 15, t_cost_line),
    ("one gradient step, hand-checked", 25, t_step_hand),
    ("convergence to the true line", 25, t_converges),
    ("cost history shape and monotonicity", 20, t_history),
]
`,
    hints: ["errors = X @ theta - y; J = (errors @ errors) / (2*len(y)).", "grad = X.T @ errors / m; update BOTH coordinates from the same old theta (simultaneous update).", "Record the cost before the first update, then once per step."]
  },
  {
    id: "ML2", track: "mlf", lesson: "ch9", title: "Multivariate regression and feature scaling",
    skills: ["standardisation", "normal equations", "prediction pipeline"],
    brief: [
      { h: "Why", html: "With many features, gradient descent crawls unless features are on comparable scales. Standardise each column to zero mean and unit variance, then either descend or solve the normal equations directly." },
      { h: "Task", html: "<b>feature_normalize</b> returns (Xn, mu, sigma): per-column mean and population std (ddof=0); where sigma is 0, use 1 so constant columns become zeros. <b>normal_eq</b> solves with pinv (no regularisation). <b>predict</b> applies add-bias then theta. <b>fit_predict_pipeline</b> normalises the training X, fits with normal equations on the normalised+bias design, and returns predictions for NEW raw data using the stored mu/sigma." }
    ],
    specs: [
      { sig: "feature_normalize(X)", desc: "(Xn, mu, sigma); zero-std columns use sigma=1." },
      { sig: "normal_eq(X, y)", desc: "pinv solution of the normal equations; X includes bias." },
      { sig: "predict(X, theta)", desc: "X with bias column, times theta." },
      { sig: "fit_predict_pipeline(Xtrain, ytrain, Xnew)", desc: "Normalise train, fit, apply the same transform to Xnew, predict." }
    ],
    starter: `import numpy as np

def feature_normalize(X):
    """Return (Xn, mu, sigma). Use sigma=1 where std is 0."""
    raise NotImplementedError

def normal_eq(X, y):
    """Normal equations with pinv. X already has the bias column."""
    raise NotImplementedError

def predict(X, theta):
    """Predict with a bias column added to X."""
    raise NotImplementedError

def fit_predict_pipeline(Xtrain, ytrain, Xnew):
    """Normalise train, fit normal equations, transform Xnew with train mu/sigma, predict."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(11)
Xraw = rng.normal(size=(50,3)) * np.array([100., 0.01, 5.])
w = np.array([3., -2., 0.7]); b = 1.5
y = Xraw @ w + b
def t_normalize_stats():
    Xn, mu, sigma = feature_normalize(Xraw)
    Xn = np.asarray(Xn)
    assert approx(Xn.mean(axis=0), [0,0,0], tol=1e-9)
    assert approx(Xn.std(axis=0), [1,1,1], tol=1e-9)
    assert approx(mu, Xraw.mean(axis=0))
def t_normalize_constant():
    Xc = np.column_stack([np.ones(5), np.arange(5.)])
    Xn, mu, sigma = feature_normalize(Xc)
    assert approx(np.asarray(Xn)[:,0], np.zeros(5)), "constant column becomes zeros"
    assert float(np.asarray(sigma)[0]) == 1.0, "zero std is reported as 1"
def t_normal_eq():
    X = np.column_stack([np.ones(50), Xraw])
    th = np.asarray(normal_eq(X, y))
    assert approx(th, np.concatenate([[b], w]), tol=1e-6)
def t_predict():
    th = np.array([1., 2., 3.])
    assert approx(predict(np.array([[1.,1.],[2.,0.]]), th), [1+2+3, 1+4+0])
def t_pipeline():
    Xnew = rng.normal(size=(7,3)) * np.array([100., 0.01, 5.])
    pred = np.asarray(fit_predict_pipeline(Xraw, y, Xnew))
    assert approx(pred, Xnew @ w + b, tol=1e-4), "pipeline must reuse TRAIN mu/sigma on new data"
TESTS = [
    ("standardisation statistics", 25, t_normalize_stats),
    ("constant-column guard", 15, t_normalize_constant),
    ("normal equations recover weights", 25, t_normal_eq),
    ("predict with bias", 15, t_predict),
    ("end-to-end pipeline on new data", 20, t_pipeline),
]
`,
    hints: ["mu = X.mean(0); sigma = X.std(0); sigma[sigma==0] = 1; Xn = (X-mu)/sigma.", "theta = np.linalg.pinv(X.T @ X) @ X.T @ y.", "The pipeline must normalise Xnew with the TRAINING mu and sigma, never recomputed statistics."]
  },
  {
    id: "ML3", track: "mlf", lesson: "ch8", title: "Logistic regression and regularisation",
    skills: ["sigmoid", "cross-entropy", "regularised cost", "decision boundaries"],
    brief: [
      { h: "Why", html: "Classification needs a probability, not a line. The sigmoid squashes scores into (0,1); cross-entropy punishes confident wrong predictions; L2 regularisation keeps weights small. This is the second lab of the classic sequence." },
      { h: "Task", html: "<b>sigmoid</b> must be numerically stable for large |z| (no overflow warnings). <b>logreg_cost</b> is mean cross-entropy with probabilities clipped to [1e-12, 1-1e-12]. <b>logreg_grad</b> = X^T (p - y) / m. <b>logreg_cost_reg</b> adds (lam/2m) * sum(theta[1:]^2) — the bias is never penalised. <b>predict</b> thresholds p at 0.5." }
    ],
    specs: [
      { sig: "sigmoid(z)", desc: "Elementwise 1/(1+exp(-z)), stable for large |z|; array in, array out." },
      { sig: "logreg_cost(X, y, theta)", desc: "Mean cross-entropy; clip probabilities to [1e-12, 1-1e-12]." },
      { sig: "logreg_grad(X, y, theta)", desc: "X.T @ (sigmoid(X@theta) - y) / m." },
      { sig: "logreg_cost_reg(X, y, theta, lam)", desc: "Unregularised cost + (lam/2m)*sum(theta[1:]**2)." },
      { sig: "predict(X, theta)", desc: "0/1 labels at threshold 0.5." }
    ],
    starter: `import numpy as np

def sigmoid(z):
    """Numerically stable sigmoid."""
    raise NotImplementedError

def logreg_cost(X, y, theta):
    """Mean cross-entropy with clipping."""
    raise NotImplementedError

def logreg_grad(X, y, theta):
    """Gradient of the cross-entropy cost."""
    raise NotImplementedError

def logreg_cost_reg(X, y, theta, lam):
    """L2-regularised cost; bias (theta[0]) excluded from the penalty."""
    raise NotImplementedError

def predict(X, theta):
    """Binary predictions at threshold 0.5."""
    raise NotImplementedError
`,
    tests: `import numpy as np
X = np.array([[1.,0.],[1.,1.],[1.,2.],[1.,3.]]); y = np.array([0.,0.,1.,1.])
def t_sigmoid():
    assert approx(sigmoid(np.array([0.])), [0.5])
    s = np.asarray(sigmoid(np.array([1000.,-1000.])))
    assert np.all(np.isfinite(s)) and approx(s, [1.,0.], tol=1e-9), "must not overflow at |z|=1000"
def t_cost_hand():
    th = np.array([0.,0.])
    p = 0.5
    expected = -np.mean(y*np.log(p) + (1-y)*np.log(1-p))
    assert approx(logreg_cost(X, y, th), expected)
def t_cost_confident():
    th = np.array([-60., 40.])
    assert logreg_cost(X, y, th) < 1e-6, "confident correct predictions cost ~0"
def t_grad_numeric():
    th = np.array([0.3, -0.7])
    g = np.asarray(logreg_grad(X, y, th))
    num = np.zeros(2)
    for j in range(2):
        e = np.zeros(2); e[j] = 1e-6
        num[j] = (logreg_cost(X,y,th+e) - logreg_cost(X,y,th-e)) / 2e-6
    assert approx(g, num, tol=1e-5), "analytic gradient must match central differences"
def t_reg_bias_free():
    th = np.array([5., 0.])
    assert approx(logreg_cost_reg(X, y, th, 10.0), logreg_cost(X, y, th)), "theta[1:]=0 -> penalty is 0 even with large bias"
    th2 = np.array([0., 2.])
    assert logreg_cost_reg(X, y, th2, 1.0) > logreg_cost(X, y, th2)
def t_predict():
    th = np.array([-3., 2.])
    assert approx(np.asarray(predict(X, th)), [0,0,1,1])
TESTS = [
    ("sigmoid values + stability", 15, t_sigmoid),
    ("cross-entropy, hand-checked", 15, t_cost_hand),
    ("confident correct predictions", 15, t_cost_confident),
    ("gradient vs numerical check", 25, t_grad_numeric),
    ("regularisation excludes bias", 15, t_reg_bias_free),
    ("decision boundary predictions", 15, t_predict),
]
`,
    hints: ["Stable sigmoid: np.where(z>=0, 1/(1+np.exp(-z)), np.exp(z)/(1+np.exp(z))) — compute both branches carefully to avoid overflow (use np.clip on z or masked assignment).", "p = np.clip(sigmoid(X@theta), 1e-12, 1-1e-12); cost = -mean(y*log(p)+(1-y)*log(1-p)).", "Penalty = lam/(2*m) * np.sum(theta[1:]**2)."]
  },
  {
    id: "ML4", track: "mlf", lesson: "nn", title: "Neural network forward propagation",
    skills: ["one-hot", "softmax", "layer composition", "accuracy"],
    brief: [
      { h: "Why", html: "A neural net is function composition: affine map, nonlinearity, affine map, softmax. Forward propagation is just careful matrix bookkeeping — the third lab of the classic sequence." },
      { h: "Task", html: "<b>one_hot(y,K)</b> builds an (m,K) indicator matrix. <b>softmax(Z)</b> normalises each row stably (subtract the row max). <b>forward(X,W1,b1,W2,b2)</b> returns (H,P): H = sigmoid(X@W1 + b1), P = softmax(H@W2 + b2). <b>predict_label(P)</b> takes the row-wise argmax. <b>accuracy(P,y)</b> compares argmax to integer labels." }
    ],
    specs: [
      { sig: "one_hot(y, K)", desc: "(m, K) float matrix with 1 at the class index." },
      { sig: "softmax(Z)", desc: "Row-wise softmax, numerically stable." },
      { sig: "forward(X, W1, b1, W2, b2)", desc: "(H, P) hidden activations and output probabilities." },
      { sig: "predict_label(P)", desc: "Row-wise argmax as integer array." },
      { sig: "accuracy(P, y)", desc: "Fraction of correct argmax predictions; float." }
    ],
    starter: `import numpy as np

def one_hot(y, K):
    """(m, K) one-hot matrix."""
    raise NotImplementedError

def softmax(Z):
    """Row-wise stable softmax."""
    raise NotImplementedError

def forward(X, W1, b1, W2, b2):
    """Return (H, P): sigmoid hidden layer, softmax output."""
    raise NotImplementedError

def predict_label(P):
    """Row-wise argmax."""
    raise NotImplementedError

def accuracy(P, y):
    """Fraction of correct predictions."""
    raise NotImplementedError
`,
    tests: `import numpy as np
import math
def t_one_hot():
    Y = np.asarray(one_hot([0,2,1], 3))
    assert approx(Y, [[1,0,0],[0,0,1],[0,1,0]])
def t_softmax_rows():
    Z = np.array([[1.,2.,3.],[0.,0.,0.]])
    P = np.asarray(softmax(Z))
    assert approx(P.sum(axis=1), [1,1])
    assert approx(P[1], [1/3,1/3,1/3])
def t_softmax_shift():
    Z = np.array([[1000.,1001.,1002.]])
    P = np.asarray(softmax(Z))
    assert np.all(np.isfinite(P)), "subtract the row max to avoid overflow"
    e = [math.exp(0), math.exp(1), math.exp(2)]; s = sum(e)
    assert approx(P[0], [v/s for v in e])
def t_forward_hand():
    X = np.array([[1.,2.]])
    W1 = np.array([[1.,0.],[0.,1.]]); b1 = np.zeros(2)
    W2 = np.array([[1.,0.],[0.,1.]]); b2 = np.zeros(2)
    H, P = forward(X, W1, b1, W2, b2)
    h = np.array([1/(1+math.exp(-1)), 1/(1+math.exp(-2))])
    assert approx(np.asarray(H)[0], h), "H = sigmoid(X@W1+b1)"
    e = np.exp(h); p = e/e.sum()
    assert approx(np.asarray(P)[0], p), "P = softmax(H@W2+b2)"
def t_predict_acc():
    P = np.array([[0.1,0.9],[0.8,0.2],[0.4,0.6]])
    assert approx(np.asarray(predict_label(P)), [1,0,1])
    assert approx(accuracy(P, [1,0,0]), 2/3)
TESTS = [
    ("one-hot encoding", 15, t_one_hot),
    ("softmax rows sum to 1", 20, t_softmax_rows),
    ("softmax shift invariance / stability", 20, t_softmax_shift),
    ("forward pass, hand-checked", 30, t_forward_hand),
    ("argmax predictions and accuracy", 15, t_predict_acc),
]
`,
    hints: ["Y = np.eye(K)[np.asarray(y, dtype=int)].", "E = np.exp(Z - Z.max(axis=1, keepdims=True)); P = E / E.sum(axis=1, keepdims=True).", "Broadcast b over rows: X @ W1 + b1 works when b1 has shape (hidden,)."]
  }
  ,
  {
    id: "ML5", track: "mlf", lesson: "nn", title: "Backpropagation from scratch",
    skills: ["chain rule", "gradient checking", "training loop"],
    brief: [
      { h: "Why", html: "Backprop is the chain rule organised as a reverse pass over the computation graph. With a sigmoid hidden layer and softmax + cross-entropy output, the output delta collapses to (P - Y)/m. The autograder checks your analytic gradients against central differences — the same technique you should use whenever a net refuses to learn." },
      { h: "Task", html: "<b>sigmoid_grad(z)</b> returns s(z)*(1-s(z)) elementwise. <b>backprop(X,y,W1,b1,W2,b2)</b> returns a dict with keys dW1, db1, dW2, db2 for the mean cross-entropy loss (y are integer labels; use one-hot internally). <b>train_step</b> applies one SGD update with learning rate lr and returns the new parameters as a tuple (W1,b1,W2,b2)." }
    ],
    specs: [
      { sig: "sigmoid_grad(z)", desc: "s(z)*(1-s(z)) elementwise." },
      { sig: "backprop(X, y, W1, b1, W2, b2)", desc: "Dict of gradients dW1, db1, dW2, db2 of mean cross-entropy." },
      { sig: "train_step(X, y, W1, b1, W2, b2, lr)", desc: "One gradient-descent update; return (W1, b1, W2, b2)." }
    ],
    starter: `import numpy as np

def sigmoid(z):
    z = np.asarray(z, dtype=float)
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out

def softmax(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

def sigmoid_grad(z):
    """s(z) * (1 - s(z))."""
    raise NotImplementedError

def backprop(X, y, W1, b1, W2, b2):
    """Gradients of mean cross-entropy: dict(dW1=..., db1=..., dW2=..., db2=...)."""
    raise NotImplementedError

def train_step(X, y, W1, b1, W2, b2, lr):
    """One SGD step; return updated (W1, b1, W2, b2)."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(5)
X = rng.normal(size=(6,3)); y = np.array([0,1,2,1,0,2])
W1 = rng.normal(size=(3,4))*0.5; b1 = rng.normal(size=4)*0.1
W2 = rng.normal(size=(4,3))*0.5; b2 = rng.normal(size=3)*0.1
def loss(W1,b1,W2,b2):
    H = 1/(1+np.exp(-(X@W1+b1)))
    Z = H@W2+b2
    E = np.exp(Z - Z.max(axis=1, keepdims=True)); P = E/E.sum(axis=1, keepdims=True)
    Y = np.eye(3)[y]
    return -np.mean(np.sum(Y*np.log(np.clip(P,1e-12,1)), axis=1))
def t_sigmoid_grad():
    assert approx(sigmoid_grad(np.array([0.])), [0.25])
    z = np.array([-2.,0.5,3.]); s = 1/(1+np.exp(-z))
    assert approx(sigmoid_grad(z), s*(1-s))
def t_shapes():
    g = backprop(X,y,W1,b1,W2,b2)
    assert g["dW1"].shape == W1.shape and g["db1"].shape == b1.shape
    assert g["dW2"].shape == W2.shape and g["db2"].shape == b2.shape
def t_gradcheck():
    g = backprop(X,y,W1,b1,W2,b2)
    h = 1e-6
    for name, P in [("dW1",W1),("db1",b1),("dW2",W2),("db2",b2)]:
        num = np.zeros_like(P)
        it = np.nditer(P, flags=["multi_index"])
        while not it.finished:
            i = it.multi_index
            old = P[i]
            P[i] = old + h
            if name=="dW1": lp = loss(P,b1,W2,b2)
            elif name=="db1": lp = loss(W1,P,W2,b2)
            elif name=="dW2": lp = loss(W1,b1,P,b2)
            else: lp = loss(W1,b1,W2,P)
            P[i] = old - h
            if name=="dW1": lm = loss(P,b1,W2,b2)
            elif name=="db1": lm = loss(W1,P,W2,b2)
            elif name=="dW2": lm = loss(W1,b1,P,b2)
            else: lm = loss(W1,b1,W2,P)
            P[i] = old
            num[i] = (lp-lm)/(2*h)
            it.iternext()
        assert approx(g[name], num, tol=1e-5), name + " fails the numerical gradient check"
def t_training():
    Xb = np.vstack([rng.normal(-2,0.5,(30,2)), rng.normal(2,0.5,(30,2))])
    yb = np.array([0]*30+[1]*30)
    w1 = rng.normal(size=(2,4))*0.5; bb1 = np.zeros(4)
    w2 = rng.normal(size=(4,2))*0.5; bb2 = np.zeros(2)
    l0 = None
    for _ in range(300):
        w1,bb1,w2,bb2 = train_step(Xb,yb,w1,bb1,w2,bb2,0.5)
    H = 1/(1+np.exp(-(Xb@w1+bb1))); P = softmax(H@w2+bb2)
    acc = np.mean(P.argmax(axis=1)==yb)
    assert acc > 0.95, "300 steps at lr 0.5 must separate the two blobs (acc got %.2f)" % acc
TESTS = [
    ("sigmoid gradient", 10, t_sigmoid_grad),
    ("gradient shapes", 15, t_shapes),
    ("numerical gradient check (all four tensors)", 40, t_gradcheck),
    ("training actually learns", 35, t_training),
]
`,
    hints: ["Forward: H = sigmoid(X@W1+b1), P = softmax(H@W2+b2). Output delta dZ2 = (P - one_hot(y,K))/m.", "dW2 = H.T@dZ2; db2 = dZ2.sum(0); dH = dZ2@W2.T; dZ1 = dH * H * (1-H); dW1 = X.T@dZ1; db1 = dZ1.sum(0).", "If the gradient check fails, check the 1/m factor and that db sums over axis 0."]
  },
  {
    id: "ML6", track: "mlf", lesson: "ch8", title: "Bias, variance and model selection",
    skills: ["data splitting", "polynomial features", "learning curves", "validation"],
    brief: [
      { h: "Why", html: "The diagnostic lab of the classic sequence: high bias underfits (train and validation error both high), high variance overfits (train error low, validation error high). You select model complexity on a validation set, never on the test set." },
      { h: "Task", html: "<b>train_val_test_split</b> shuffles indices with default_rng(seed) and splits by the given fractions (default 60/20/20); return (Xtr,ytr,Xva,yva,Xte,yte). <b>poly_features(x,d)</b> builds columns x^1..x^d. <b>fit_poly</b> fits ridge (penalty lam on all non-bias coefficients, bias column added internally) and returns theta. <b>learning_curves</b> fits degrees 1..max_deg on the train split and returns (train_errors, val_errors) as MSE lists. <b>choose_degree</b> returns the degree with lowest validation error." }
    ],
    specs: [
      { sig: "train_val_test_split(X, y, seed, fracs=(0.6,0.2,0.2))", desc: "Deterministic shuffle-and-split; six arrays." },
      { sig: "poly_features(x, d)", desc: "(m, d) matrix of x^1 .. x^d." },
      { sig: "fit_poly(x, y, d, lam)", desc: "Ridge fit on polynomial features with bias; returns theta (length d+1)." },
      { sig: "learning_curves(x, y, max_deg, lam, seed)", desc: "(train_mse_list, val_mse_list) for degrees 1..max_deg." },
      { sig: "choose_degree(x, y, max_deg, lam, seed)", desc: "Degree (1-based) with minimum validation MSE." }
    ],
    starter: `import numpy as np

def train_val_test_split(X, y, seed, fracs=(0.6,0.2,0.2)):
    """Deterministic split with default_rng(seed).permutation."""
    raise NotImplementedError

def poly_features(x, d):
    """Columns x^1 .. x^d."""
    raise NotImplementedError

def fit_poly(x, y, d, lam):
    """Ridge on [1, x, x^2, ... x^d]; bias unpenalised. Return theta."""
    raise NotImplementedError

def learning_curves(x, y, max_deg, lam, seed):
    """(train_errors, val_errors) MSE per degree 1..max_deg."""
    raise NotImplementedError

def choose_degree(x, y, max_deg, lam, seed):
    """Degree with lowest validation error."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(2)
x = np.sort(rng.uniform(-2,2,40))
y = 0.8*x + 0.5 + rng.normal(0,0.3,40)
def t_split():
    X = np.arange(20).reshape(10,2); yy = np.arange(10)
    a = train_val_test_split(X, yy, 42)
    b = train_val_test_split(X, yy, 42)
    assert [len(v) for v in a] == [6,6,2,2,2,2], "60/20/20 of 10 rows"
    for u,v in zip(a,b):
        assert approx(np.asarray(u), np.asarray(v)), "same seed must give the same split"
    idx = np.concatenate([a[1], a[3], a[5]])
    assert sorted(idx.tolist()) == list(range(10)), "splits must be disjoint and cover all rows"
def t_poly():
    P = np.asarray(poly_features(np.array([2.,3.]), 3))
    assert approx(P, [[2,4,8],[3,9,27]])
def t_fit_line():
    xs = np.linspace(0,1,30); ys = 3*xs + 1
    th = np.asarray(fit_poly(xs, ys, 1, 0.0))
    assert approx(th, [1,3], tol=1e-6)
def t_overfit_pattern():
    tr, va = learning_curves(x, y, 12, 1e-6, 0)
    assert len(tr) == 12 and len(va) == 12
    assert tr[11] < tr[0], "degree 12 fits training data better than degree 1"
    assert va[11] > va[1], "degree 12 overfits: validation error worse than degree 2"
def t_choose():
    d = choose_degree(x, y, 12, 1e-6, 0)
    tr, va = learning_curves(x, y, 12, 1e-6, 0)
    assert int(d) == int(np.argmin(va)) + 1
    assert 1 <= d <= 6, "a sane validation procedure avoids the extreme degrees"
TESTS = [
    ("deterministic, disjoint split", 20, t_split),
    ("polynomial features", 15, t_poly),
    ("ridge recovers a line", 20, t_fit_line),
    ("overfitting signature in learning curves", 25, t_overfit_pattern),
    ("validation-based degree selection", 20, t_choose),
]
`,
    hints: ["perm = np.random.default_rng(seed).permutation(len(y)); cut at int(f0*n) and int((f0+f1)*n).", "Design = np.column_stack([np.ones(m)] + [x**k for k in range(1,d+1)]); ridge matrix = lam*I with [0,0]=0.", "Evaluate train MSE on the train split and val MSE on the validation split with the SAME theta."]
  }
  ,
  {
    id: "ML7", track: "mlf", lesson: "ch10", title: "K-means clustering and PCA compression",
    skills: ["Lloyd's algorithm", "centroid updates", "projection", "reconstruction"],
    brief: [
      { h: "Why", html: "The unsupervised lab of the classic sequence: k-means alternates assignment and centroid steps; PCA projects onto the top variance directions and can reconstruct an approximation of the original data. Together they give clustering and compression." },
      { h: "Task", html: "<b>find_closest_centroids</b> returns the nearest-centroid index per row. <b>compute_centroids(X,idx,k,C)</b> averages assigned points; an empty cluster keeps its old centroid C[j]. <b>run_kmeans</b> alternates the two for n_iters steps from C0. <b>pca_project(X,k)</b> returns (Z, components, mu); <b>pca_recover(Z,components,mu)</b> maps back to the original space." }
    ],
    specs: [
      { sig: "find_closest_centroids(X, C)", desc: "Integer index of the nearest centroid per row." },
      { sig: "compute_centroids(X, idx, k, C)", desc: "Mean of assigned points; empty clusters keep C[j]." },
      { sig: "run_kmeans(X, C0, n_iters)", desc: "(centroids, idx) after n_iters assignment+update rounds." },
      { sig: "pca_project(X, k)", desc: "(Z, components, mu) via SVD of centred X." },
      { sig: "pca_recover(Z, components, mu)", desc: "Z @ components + mu." }
    ],
    starter: `import numpy as np

def find_closest_centroids(X, C):
    """Nearest-centroid index for each row of X."""
    raise NotImplementedError

def compute_centroids(X, idx, k, C):
    """Mean of points assigned to each centroid; empty cluster keeps C[j]."""
    raise NotImplementedError

def run_kmeans(X, C0, n_iters):
    """Return (centroids, idx) after n_iters rounds."""
    raise NotImplementedError

def pca_project(X, k):
    """Return (Z, components, mu)."""
    raise NotImplementedError

def pca_recover(Z, components, mu):
    """Reconstruct approximately: Z @ components + mu."""
    raise NotImplementedError
`,
    tests: `import numpy as np
rng = np.random.default_rng(9)
X = np.array([[0.,0.],[0.5,0.],[5.,5.],[5.5,5.],[0.,5.]])
C = np.array([[0.,0.],[5.,5.],[0.,5.]])
def t_closest():
    assert approx(np.asarray(find_closest_centroids(X,C)), [0,0,1,1,2])
def t_centroids():
    idx = np.array([0,0,1,1,2])
    Cn = np.asarray(compute_centroids(X, idx, 3, C))
    assert approx(Cn, [[0.25,0.],[5.25,5.],[0.,5.]])
def t_empty_cluster():
    idx = np.array([0,0,0,0,0])
    Cn = np.asarray(compute_centroids(X, idx, 3, C))
    assert approx(Cn[1], C[1]) and approx(Cn[2], C[2]), "empty clusters keep their old centroid"
def t_kmeans_blobs():
    blobs = np.vstack([rng.normal(0,0.2,(25,2)), rng.normal(6,0.2,(25,2)), rng.normal([0,6],0.2,(25,2))])
    C0 = blobs[rng.choice(75,3,replace=False)]
    Cf, idx = run_kmeans(blobs, C0, 20)
    idx = np.asarray(idx)
    for a,b in [(0,25),(25,50),(50,75)]:
        assert len(set(idx[a:b])) == 1
    assert len(set(idx)) == 3
def t_pca_roundtrip():
    t = rng.normal(size=40)
    Xp = np.column_stack([2*t, -t, 0.5*t]) + 0.001*rng.normal(size=(40,3))
    Z, comps, mu = pca_project(Xp, 1)
    assert np.asarray(Z).shape == (40,1)
    Xr = np.asarray(pca_recover(Z, comps, mu))
    assert np.mean((Xr-Xp)**2) < 1e-4, "rank-1 data reconstructs almost exactly"
TESTS = [
    ("closest centroids", 15, t_closest),
    ("centroid means", 15, t_centroids),
    ("empty-cluster rule", 15, t_empty_cluster),
    ("k-means separates blobs", 25, t_kmeans_blobs),
    ("PCA project + recover round trip", 30, t_pca_roundtrip),
]
`,
    hints: ["Squared distances: ((X[:,None,:] - C[None,:,:])**2).sum(-1).argmin(1).", "for j in range(k): pts = X[idx==j]; C[j] = pts.mean(0) if len(pts) else C[j].", "pca_recover is simply Z @ components + mu — components rows are the top-k right singular vectors."]
  },
  {
    id: "ML8", track: "mlf", lesson: "ch6", title: "Anomaly detection and collaborative filtering",
    skills: ["Gaussian density", "F1 threshold selection", "cofi cost", "vectorised gradients"],
    brief: [
      { h: "Why", html: "The final labs of the classic sequence. Anomaly detection fits a Gaussian per feature and flags low-density points; the threshold is chosen by F1 on a labelled validation set. Collaborative filtering simultaneously learns user and item vectors from a partially observed rating matrix." },
      { h: "Task", html: "<b>estimate_gaussian</b> returns per-feature (mu, var) with ddof=0. <b>gaussian_prob</b> is the product of univariate densities (floor var at 1e-12). <b>select_threshold</b> scans 1000 evenly spaced candidates between min and max of pval, predicts anomaly when p < eps, and returns the eps with best F1 (first best on ties). <b>cofi_cost</b> = 0.5*sum(R*(X@Theta.T - Y)^2) with no regularisation. <b>cofi_grad</b> returns (grad_Theta, grad_X) for that cost." }
    ],
    specs: [
      { sig: "estimate_gaussian(X)", desc: "(mu, var) per feature, population variance." },
      { sig: "gaussian_prob(X, mu, var)", desc: "Product of univariate Gaussian densities per row." },
      { sig: "select_threshold(yval, pval)", desc: "Best-F1 threshold over 1000 linspace candidates; anomaly iff p < eps." },
      { sig: "cofi_cost(Y, R, Theta, X)", desc: "0.5 * sum(R * (X@Theta.T - Y)**2); float." },
      { sig: "cofi_grad(Y, R, Theta, X)", desc: "(grad_Theta, grad_X); grad_Theta = E.T@X, grad_X = E@Theta with E = R*(X@Theta.T-Y)." }
    ],
    starter: `import numpy as np

def estimate_gaussian(X):
    """Return (mu, var) per feature (ddof=0)."""
    raise NotImplementedError

def gaussian_prob(X, mu, var):
    """Product of univariate Gaussian densities per row."""
    raise NotImplementedError

def select_threshold(yval, pval):
    """Best-F1 epsilon over np.linspace(min(pval), max(pval), 1000)."""
    raise NotImplementedError

def cofi_cost(Y, R, Theta, X):
    """0.5 * sum(R * (X @ Theta.T - Y)^2)."""
    raise NotImplementedError

def cofi_grad(Y, R, Theta, X):
    """Return (grad_Theta, grad_X)."""
    raise NotImplementedError
`,
    tests: `import numpy as np
import math
def t_estimate():
    X = np.array([[1.,10.],[2.,20.],[3.,30.]])
    mu, var = estimate_gaussian(X)
    assert approx(mu, [2,20]) and approx(var, [2/3, 200/3])
def t_prob():
    mu = np.array([0.]); var = np.array([1.])
    p = np.asarray(gaussian_prob(np.array([[0.],[1.]]), mu, var))
    assert approx(p, [1/math.sqrt(2*math.pi), math.exp(-0.5)/math.sqrt(2*math.pi)])
    mu2 = np.array([0.,0.]); var2 = np.array([1.,1.])
    p2 = np.asarray(gaussian_prob(np.array([[0.,0.]]), mu2, var2))
    assert approx(p2, [1/(2*math.pi)]), "independent features multiply"
def t_threshold():
    pval = np.array([0.9,0.8,0.7,0.05,0.02,0.01])
    yval = np.array([0,0,0,1,1,1])
    eps = select_threshold(yval, pval)
    pred = pval < eps
    assert pred[3:].all() and not pred[:3].any(), "perfect separation exists; the chosen eps must exploit it"
def t_cofi_cost():
    Y = np.array([[5.,0.],[0.,3.]]); R = np.array([[1.,0.],[0.,1.]])
    Theta = np.array([[1.,0.],[0.,1.]]); X = np.array([[2.,0.],[0.,1.]])
    err = X@Theta.T - Y
    expected = 0.5*float(np.sum(R*err**2))
    assert approx(cofi_cost(Y,R,Theta,X), expected)
    assert approx(cofi_cost(Y,R,Theta,X), 0.5*((2*1-5)**2 + (1*1-3)**2))
def t_cofi_grad():
    rng = np.random.default_rng(4)
    Y = rng.integers(1,6,(4,5)).astype(float); R = (rng.random((4,5))>0.3).astype(float)
    Theta = rng.normal(size=(5,2)); X = rng.normal(size=(4,2))
    gT, gX = cofi_grad(Y,R,Theta,X)
    h = 1e-6
    nT = np.zeros_like(Theta)
    for i in range(Theta.shape[0]):
        for j in range(Theta.shape[1]):
            o = Theta[i,j]
            Theta[i,j] = o+h; lp = cofi_cost(Y,R,Theta,X)
            Theta[i,j] = o-h; lm = cofi_cost(Y,R,Theta,X)
            Theta[i,j] = o; nT[i,j] = (lp-lm)/(2*h)
    nX = np.zeros_like(X)
    for i in range(X.shape[0]):
        for j in range(X.shape[1]):
            o = X[i,j]
            X[i,j] = o+h; lp = cofi_cost(Y,R,Theta,X)
            X[i,j] = o-h; lm = cofi_cost(Y,R,Theta,X)
            X[i,j] = o; nX[i,j] = (lp-lm)/(2*h)
    assert approx(gT, nT, tol=1e-5), "grad_Theta fails numerical check"
    assert approx(gX, nX, tol=1e-5), "grad_X fails numerical check"
TESTS = [
    ("Gaussian parameter estimation", 15, t_estimate),
    ("density: 1-D and product rule", 15, t_prob),
    ("F1 threshold selection", 25, t_threshold),
    ("cofi cost, hand-checked", 20, t_cofi_cost),
    ("cofi gradients vs numerical check", 25, t_cofi_grad),
]
`,
    hints: ["var = X.var(axis=0) (population). Density: prod over features of exp(-(x-mu)^2/(2var))/sqrt(2*pi*var).", "F1 = 2*prec*recall/(prec+recall); guard division by zero. Predict anomaly when pval < eps.", "E = R*(X@Theta.T - Y); grad_Theta = E.T@X; grad_X = E@Theta. The R mask zeroes unobserved entries."]
  }
  ,
  /* ================= Elective coding labs ================= */
  {
    id: "EL1", track: "elective", lesson: "cnn", title: "Convolution and pooling forward pass",
    skills: ["cross-correlation", "padding", "strides", "max pooling"],
    brief: [
      { h: "Why", html: "Computer Vision starts with the convolution layer: a small kernel slides over the image, computing a weighted sum at every position (deep learning frameworks actually compute cross-correlation). Padding controls the output size; pooling downsamples." },
      { h: "Task", html: "<b>conv2d(img, kernel, stride=1, pad=0)</b> zero-pads the image then slides the kernel with the given stride, returning the feature map (no kernel flip). <b>maxpool2d(img, size, stride)</b> takes the max over each size&times;size window. <b>relu(x)</b> is elementwise max(0,x). Output size floor((n + 2p - k)/s) + 1." }
    ],
    specs: [
      { sig: "conv2d(img, kernel, stride=1, pad=0)", desc: "2-D cross-correlation with zero padding and stride." },
      { sig: "maxpool2d(img, size, stride)", desc: "Non-overlapping or strided max pooling." },
      { sig: "relu(x)", desc: "Elementwise rectifier." }
    ],
    starter: `import numpy as np

def conv2d(img, kernel, stride=1, pad=0):
    """Cross-correlation with zero padding; output floor((n+2p-k)/s)+1."""
    raise NotImplementedError

def maxpool2d(img, size, stride):
    """Max over each size x size window."""
    raise NotImplementedError

def relu(x):
    """Elementwise max(0, x)."""
    raise NotImplementedError
`,
    tests: `import numpy as np
img = np.array([[1.,2.,3.],[4.,5.,6.],[7.,8.,9.]])
def t_identity():
    k = np.array([[1.]])
    assert approx(conv2d(img,k), img)
def t_edge_hand():
    k = np.array([[1.,0.],[-1.,0.]])
    out = np.asarray(conv2d(img,k))
    assert out.shape == (2,2)
    assert approx(out, [[1-4,2-5],[4-7,5-8]])
def t_pad_shape():
    k = np.ones((3,3))
    out = np.asarray(conv2d(img,k,pad=1))
    assert out.shape == (3,3), "same-size output with pad=1, k=3, stride=1"
    assert approx(out[0,0], 1+2+4+5), "corner sees only the 2x2 block"
def t_stride():
    k = np.ones((2,2))
    out = np.asarray(conv2d(img,k,stride=2))
    assert out.shape == (1,1)
    assert approx(out, [[1+2+4+5]])
def t_maxpool():
    out = np.asarray(maxpool2d(img,2,2))
    assert out.shape == (1,1) and approx(out, [[5.]])
    out2 = np.asarray(maxpool2d(np.arange(16.).reshape(4,4),2,2))
    assert approx(out2, [[5,7],[13,15]])
def t_relu():
    assert approx(relu(np.array([-2.,0.,3.])), [0,0,3])
TESTS = [
    ("identity kernel", 15, t_identity),
    ("edge kernel, hand-checked", 20, t_edge_hand),
    ("zero padding", 20, t_pad_shape),
    ("stride output size", 15, t_stride),
    ("max pooling", 15, t_maxpool),
    ("ReLU", 15, t_relu),
]
`,
    hints: ["np.pad(img, pad, mode='constant') adds the zero border.", "Loop over output positions (i,j); window = padded[i*s:i*s+k, j*s:j*s+k]; out[i,j] = (window*kernel).sum().", "out_size = (n + 2*pad - k)//stride + 1."]
  },
  {
    id: "EL2", track: "elective", lesson: "emb", title: "Word embeddings: similarity, analogy, skip-gram",
    skills: ["cosine similarity", "vector arithmetic", "negative sampling", "SGD"],
    brief: [
      { h: "Why", html: "NLP represents words as vectors so that geometry carries meaning. Skip-gram with negative sampling (SGNS) trains them: pull the center-context dot product up, push center-negative dot products down." },
      { h: "Task", html: "<b>cosine(u,v)</b> returns the cosine similarity (float). <b>analogy(a,b,c,E)</b> finds the word w maximising cosine(E[w], E[b]-E[a]+E[c]) over all words except a,b,c; E is a dict word->vector. <b>sgns_loss(u,v,negs)</b> = -log sigmoid(u&middot;v) - sum log sigmoid(-u&middot;n). <b>sgns_grad_u</b> is its gradient wrt u. <b>sgd_update(u,v,negs,lr)</b> updates u, v and each negative by their gradients (one step) and returns (u,v,negs)." }
    ],
    specs: [
      { sig: "cosine(u, v)", desc: "u.v / (||u|| ||v||); float." },
      { sig: "analogy(a, b, c, E)", desc: "Best word by cosine to E[b]-E[a]+E[c], excluding a,b,c." },
      { sig: "sgns_loss(u, v, negs)", desc: "-log s(u.v) - sum log s(-u.n); stable sigmoid; float." },
      { sig: "sgns_grad_u(u, v, negs)", desc: "Gradient of the loss wrt u: (s(u.v)-1)*v + sum s(u.n)*n." },
      { sig: "sgd_update(u, v, negs, lr)", desc: "One SGD step on u, v and every negative; return (u, v, negs)." }
    ],
    starter: `import numpy as np

def sigmoid(z):
    z = np.asarray(z, dtype=float)
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = 1.0/(1.0+np.exp(-z[pos]))
    ez = np.exp(z[~pos]); out[~pos] = ez/(1.0+ez)
    return out

def cosine(u, v):
    """Cosine similarity (float)."""
    raise NotImplementedError

def analogy(a, b, c, E):
    """argmax cosine(E[w], E[b]-E[a]+E[c]) excluding a, b, c."""
    raise NotImplementedError

def sgns_loss(u, v, negs):
    """-log s(u.v) - sum log s(-u.n)."""
    raise NotImplementedError

def sgns_grad_u(u, v, negs):
    """Gradient of sgns_loss wrt u."""
    raise NotImplementedError

def sgd_update(u, v, negs, lr):
    """One SGD step on u, v and each negative; return (u, v, negs)."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_cosine():
    assert approx(cosine([1,0],[1,0]), 1.0)
    assert approx(cosine([1,0],[0,1]), 0.0, tol=1e-9)
    assert approx(cosine([1,0],[-1,0]), -1.0)
def t_analogy():
    E = {"king":np.array([1.,0.]), "queen":np.array([1.,1.]),
         "man":np.array([0.,2.]), "woman":np.array([0.,3.]), "rock":np.array([-5.,-5.])}
    assert analogy("king","man","queen",E) == "woman", "king-man+queen should land nearest woman"
    w = analogy("man","king","woman",E)
    assert w == "queen", "king-man+woman should land nearest queen"
def t_loss_value():
    u = np.array([1.,0.]); v = np.array([1.,0.]); negs = [np.array([-1.,0.])]
    import math
    s = lambda z: 1/(1+math.exp(-z))
    expected = -math.log(s(1.)) - math.log(s(1.))
    assert approx(sgns_loss(u,v,negs), expected)
def t_grad_numeric():
    u = np.array([0.3,-0.7]); v = np.array([1.2,0.4]); negs = [np.array([-0.5,0.9]), np.array([0.2,-1.1])]
    g = np.asarray(sgns_grad_u(u,v,negs))
    num = np.zeros(2)
    for j in range(2):
        e = np.zeros(2); e[j] = 1e-6
        num[j] = (sgns_loss(u+e,v,negs)-sgns_loss(u-e,v,negs))/2e-6
    assert approx(g, num, tol=1e-5)
def t_sgd_decreases():
    rng = np.random.default_rng(1)
    u = rng.normal(size=4); v = rng.normal(size=4); negs = [rng.normal(size=4) for _ in range(3)]
    l0 = sgns_loss(u,v,negs)
    for _ in range(200):
        u,v,negs = sgd_update(u,v,negs,0.1)
    assert sgns_loss(u,v,negs) < l0 - 0.5, "SGD must drive the loss down"
TESTS = [
    ("cosine similarity", 10, t_cosine),
    ("vector analogy", 25, t_analogy),
    ("SGNS loss value", 15, t_loss_value),
    ("gradient vs numerical check", 25, t_grad_numeric),
    ("SGD reduces the loss", 25, t_sgd_decreases),
]
`,
    hints: ["cosine = dot/(norm*norm); guard zero norms.", "grad wrt v: (s(u.v)-1)*u; wrt each negative n: s(u.n)*u; wrt u: (s(u.v)-1)*v + sum s(u.n)*n.", "Subtract lr*grad from each vector; copy arrays so you do not mutate shared state."]
  }
  ,
  {
    id: "EL3", track: "elective", lesson: "mc", title: "Monte Carlo: pi, Metropolis-Hastings, importance sampling",
    skills: ["MC estimation", "MH acceptance", "self-normalised IS"],
    brief: [
      { h: "Why", html: "Monte Carlo Methods estimates expectations by sampling. Metropolis-Hastings builds a Markov chain whose stationary distribution is the target, using only an unnormalised log-density. Importance sampling reweights draws from a proposal." },
      { h: "Task", html: "<b>mc_pi(n,seed)</b> estimates pi from uniform points in the unit square. <b>mh_sample(logpdf,x0,n,step,seed)</b> runs random-walk MH: propose x' = x + N(0,step), accept with probability min(1, exp(logpdf(x')-logpdf(x))); return the chain of length n (including x0 as the first sample). <b>is_mean(f_samples, logw)</b> is the self-normalised importance estimate sum(w f)/sum(w) with w = exp(logw - max(logw))." }
    ],
    specs: [
      { sig: "mc_pi(n, seed)", desc: "Fraction of uniform [0,1)^2 points inside the quarter circle, times 4." },
      { sig: "mh_sample(logpdf, x0, n, step, seed)", desc: "Random-walk MH chain, length n, first element x0." },
      { sig: "is_mean(f_samples, logw)", desc: "Self-normalised importance-sampling mean; float." }
    ],
    starter: `import numpy as np

def mc_pi(n, seed):
    """Estimate pi with n uniform points in the unit square."""
    raise NotImplementedError

def mh_sample(logpdf, x0, n, step, seed):
    """Random-walk Metropolis-Hastings; return chain of length n starting at x0."""
    raise NotImplementedError

def is_mean(f_samples, logw):
    """Self-normalised importance sampling: sum(w*f)/sum(w), w = exp(logw - max)."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_pi():
    est = mc_pi(20000, 0)
    assert abs(est - np.pi) < 0.05, "20k seeded samples should land within 0.05 of pi (got %.4f)" % est
def t_mh_shape():
    lp = lambda x: -0.5*float(x[0]**2)
    chain = np.asarray(mh_sample(lp, np.array([0.]), 500, 1.0, 3))
    assert chain.shape == (500,1)
    assert approx(chain[0], [0.]), "first sample is x0"
def t_mh_normal():
    lp = lambda x: -0.5*float(x[0]**2)
    chain = np.asarray(mh_sample(lp, np.array([3.]), 6000, 1.0, 7))[1000:,0]
    assert abs(chain.mean()) < 0.15, "chain mean should be ~0 (got %.3f)" % chain.mean()
    assert abs(chain.std() - 1.0) < 0.15, "chain std should be ~1 (got %.3f)" % chain.std()
def t_mh_accepts():
    lp = lambda x: -0.5*float(x[0]**2)
    chain = np.asarray(mh_sample(lp, np.array([0.]), 2000, 1.0, 11))[:,0]
    moved = np.mean(chain[1:] != chain[:-1])
    assert 0.3 < moved < 0.95, "acceptance rate for step 1 on N(0,1) should be roughly 0.7 (got %.2f)" % moved
def t_is():
    f = np.array([1.,2.,3.]); logw = np.array([0.,0.,0.])
    assert approx(is_mean(f, logw), 2.0), "equal weights give the plain mean"
    logw2 = np.log(np.array([0.1,0.1,0.8]))
    assert approx(is_mean(f, logw2), (0.1*1+0.1*2+0.8*3)/1.0)
TESTS = [
    ("Monte Carlo pi", 20, t_pi),
    ("MH chain shape and start", 15, t_mh_shape),
    ("MH targets N(0,1)", 30, t_mh_normal),
    ("MH acceptance behaviour", 15, t_mh_accepts),
    ("self-normalised importance sampling", 20, t_is),
]
`,
    hints: ["rng = np.random.default_rng(seed); pts = rng.random((n,2)); pi ~ 4*mean((pts**2).sum(1) < 1).", "log acceptance = logpdf(x') - logpdf(x); accept if log(rng.random()) < min(0, logacc). On rejection, repeat the CURRENT state in the chain.", "Subtract max(logw) before exponentiating to avoid overflow."]
  },
  {
    id: "EL4", track: "elective", lesson: "rl", title: "Q-learning in a gridworld",
    skills: ["Bellman update", "epsilon-greedy", "tabular learning"],
    brief: [
      { h: "Why", html: "RL and Planning begins with the Bellman equation. Q-learning bootstraps: Q(s,a) moves toward r + gamma*max Q(s',a'). The gridworld below is provided complete — your job is the learner." },
      { h: "Task", html: "<b>q_update(Q,s,a,r,s2,done,alpha,gamma)</b> applies one Bellman update in place (target = r if done else r + gamma*max_a' Q[s2,a']). <b>epsilon_greedy(Q,s,eps,rng)</b> picks argmax with probability 1-eps else a uniform random action, using the passed Generator. <b>train_q(env,n_episodes,alpha,gamma,eps,seed)</b> runs episodes from env.reset() until done (cap 200 steps) and returns Q." }
    ],
    specs: [
      { sig: "q_update(Q, s, a, r, s2, done, alpha, gamma)", desc: "In-place TD(0) update of Q[s,a]." },
      { sig: "epsilon_greedy(Q, s, eps, rng)", desc: "Greedy action w.p. 1-eps, else uniform random (use rng)." },
      { sig: "train_q(env, n_episodes, alpha, gamma, eps, seed)", desc: "Train on env; return the Q table." }
    ],
    starter: `import numpy as np

class GridWorld:
    """n x n grid. Start (0,0), goal (n-1,n-1). Reward -1 per step, 0 at goal.
    Actions: 0=up, 1=right, 2=down, 3=left. Moves clamp at walls."""
    def __init__(self, n=3):
        self.n = n
        self.goal = (n-1, n-1)
    def reset(self):
        self.pos = (0, 0)
        return self.pos
    def step(self, a):
        r, c = self.pos
        dr, dc = [(-1,0),(0,1),(1,0),(0,-1)][a]
        self.pos = (min(self.n-1, max(0, r+dr)), min(self.n-1, max(0, c+dc)))
        done = self.pos == self.goal
        return self.pos, (0.0 if done else -1.0), done

def q_update(Q, s, a, r, s2, done, alpha, gamma):
    """One Bellman update, in place."""
    raise NotImplementedError

def epsilon_greedy(Q, s, eps, rng):
    """eps-greedy action selection using the passed np.random.Generator."""
    raise NotImplementedError

def train_q(env, n_episodes, alpha, gamma, eps, seed):
    """Run n_episodes episodes (max 200 steps each); return Q."""
    raise NotImplementedError
`,
    tests: `import numpy as np
def t_update_hand():
    Q = np.zeros((4,4)); Q[2,1] = 5.0
    q_update(Q, 0, 1, -1.0, 2, False, 0.5, 0.9)
    assert approx(Q[0,1], 0.5*(-1.0 + 0.9*5.0)), "Q <- Q + alpha*(r + gamma*max Q(s') - Q)"
def t_update_terminal():
    Q = np.zeros((4,4)); Q[3,:] = 100.0
    q_update(Q, 0, 1, 0.0, 3, True, 0.5, 0.9)
    assert approx(Q[0,1], 0.0), "terminal target is r only, no bootstrap"
def t_greedy():
    Q = np.zeros((2,4)); Q[0,2] = 1.0
    rng = np.random.default_rng(0)
    assert epsilon_greedy(Q, 0, 0.0, rng) == 2
    acts = [epsilon_greedy(Q, 0, 1.0, rng) for _ in range(200)]
    assert len(set(acts)) > 1, "eps=1 must explore all actions"
def t_learns_optimal():
    env = GridWorld(3)
    Q = train_q(env, 500, 0.5, 0.9, 0.1, 42)
    s = env.reset(); steps = 0; done = False
    while not done and steps < 20:
        a = int(np.argmax(Q[s]))
        s, r, done = env.step(a)
        steps += 1
    assert done, "greedy policy must reach the goal"
    assert steps == 4, "optimal path in a 3x3 grid is 4 moves (got %d)" % steps
def t_values_sane():
    env = GridWorld(3)
    Q = train_q(env, 500, 0.5, 0.9, 0.1, 42)
    assert np.all(np.isfinite(Q))
    assert Q[(0,0)].max() < 0, "every step costs -1, so start values are negative"
TESTS = [
    ("Bellman update, hand-checked", 25, t_update_hand),
    ("terminal-state target", 15, t_update_terminal),
    ("epsilon-greedy behaviour", 15, t_greedy),
    ("learns the optimal 4-step path", 30, t_learns_optimal),
    ("value sanity", 15, t_values_sane),
]
`,
    hints: ["target = r if done else r + gamma*np.max(Q[s2]). NumPy gotcha: with a tuple state s, Q[s, a] does NOT flatten to three indices - use Q[s + (a,)] or Q[s][a].", "if rng.random() < eps: return int(rng.integers(4)) else int(np.argmax(Q[s])).", "Each episode: s = env.reset(); loop a = epsilon_greedy(...); s2,r,done = env.step(a); q_update(...); s = s2."]
  }
  ,
  {
    id: "EL5", track: "elective", lesson: "ch6", title: "HMMs: forward algorithm and Viterbi",
    skills: ["sum-product", "log-space recursion", "max-product", "decoding"],
    brief: [
      { h: "Why", html: "Probabilistic Modelling and Reasoning's core machinery: the forward algorithm marginalises hidden states with sum-product; Viterbi finds the single best path with max-product. Both are dynamic programs over the same trellis." },
      { h: "Task", html: "States 0..K-1, observations 0..M-1. A[i,j] = P(next=j | now=i); B[i,o] = P(obs=o | state=i); pi = initial distribution. <b>forward_log(obs,A,B,pi)</b> returns log P(obs) using the scaling trick (normalise alpha each step, accumulate log scale). <b>viterbi(obs,A,B,pi)</b> returns (path, logprob) with path a list of state indices; use log-space max-product with backpointers." }
    ],
    specs: [
      { sig: "forward_log(obs, A, B, pi)", desc: "log P(observations) via scaled forward recursion; float." },
      { sig: "viterbi(obs, A, B, pi)", desc: "(best_path, log_probability); path is a list of ints." }
    ],
    starter: `import numpy as np

def forward_log(obs, A, B, pi):
    """log P(obs) with the scaled forward algorithm."""
    raise NotImplementedError

def viterbi(obs, A, B, pi):
    """(best_path, logprob) via log-space max-product with backpointers."""
    raise NotImplementedError
`,
    tests: `import numpy as np
import itertools, math
A = np.array([[0.7,0.3],[0.3,0.7]])
B = np.array([[0.9,0.1],[0.2,0.8]])
pi = np.array([0.5,0.5])
obs = [0,0,0]
def t_forward_hand():
    alpha = pi * B[:,obs[0]]
    ll = 0.0
    for o in obs[1:]:
        alpha = (alpha @ A) * B[:,o]
        s = alpha.sum(); ll += math.log(s); alpha = alpha / s
    ll += math.log(alpha.sum())
    assert approx(forward_log(obs,A,B,pi), ll, tol=1e-9)
def t_forward_bruteforce():
    total = 0.0
    for path in itertools.product(range(2), repeat=3):
        p = pi[path[0]] * B[path[0],obs[0]]
        for t in range(1,3):
            p *= A[path[t-1],path[t]] * B[path[t],obs[t]]
        total += p
    assert approx(forward_log(obs,A,B,pi), math.log(total), tol=1e-9)
def t_viterbi_bruteforce():
    best, bp = -1e18, None
    for path in itertools.product(range(2), repeat=3):
        lp = math.log(pi[path[0]]) + math.log(B[path[0],obs[0]])
        for t in range(1,3):
            lp += math.log(A[path[t-1],path[t]]) + math.log(B[path[t],obs[t]])
        if lp > best: best, bp = lp, list(path)
    path, lp = viterbi(obs,A,B,pi)
    assert list(path) == bp, "Viterbi must return the exact MAP path"
    assert approx(lp, best, tol=1e-9)
def t_viterbi_dominant():
    A2 = np.array([[0.99,0.01],[0.01,0.99]])
    B2 = np.array([[0.99,0.01],[0.01,0.99]])
    path, lp = viterbi([0,0,0,0], A2, B2, np.array([0.9,0.1]))
    assert list(path) == [0,0,0,0], "strongly persistent chain stays in state 0"
    assert lp <= forward_log([0,0,0,0],A2,B2,np.array([0.9,0.1])) + 1e-9, "MAP path prob <= total prob"
def t_lengths():
    path, lp = viterbi(obs,A,B,pi)
    assert len(path) == 3 and np.isfinite(lp)
TESTS = [
    ("forward vs scaled recursion", 25, t_forward_hand),
    ("forward vs brute-force sum", 20, t_forward_bruteforce),
    ("Viterbi vs brute-force MAP", 25, t_viterbi_bruteforce),
    ("persistent-chain decoding + bound", 15, t_viterbi_dominant),
    ("output shapes", 15, t_lengths),
]
`,
    hints: ["Forward: alpha = pi*B[:,obs[0]]; each step alpha = (alpha@A)*B[:,o]; scale by sum, add log(sum) to ll; finish with log(alpha.sum()).", "Viterbi: delta = log(pi)+log(B[:,obs[0]]); delta_new[j] = max_i(delta[i]+log A[i,j]) + log B[j,o]; store argmax backpointers.", "Recover the path by following backpointers from argmax(delta) at the last step, then reverse."]
  }
];