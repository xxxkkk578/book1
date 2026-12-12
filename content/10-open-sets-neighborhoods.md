# 用邻域刻画开集

作业编号：5-4
来源：2026-11-11 作业四 · 定理 6.2（讲义定理 6.2.1，p.117）
考点：第 1 题②、第 4 题，兼及第 2 题

## 题目

设 $(X,\tau)$ 为拓扑空间，$U\subseteq X$，$\mathcal N(x)$ 为点 $x$ 的邻域系。证明

$$
U\in\tau\quad\Longleftrightarrow\quad
\bigl(\forall\, x\in U,\ U\in\mathcal N(x)\bigr).
$$

## 解答

**必要性。** 若 $U\in\tau$，任取 $x\in U$。在邻域定义中，把包含 $x$ 且含于 $U$ 的开集取为 $U$ 本身，便有 $U\in\mathcal N(x)$。

**充分性。** 假设对每个 $x\in U$ 都有 $U\in\mathcal N(x)$。由邻域定义，每个 $x\in U$ 都至少属于一个包含在 $U$ 中的开集。因此

$$
U=\bigcup\{V\in\tau:V\subseteq U\}.
$$

等式右边的每个 $V$ 都含于 $U$，所以右边含于左边。反过来，任意 $x\in U$ 都属于右边至少一个开集，故左边也含于右边。拓扑对任意并封闭，故 $U\in\tau$。当 $U=\varnothing$ 时，右侧条件自动成立，而 $\varnothing$ 由拓扑公理属于 $\tau$。

## 数学依据

### 1. **拓扑与开集的定义**（讲义定义 6.2.1，p.116）

设 $X$ 是非空集合。若子集族 $\tau\subseteq\mathcal P(X)$ 满足以下三条公理，则称 $\tau$ 是 $X$ 上的拓扑，$(X,\tau)$ 是拓扑空间，$\tau$ 的元素称为开集。

1. $\varnothing,X\in\tau$。
2. 若 $V,W\in\tau$，则 $V\cap W\in\tau$。
3. 对任意 $\mathcal V\subseteq\tau$，有 $\bigcup_{V\in\mathcal V}V\in\tau$。

### 2. **邻域与邻域系的定义**（讲义定义 6.2.4，p.117）

设 $x\in X$ 且 $U\subseteq X$。若存在开集 $V\in\tau$ 使 $x\in V\subseteq U$，则称 $U$ 是 $x$ 的邻域。所有 $x$ 的邻域组成邻域系 $\mathcal N(x)$。若 $U$ 本身也是开集，则 $U$ 为开邻域。

### 3. **集合族的并和集合相等**（讲义注 2.1.5，p.30；集合相等的基本判据）

点 $x$ 属于 $\bigcup_{V\in\mathcal V}V$，当且仅当存在 $V\in\mathcal V$ 使 $x\in V$。两个集合互相包含，当且仅当它们具有完全相同的元素。

### 4. **闭集的运算**（讲义定理 6.2.4，p.119）

$F$ 在 $X$ 中闭，当且仅当 $X\setminus F$ 开。由德摩根律，任意多个闭集的交仍闭，有限多个闭集的并仍闭。后一条用到开集的有限交性质。

$$
X\setminus(F_1\cup F_2)
=(X\setminus F_1)\cap(X\setminus F_2).
$$

无限并可能失去闭性。在 $\mathbb R$ 中，每个 $[1/n,1]$ 都闭，但它们的并为 $(0,1]$，缺少聚点 $0$。这个集合也不是开集，因为 $1$ 的每个邻域都含有大于 $1$ 的点。

### 5. **度量诱导的拓扑**（讲义定义 6.2.2–6.2.3、例 6.2.3，p.116）

由度量 $d$ 判定的全部开集组成拓扑 $\tau_d$。两个不同的度量可以诱导同一拓扑。例如对 $\mathbb R^2$ 上的向量 $v$，有

$$
\|v\|_\infty\le\|v\|_2\le\sqrt2\,\|v\|_\infty.
$$

故 $B_\infty(x,r/\sqrt2)\subseteq B_2(x,r)\subseteq B_\infty(x,r)$。每种开球都包含另一种同心小球，用两种度量判定开集得到相同结果。
