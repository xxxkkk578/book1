# 连续映射的开集、闭集原像判据

作业编号：4-3
来源：2026-10-28 作业三 · 引理 5.1、推论 5.2（讲义引理 5.2.1、推论 5.2.2，p.98）
考点：第 4 题，兼及第 2、6 题

## 题目

**引理 5.1。** 设 $(X,d)$、$(Y,\widetilde d)$ 是度量空间，$f:X\to Y$ 是映射。证明 $f$ 连续当且仅当对 $Y$ 中每个开集 $B$，$f^{-1}(B)$ 都是 $X$ 中的开集。

**推论 5.2。** 在相同条件下，证明 $f$ 连续当且仅当对 $Y$ 中每个闭集 $F$，$f^{-1}(F)$ 都是 $X$ 中的闭集。

## 解答

### 开集判据

**由连续推出开集的原像开。** 设 $f$ 连续，$B$ 是 $Y$ 中的开集。若 $f^{-1}(B)=\varnothing$，结论成立。否则任取 $x_0\in f^{-1}(B)$，则 $f(x_0)\in B$。由 $B$ 开，可取 $\varepsilon>0$ 使 $B_Y(f(x_0),\varepsilon)\subseteq B$。由 $f$ 在 $x_0$ 连续，可取 $\delta>0$ 使

$$
d(x,x_0)<\delta\ \Longrightarrow\
\widetilde d\bigl(f(x),f(x_0)\bigr)<\varepsilon.
$$

于是 $B_X(x_0,\delta)\subseteq f^{-1}(B)$，所以原像的每一点都是其内点，$f^{-1}(B)$ 开。

**由开集的原像开推出连续。** 任取 $x_0\in X$ 和 $\varepsilon>0$。开球 $V=B_Y(f(x_0),\varepsilon)$ 是 $Y$ 中的开集，故 $f^{-1}(V)$ 开。又因为 $x_0\in f^{-1}(V)$，存在 $\delta>0$ 使 $B_X(x_0,\delta)\subseteq f^{-1}(V)$。这样，$d(x,x_0)<\delta$ 就推出 $f(x)\in V$，即 $\widetilde d(f(x),f(x_0))<\varepsilon$。这证明了 $f$ 在任意 $x_0$ 处连续。

### 闭集判据

对任意 $S\subseteq Y$，点 $x$ 属于 $f^{-1}(Y\setminus S)$ 等价于 $f(x)\notin S$，也就等价于 $x\notin f^{-1}(S)$。因此

$$
f^{-1}(Y\setminus S)=X\setminus f^{-1}(S).
$$

若 $f$ 连续，且 $F$ 在 $Y$ 中闭，则 $Y\setminus F$ 开。由开集判据，$X\setminus f^{-1}(F)$ 开，故 $f^{-1}(F)$ 闭。

反之，若每个闭集的原像都闭，则对任意开集 $B\subseteq Y$，因 $Y\setminus B$ 闭，$X\setminus f^{-1}(B)$ 也闭。所以 $f^{-1}(B)$ 开，再用开集判据可知 $f$ 连续。

## 数学依据

### 1. **原像的定义与取补恒等式**（讲义定义 2.1.5，p.31；取补恒等式由定义推出）

若 $f:X\to Y$ 且 $S\subseteq Y$，则

$$
f^{-1}(S)=\{x\in X:f(x)\in S\},\qquad
f^{-1}(Y\setminus S)=X\setminus f^{-1}(S).
$$

原像 $f^{-1}(S)$ 对任意映射 $f$ 都有定义。

### 2. **开球、内点与开集的定义**（讲义定义 5.2.1–5.2.2，p.94）

开球 $B_X(x,r)=\{z\in X:d(z,x)<r\}$。若存在 $r>0$ 使 $B_X(x,r)\subseteq A$，则 $x$ 是 $A$ 的内点。若 $A$ 的每一点都是内点，则 $A$ 是开集，空集也满足这一条件。开球本身是开集，因为对任意 $z\in B_X(x,r)$，三角不等式给出 $B_X(z,r-d(z,x))\subseteq B_X(x,r)$。

### 3. **度量空间中连续性的定义**（讲义定义 5.2.7，p.97）

$f$ 在 $x_0$ 处连续，指对任意 $\varepsilon>0$，存在 $\delta>0$，使对所有 $x\in X$，一旦 $d(x,x_0)<\delta$，便有 $\widetilde d(f(x),f(x_0))<\varepsilon$。$f$ 在 $X$ 的每一点都连续时，称 $f$ 在 $X$ 上连续。

### 4. **闭集的补集判据**（讲义注 5.2.4，p.95）

在度量空间 $X$ 中，$A\subseteq X$ 是闭集，当且仅当 $X\setminus A$ 是开集。取补时须明确所在的空间。

### 5. **连续映射的开集原像判据**（讲义引理 5.2.1，p.98）

度量空间之间的映射 $f:X\to Y$ 连续，当且仅当 $Y$ 中每个开集在 $f$ 下的原像都是 $X$ 中的开集。本题先证明它，再用于闭集判据的两个方向。
