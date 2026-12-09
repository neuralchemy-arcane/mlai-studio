/* Reference solutions for the coding assignments. Used by the Node verification harness
   and revealed in the UI only after the learner passes the assignment. Original code. */
window.MLAI = window.MLAI || {};
MLAI.solutions = {
CA1: `import numpy as np

def dot(u, v):
    return float(np.dot(u, v))

def norm(u):
    return float(np.linalg.norm(u))

def proj(u, v):
    u = np.asarray(u, float); v = np.asarray(v, float)
    d = float(np.dot(v, v))
    if d == 0:
        raise ValueError("cannot project onto the zero vector")
    return (np.dot(u, v) / d) * v

def matvec(A, x):
    return np.asarray(A, float) @ np.asarray(x, float)

def rank_nullity(A):
    A = np.asarray(A, float)
    r = int(np.linalg.matrix_rank(A))
    return (r, A.shape[1] - r)
`,
CA2: `import numpy as np

def eig_sorted(A):
    return np.sort(np.linalg.eigvalsh(np.asarray(A, float)))[::-1]

def cholesky(A):
    A = np.asarray(A, float); n = A.shape[0]
    L = np.zeros((n, n))
    for j in range(n):
        s = A[j, j] - np.sum(L[j, :j] ** 2)
        if s <= 0:
            raise ValueError("matrix is not positive definite")
        L[j, j] = np.sqrt(s)
        for i in range(j + 1, n):
            L[i, j] = (A[i, j] - L[i, :j] @ L[j, :j]) / L[j, j]
    return L

def grad_quadratic(A, x):
    A = np.asarray(A, float); x = np.asarray(x, float)
    return (A + A.T) @ x

def num_jacobian(f, x, h=1e-5):
    x = np.asarray(x, float); n = x.size
    m = np.asarray(f(x), float).size
    J = np.zeros((m, n))
    for j in range(n):
        e = np.zeros(n); e[j] = h
        J[:, j] = (np.asarray(f(x + e), float) - np.asarray(f(x - e), float)) / (2 * h)
    return J

def num_hessian(f, x, h=1e-4):
    x = np.asarray(x, float); n = x.size
    H = np.zeros((n, n))
    for i in range(n):
        ei = np.zeros(n); ei[i] = h
        H[i, i] = (f(x + ei) - 2 * f(x) + f(x - ei)) / h ** 2
        for j in range(i + 1, n):
            ej = np.zeros(n); ej[j] = h
            v = (f(x + ei + ej) - f(x + ei - ej) - f(x - ei + ej) + f(x - ei - ej)) / (4 * h ** 2)
            H[i, j] = H[j, i] = v
    return H
`,
CA3: `import numpy as np

def normalize(p):
    p = np.asarray(p, float); s = p.sum()
    if s <= 0:
        raise ValueError("cannot normalise a zero vector")
    return p / s

def entropy(p):
    p = np.asarray(p, float); p = p[p > 0]
    return float(-np.sum(p * np.log2(p)))

def kl(p, q):
    p = np.asarray(p, float); q = np.asarray(q, float)
    m = p > 0
    return float(np.sum(p[m] * np.log2(p[m] / q[m])))

def gd(f, grad, x0, lr, n_steps):
    x = np.asarray(x0, float).copy()
    traj = [x.copy()]
    for _ in range(n_steps):
        x = x - lr * np.asarray(grad(x), float)
        traj.append(x.copy())
    return np.array(traj)
`,
CA4: `import numpy as np

def add_bias(X):
    X = np.asarray(X, float)
    return np.column_stack([np.ones(X.shape[0]), X])

def ols(X, y):
    X = np.asarray(X, float); y = np.asarray(y, float)
    return np.linalg.pinv(X.T @ X) @ X.T @ y

def ridge(X, y, lam):
    X = np.asarray(X, float); y = np.asarray(y, float)
    R = np.eye(X.shape[1]); R[0, 0] = 0.0
    return np.linalg.solve(X.T @ X + lam * R, X.T @ y)

def mse(yhat, y):
    yhat = np.asarray(yhat, float); y = np.asarray(y, float)
    return float(np.mean((yhat - y) ** 2))

def r2(yhat, y):
    y = np.asarray(y, float); yhat = np.asarray(yhat, float)
    ss_res = np.sum((y - yhat) ** 2)
    ss_tot = np.sum((y - y.mean()) ** 2)
    return float(1 - ss_res / ss_tot)
`,
CA5: `import numpy as np

def pca(X, k):
    X = np.asarray(X, float)
    mu = X.mean(axis=0)
    Xc = X - mu
    U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
    components = Vt[:k]
    Z = Xc @ components.T
    evr = S[:k] ** 2 / np.sum(S ** 2)
    return Z, components, evr

def kmeans(X, k, n_iters, seed):
    X = np.asarray(X, float)
    rng = np.random.default_rng(seed)
    C = X[rng.choice(len(X), k, replace=False)].copy()
    idx = np.zeros(len(X), dtype=int)
    for _ in range(n_iters):
        d = ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2)
        idx = d.argmin(axis=1)
        for j in range(k):
            pts = X[idx == j]
            if len(pts):
                C[j] = pts.mean(axis=0)
    return idx, C

def em_responsibilities(X, means, variances, weights):
    X = np.asarray(X, float); means = np.asarray(means, float)
    variances = np.asarray(variances, float); weights = np.asarray(weights, float)
    n, k, d = len(X), len(means), X.shape[1]
    logp = np.zeros((n, k))
    for j in range(k):
        d2 = ((X - means[j]) ** 2).sum(axis=1)
        logp[:, j] = (np.log(weights[j]) - 0.5 * d * np.log(2 * np.pi * variances[j])
                      - d2 / (2 * variances[j]))
    logp -= logp.max(axis=1, keepdims=True)
    R = np.exp(logp)
    return R / R.sum(axis=1, keepdims=True)

def hinge(w, b, X, y):
    X = np.asarray(X, float); y = np.asarray(y, float); w = np.asarray(w, float)
    return float(np.mean(np.maximum(0.0, 1.0 - y * (X @ w + b))))
`
,
ML1: `import numpy as np

def compute_cost(X, y, theta):
    X = np.asarray(X, float); y = np.asarray(y, float); theta = np.asarray(theta, float)
    err = X @ theta - y
    return float(err @ err / (2 * len(y)))

def gradient_step(X, y, theta, alpha):
    X = np.asarray(X, float); y = np.asarray(y, float); theta = np.asarray(theta, float)
    grad = X.T @ (X @ theta - y) / len(y)
    return theta - alpha * grad

def gradient_descent(X, y, theta, alpha, n_iters):
    theta = np.asarray(theta, float).copy()
    history = [compute_cost(X, y, theta)]
    for _ in range(n_iters):
        theta = gradient_step(X, y, theta, alpha)
        history.append(compute_cost(X, y, theta))
    return theta, history
`,
ML2: `import numpy as np

def feature_normalize(X):
    X = np.asarray(X, float)
    mu = X.mean(axis=0)
    sigma = X.std(axis=0)
    sigma = np.where(sigma == 0, 1.0, sigma)
    return (X - mu) / sigma, mu, sigma

def normal_eq(X, y):
    X = np.asarray(X, float); y = np.asarray(y, float)
    return np.linalg.pinv(X.T @ X) @ X.T @ y

def predict(X, theta):
    X = np.asarray(X, float); theta = np.asarray(theta, float)
    Xb = np.column_stack([np.ones(len(X)), X])
    return Xb @ theta

def fit_predict_pipeline(Xtrain, ytrain, Xnew):
    Xn, mu, sigma = feature_normalize(Xtrain)
    Xb = np.column_stack([np.ones(len(Xn)), Xn])
    theta = normal_eq(Xb, ytrain)
    Xnew_n = (np.asarray(Xnew, float) - mu) / sigma
    return predict(Xnew_n, theta)
`,
ML3: `import numpy as np

def sigmoid(z):
    z = np.asarray(z, float)
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out

def logreg_cost(X, y, theta):
    X = np.asarray(X, float); y = np.asarray(y, float); theta = np.asarray(theta, float)
    p = np.clip(sigmoid(X @ theta), 1e-12, 1 - 1e-12)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

def logreg_grad(X, y, theta):
    X = np.asarray(X, float); y = np.asarray(y, float); theta = np.asarray(theta, float)
    return X.T @ (sigmoid(X @ theta) - y) / len(y)

def logreg_cost_reg(X, y, theta, lam):
    theta = np.asarray(theta, float)
    return logreg_cost(X, y, theta) + lam / (2 * len(y)) * float(np.sum(theta[1:] ** 2))

def predict(X, theta):
    X = np.asarray(X, float); theta = np.asarray(theta, float)
    return (sigmoid(X @ theta) >= 0.5).astype(int)
`,
ML4: `import numpy as np

def one_hot(y, K):
    return np.eye(K)[np.asarray(y, dtype=int)]

def softmax(Z):
    Z = np.asarray(Z, float)
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

def forward(X, W1, b1, W2, b2):
    X = np.asarray(X, float)
    H = 1.0 / (1.0 + np.exp(-(X @ W1 + b1)))
    P = softmax(H @ W2 + b2)
    return H, P

def predict_label(P):
    return np.asarray(P).argmax(axis=1)

def accuracy(P, y):
    return float(np.mean(predict_label(P) == np.asarray(y)))
`
,
ML5: `import numpy as np

def sigmoid(z):
    z = np.asarray(z, float)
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
    s = sigmoid(z)
    return s * (1 - s)

def backprop(X, y, W1, b1, W2, b2):
    X = np.asarray(X, float)
    m = len(X)
    K = W2.shape[1]
    H = sigmoid(X @ W1 + b1)
    P = softmax(H @ W2 + b2)
    Y = np.eye(K)[np.asarray(y, dtype=int)]
    dZ2 = (P - Y) / m
    dW2 = H.T @ dZ2
    db2 = dZ2.sum(axis=0)
    dH = dZ2 @ W2.T
    dZ1 = dH * H * (1 - H)
    dW1 = X.T @ dZ1
    db1 = dZ1.sum(axis=0)
    return {"dW1": dW1, "db1": db1, "dW2": dW2, "db2": db2}

def train_step(X, y, W1, b1, W2, b2, lr):
    g = backprop(X, y, W1, b1, W2, b2)
    return (W1 - lr * g["dW1"], b1 - lr * g["db1"],
            W2 - lr * g["dW2"], b2 - lr * g["db2"])
`,
ML6: `import numpy as np

def train_val_test_split(X, y, seed, fracs=(0.6, 0.2, 0.2)):
    X = np.asarray(X); y = np.asarray(y)
    n = len(y)
    perm = np.random.default_rng(seed).permutation(n)
    a = int(fracs[0] * n); b = int((fracs[0] + fracs[1]) * n)
    i1, i2, i3 = perm[:a], perm[a:b], perm[b:]
    return X[i1], y[i1], X[i2], y[i2], X[i3], y[i3]

def poly_features(x, d):
    x = np.asarray(x, float)
    return np.column_stack([x ** k for k in range(1, d + 1)])

def fit_poly(x, y, d, lam):
    x = np.asarray(x, float); y = np.asarray(y, float)
    D = np.column_stack([np.ones(len(x)), poly_features(x, d)])
    R = np.eye(D.shape[1]); R[0, 0] = 0.0
    return np.linalg.solve(D.T @ D + lam * R, D.T @ y)

def learning_curves(x, y, max_deg, lam, seed):
    Xtr, ytr, Xva, yva, _, _ = train_val_test_split(x, y, seed)
    tr, va = [], []
    for d in range(1, max_deg + 1):
        th = fit_poly(Xtr, ytr, d, lam)
        Dtr = np.column_stack([np.ones(len(Xtr)), poly_features(Xtr, d)])
        Dva = np.column_stack([np.ones(len(Xva)), poly_features(Xva, d)])
        tr.append(float(np.mean((Dtr @ th - ytr) ** 2)))
        va.append(float(np.mean((Dva @ th - yva) ** 2)))
    return tr, va

def choose_degree(x, y, max_deg, lam, seed):
    _, va = learning_curves(x, y, max_deg, lam, seed)
    return int(np.argmin(va)) + 1
`,
ML7: `import numpy as np

def find_closest_centroids(X, C):
    X = np.asarray(X, float); C = np.asarray(C, float)
    d = ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2)
    return d.argmin(axis=1)

def compute_centroids(X, idx, k, C):
    X = np.asarray(X, float); idx = np.asarray(idx); C = np.asarray(C, float).copy()
    for j in range(k):
        pts = X[idx == j]
        if len(pts):
            C[j] = pts.mean(axis=0)
    return C

def run_kmeans(X, C0, n_iters):
    C = np.asarray(C0, float).copy()
    idx = None
    for _ in range(n_iters):
        idx = find_closest_centroids(X, C)
        C = compute_centroids(X, idx, len(C), C)
    return C, idx

def pca_project(X, k):
    X = np.asarray(X, float)
    mu = X.mean(axis=0)
    Xc = X - mu
    U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
    components = Vt[:k]
    return Xc @ components.T, components, mu

def pca_recover(Z, components, mu):
    return np.asarray(Z, float) @ np.asarray(components, float) + np.asarray(mu, float)
`,
ML8: `import numpy as np

def estimate_gaussian(X):
    X = np.asarray(X, float)
    return X.mean(axis=0), X.var(axis=0)

def gaussian_prob(X, mu, var):
    X = np.asarray(X, float); mu = np.asarray(mu, float)
    var = np.maximum(np.asarray(var, float), 1e-12)
    d = np.exp(-((X - mu) ** 2) / (2 * var)) / np.sqrt(2 * np.pi * var)
    return d.prod(axis=1)

def select_threshold(yval, pval):
    yval = np.asarray(yval); pval = np.asarray(pval, float)
    best_f1, best_eps = -1.0, float(pval.min())
    for eps in np.linspace(pval.min(), pval.max(), 1000):
        pred = pval < eps
        tp = float(np.sum(pred & (yval == 1)))
        fp = float(np.sum(pred & (yval == 0)))
        fn = float(np.sum(~pred & (yval == 1)))
        if tp + fp == 0 or tp + fn == 0:
            continue
        prec = tp / (tp + fp); rec = tp / (tp + fn)
        f1 = 2 * prec * rec / (prec + rec)
        if f1 > best_f1:
            best_f1, best_eps = f1, float(eps)
    return best_eps

def cofi_cost(Y, R, Theta, X):
    Y = np.asarray(Y, float); R = np.asarray(R, float)
    E = R * (np.asarray(X, float) @ np.asarray(Theta, float).T - Y)
    return float(0.5 * np.sum(E ** 2))

def cofi_grad(Y, R, Theta, X):
    Y = np.asarray(Y, float); R = np.asarray(R, float)
    Theta = np.asarray(Theta, float); X = np.asarray(X, float)
    E = R * (X @ Theta.T - Y)
    return E.T @ X, E @ Theta
`
,
EL1: `import numpy as np

def conv2d(img, kernel, stride=1, pad=0):
    img = np.asarray(img, float); kernel = np.asarray(kernel, float)
    if pad:
        img = np.pad(img, pad, mode="constant")
    n, m = img.shape
    kh, kw = kernel.shape
    oh = (n - kh) // stride + 1
    ow = (m - kw) // stride + 1
    out = np.zeros((oh, ow))
    for i in range(oh):
        for j in range(ow):
            win = img[i*stride:i*stride+kh, j*stride:j*stride+kw]
            out[i, j] = np.sum(win * kernel)
    return out

def maxpool2d(img, size, stride):
    img = np.asarray(img, float)
    n, m = img.shape
    oh = (n - size) // stride + 1
    ow = (m - size) // stride + 1
    out = np.zeros((oh, ow))
    for i in range(oh):
        for j in range(ow):
            out[i, j] = img[i*stride:i*stride+size, j*stride:j*stride+size].max()
    return out

def relu(x):
    return np.maximum(0, np.asarray(x, float))
`,
EL2: `import numpy as np

def sigmoid(z):
    z = np.asarray(z, float)
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out

def cosine(u, v):
    u = np.asarray(u, float); v = np.asarray(v, float)
    nu = np.linalg.norm(u); nv = np.linalg.norm(v)
    if nu == 0 or nv == 0:
        return 0.0
    return float(u @ v / (nu * nv))

def analogy(a, b, c, E):
    target = np.asarray(E[b], float) - np.asarray(E[a], float) + np.asarray(E[c], float)
    best, bw = None, -2.0
    for w, vec in E.items():
        if w in (a, b, c):
            continue
        s = cosine(vec, target)
        if s > bw:
            best, bw = w, s
    return best

def sgns_loss(u, v, negs):
    u = np.asarray(u, float); v = np.asarray(v, float)
    loss = -np.log(np.clip(sigmoid(u @ v), 1e-12, 1.0))
    for n in negs:
        loss -= np.log(np.clip(sigmoid(-(u @ np.asarray(n, float))), 1e-12, 1.0))
    return float(loss)

def sgns_grad_u(u, v, negs):
    u = np.asarray(u, float); v = np.asarray(v, float)
    g = (sigmoid(u @ v) - 1.0) * v
    for n in negs:
        n = np.asarray(n, float)
        g = g + sigmoid(u @ n) * n
    return g

def sgd_update(u, v, negs, lr):
    u = np.asarray(u, float).copy(); v = np.asarray(v, float).copy()
    negs = [np.asarray(n, float).copy() for n in negs]
    suv = sigmoid(u @ v)
    gu = (suv - 1.0) * v
    gv = (suv - 1.0) * u
    gnegs = []
    for n in negs:
        s = sigmoid(u @ n)
        gu = gu + s * n
        gnegs.append(s * u)
    u -= lr * gu
    v -= lr * gv
    for n, gn in zip(negs, gnegs):
        n -= lr * gn
    return u, v, negs
`,
EL3: `import numpy as np

def mc_pi(n, seed):
    rng = np.random.default_rng(seed)
    pts = rng.random((n, 2))
    return float(4.0 * np.mean((pts ** 2).sum(axis=1) < 1.0))

def mh_sample(logpdf, x0, n, step, seed):
    rng = np.random.default_rng(seed)
    x = np.asarray(x0, float).copy()
    lp = logpdf(x)
    chain = [x.copy()]
    for _ in range(n - 1):
        prop = x + rng.normal(0.0, step, size=x.shape)
        lpp = logpdf(prop)
        if np.log(rng.random()) < min(0.0, lpp - lp):
            x, lp = prop, lpp
        chain.append(x.copy())
    return np.array(chain)

def is_mean(f_samples, logw):
    f = np.asarray(f_samples, float); logw = np.asarray(logw, float)
    w = np.exp(logw - logw.max())
    return float(np.sum(w * f) / np.sum(w))
`,
EL4: `import numpy as np

class GridWorld:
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
    target = r if done else r + gamma * np.max(Q[s2])
    idx = s + (a,) if isinstance(s, tuple) else (s, a)
    Q[idx] += alpha * (target - Q[idx])

def epsilon_greedy(Q, s, eps, rng):
    if rng.random() < eps:
        return int(rng.integers(Q.shape[-1]))
    return int(np.argmax(Q[s]))

def train_q(env, n_episodes, alpha, gamma, eps, seed):
    rng = np.random.default_rng(seed)
    Q = np.zeros((env.n, env.n, 4))
    for _ in range(n_episodes):
        s = env.reset()
        for _ in range(200):
            a = epsilon_greedy(Q, s, eps, rng)
            s2, r, done = env.step(a)
            q_update(Q, s, a, r, s2, done, alpha, gamma)
            s = s2
            if done:
                break
    return Q
`,
EL5: `import numpy as np

def forward_log(obs, A, B, pi):
    A = np.asarray(A, float); B = np.asarray(B, float); pi = np.asarray(pi, float)
    alpha = pi * B[:, obs[0]]
    ll = 0.0
    for o in obs[1:]:
        alpha = (alpha @ A) * B[:, o]
        s = alpha.sum()
        ll += np.log(s)
        alpha = alpha / s
    return float(ll + np.log(alpha.sum()))

def viterbi(obs, A, B, pi):
    A = np.asarray(A, float); B = np.asarray(B, float); pi = np.asarray(pi, float)
    logA = np.log(A); logB = np.log(B); logpi = np.log(pi)
    T = len(obs); K = len(pi)
    delta = logpi + logB[:, obs[0]]
    psi = np.zeros((T, K), dtype=int)
    for t in range(1, T):
        scores = delta[:, None] + logA
        psi[t] = scores.argmax(axis=0)
        delta = scores.max(axis=0) + logB[:, obs[t]]
    path = [int(delta.argmax())]
    for t in range(T - 1, 0, -1):
        path.append(int(psi[t, path[-1]]))
    path.reverse()
    return path, float(delta.max())
`
};