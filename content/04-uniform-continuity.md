# 闭区间上连续函数的一致连续性

作业编号：2-2
来源：2026-10-14 作业二 · 课堂定理 2.18（讲义定理 2.4.1 与练习 2.4.1，p.43）
考点：第 6 题 · 连续函数

## 题目

设 $f$ 在闭区间 $[a,b]$ 上连续，证明 $f$ 在 $[a,b]$ 上一致连续。

## 解答

反设 $f$ 在 $[a,b]$ 上不一致连续。否定一致连续的量词后，有一个固定的 $\varepsilon_0>0$，使得每给定一个 $\delta>0$，就能找到 $x,y\in[a,b]$ 同时满足 $|x-y|<\delta$ 与 $|f(x)-f(y)|\ge\varepsilon_0$。取 $\delta=1/n$，得到两列 $x_n,y_n\in[a,b]$，使

$$
|x_n-y_n|<1/n,\qquad |f(x_n)-f(y_n)|\ge\varepsilon_0.
$$

由闭区间的列紧性，取 $x_n$ 的一个收敛子列 $x_{n_k}\to x_0\in[a,b]$。考察**同一组下标**的 $y_{n_k}$。由三角不等式，

$$
\begin{aligned}
|y_{n_k}-x_0|
&\le |y_{n_k}-x_{n_k}|+|x_{n_k}-x_0|\\
&< 1/n_k+|x_{n_k}-x_0|\longrightarrow 0.
\end{aligned}
$$

所以 $y_{n_k}\to x_0$。由 $f$ 在 $x_0$ 处连续，两列函数值都趋于 $f(x_0)$。再用三角不等式，

$$
\begin{aligned}
|f(x_{n_k})-f(y_{n_k})|
&\le |f(x_{n_k})-f(x_0)|\\
&\quad+|f(y_{n_k})-f(x_0)|\longrightarrow 0.
\end{aligned}
$$

于是充分大的 $k$ 满足 $|f(x_{n_k})-f(y_{n_k})|<\varepsilon_0$，与选点时的下界矛盾。因此 $f$ 在 $[a,b]$ 上一致连续。

## 数学依据

### 1. **一致连续的定义**（讲义定义 2.4.1，p.43）

$f$ 在区间 $I$ 上一致连续，是指对任意 $\varepsilon>0$，存在 $\delta>0$，使得对任意 $x,y\in I$，若 $|x-y|<\delta$，则 $|f(x)-f(y)|<\varepsilon$。这里的 $\delta$ 对 $I$ 中所有的点对通用。

### 2. **量词与蕴含的否定**（逻辑基础）

否定全称命题得到存在反例，否定存在命题得到所有候选者都失败。命题 $P\Rightarrow Q$ 的否定为 $P\land\neg Q$。因此否定一致连续得到 $\exists\,\varepsilon_0>0$，$\forall\,\delta>0$，$\exists\,x,y\in I$，使 $|x-y|<\delta$ 且 $|f(x)-f(y)|\ge\varepsilon_0$。

### 3. **闭区间的列紧性**（讲义定理 2.3.9，p.40）

每个有界实数列都存在收敛子列。若它的项全部在闭区间 $[a,b]$ 中，该子列的极限也属于 $[a,b]$。

### 4. **连续性的序列判据**（讲义注 5.1.7，p.93）

设 $f:I\to\mathbb R$，$x_0\in I$。$f$ 在 $x_0$ 处连续，当且仅当对任何取值于 $I$ 的数列 $(x_n)$，只要 $x_n\to x_0$，就有 $f(x_n)\to f(x_0)$。

### 5. **绝对值的三角不等式**（实数的绝对值性质）

对任意 $u,v\in\mathbb R$，有 $|u+v|\le |u|+|v|$。因此 $|y-x_0|\le |y-x|+|x-x_0|$。

### 6. **数列求和与夹逼**（数学分析基础）

若 $a_n\to A$、$b_n\to B$，则 $a_n+b_n\to A+B$。若 $0\le c_n\le s_n$ 且 $s_n\to0$，则 $c_n\to0$。取严格递增下标 $n_k$ 时，$1/n_k\to0$。
