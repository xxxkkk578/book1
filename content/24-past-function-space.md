# 连续函数空间的最大范数与完备性

原卷题号：6
来源：2025—2026 学年第 1 学期期末试卷 · 第 6 题（20 分）
考点：第 1 题① · 内积与范数，第 4 题 · 完备性，第 6 题拓展 · 连续函数列

## 题目

用 $C[a,b]$ 表示闭区间 $[a,b]$ 上连续函数全体。$\forall f\in C[a,b]$，令

$$
\|f\|=\max_{x\in[a,b]}|f(x)|.
$$

（a）证明 $C[a,b]$ 是赋范线性空间；

（b）设 $f_n,f\in C[a,b]$。证明 $f_n\to f$ 的充分必要条件是 $f_n(x)$ 一致收敛于 $f(x)$。

（c）证明 $C[a,b]$ 是 Banach 空间。

（d）$C[a,b]$ 按照 $\|f\|=\max_{x\in[a,b]}|f(x)|$ 是否构成 Hilbert 空间？给出理由。

## 解答

以下在实数域 $\mathbb{R}$ 上证明（若考虑复值连续函数空间，将数域 $\mathbb{R}$ 替换为 $\mathbb{C}$，每一步推导完全相同）。

### （a）证明 $C[a, b]$ 是赋范线性空间

由赋范线性空间的定义，需分两部分证明：（1）$C[a, b]$ 在通常的逐点加法与数乘下构成线性空间；（2）$\|\cdot\|$ 是 $C[a, b]$ 上的范数。

#### 1. 证明 $C[a, b]$ 是线性空间

对任意 $f, g \in C[a, b]$、$\lambda \in \mathbb{R}$，定义函数加法 $f + g$ 与数乘 $\lambda f$ 为（对任意 $x \in [a, b]$）：
$$
(f + g)(x) = f(x) + g(x), \qquad (\lambda f)(x) = \lambda f(x).
$$

- **运算封闭性**：由连续函数的四则运算法则，闭区间 $[a, b]$ 上两个连续函数的和仍在 $[a, b]$ 上连续，连续函数与常数的乘积仍在 $[a, b]$ 上连续。故 $f + g \in C[a, b]$ 且 $\lambda f \in C[a, b]$。
- **验证线性空间的八条公理**：任取 $f, g, h \in C[a, b]$ 及 $\lambda, \mu \in \mathbb{R}$，对任意 $x \in [a, b]$，利用实数加法与乘法的运算律逐点核对：
  - **加法交换律**：$(f + g)(x) = f(x) + g(x) = g(x) + f(x) = (g + f)(x)$，故 $f + g = g + f$；
  - **加法结合律**：$((f + g) + h)(x) = (f(x) + g(x)) + h(x) = f(x) + (g(x) + h(x)) = (f + (g + h))(x)$，故 $(f + g) + h = f + (g + h)$；
  - **零元存在性**：定义常值函数 $\theta(x) \equiv 0$（$x \in [a, b]$）。常值函数在 $[a, b]$ 上连续，故 $\theta \in C[a, b]$；且对任意 $x \in [a, b]$ 有 $(f + \theta)(x) = f(x) + 0 = f(x)$，即 $f + \theta = f$；
  - **负元存在性**：对任意 $f \in C[a, b]$，令 $(-f)(x) = -f(x) = (-1)f(x)$。由数乘封闭性得 $-f \in C[a, b]$；且对任意 $x \in [a, b]$ 有 $(f + (-f))(x) = f(x) + (-f(x)) = 0 = \theta(x)$，即 $f + (-f) = \theta$；
  - **数乘单位元**：$(1 \cdot f)(x) = 1 \cdot f(x) = f(x)$，故 $1 \cdot f = f$；
  - **数乘结合律**：$(\lambda(\mu f))(x) = \lambda(\mu f(x)) = (\lambda \mu)f(x) = ((\lambda \mu)f)(x)$，故 $\lambda(\mu f) = (\lambda \mu)f$；
  - **数乘对向量加法的分配律**：$(\lambda(f + g))(x) = \lambda(f(x) + g(x)) = \lambda f(x) + \lambda g(x) = (\lambda f + \lambda g)(x)$，故 $\lambda(f + g) = \lambda f + \lambda g$；
  - **数乘对数域加法的分配律**：$((\lambda + \mu)f)(x) = (\lambda + \mu)f(x) = \lambda f(x) + \mu f(x) = (\lambda f + \mu f)(x)$，故 $(\lambda + \mu)f = \lambda f + \mu f$。

由此，$C[a, b]$ 是一个线性空间。

#### 2. 证明 $\|\cdot\|$ 是 $C[a, b]$ 上的范数

- **良定义性**：任取 $f \in C[a, b]$。因为 $f$ 在闭区间 $[a, b]$ 上连续，绝对值函数 $t \mapsto |t|$ 连续，由复合函数的连续性，$|f|$ 在 $[a, b]$ 上连续。由闭区间上连续函数的最值定理，$|f|$ 在 $[a, b]$ 上必能取到最大值，故 $\|f\| = \max_{x \in [a, b]} |f(x)|$ 存在且唯一，是一个确定的实数。
- **非负性与正定性**：
  - 对任意 $x \in [a, b]$ 均有 $|f(x)| \ge 0$，故 $\|f\| = \max_{x \in [a, b]} |f(x)| \ge 0$。
  - 若 $f = \theta$，则对任意 $x \in [a, b]$ 有 $|f(x)| = 0$，故 $\|f\| = 0$。反之，若 $\|f\| = 0$，则由最大值的定义，对任意 $x \in [a, b]$ 均有 $0 \le |f(x)| \le \max_{t \in [a, b]} |f(t)| = \|f\| = 0$，从而 $f(x) = 0 = \theta(x)$，即 $f = \theta$。
- **齐次性**：任取 $\lambda \in \mathbb{R}$ 与 $f \in C[a, b]$。
  - 对任意 $x \in [a, b]$，由最大值定义有 $|f(x)| \le \|f\|$，两边同乘 $|\lambda| \ge 0$ 得 $|(\lambda f)(x)| = |\lambda| \cdot |f(x)| \le |\lambda| \, \|f\|$。由最值定理存在 $x_1 \in [a, b]$ 使 $|(\lambda f)(x_1)| = \|\lambda f\|$，代入 $x = x_1$ 得 $\|\lambda f\| \le |\lambda| \, \|f\|$。
  - 另一方面，由最值定理存在 $x_0 \in [a, b]$ 使 $|f(x_0)| = \|f\|$，故 $\|\lambda f\| = \max_{x \in [a, b]} |(\lambda f)(x)| \ge |\lambda| \cdot |f(x_0)| = |\lambda| \, \|f\|$。
  - 综合两方向不等式，得 $\|\lambda f\| = |\lambda| \, \|f\|$。
- **三角不等式**：任取 $f, g \in C[a, b]$。对任意 $x \in [a, b]$，由绝对值的三角不等式及最大值的定义，有
  $$
  |(f + g)(x)| = |f(x) + g(x)| \le |f(x)| + |g(x)| \le \max_{t \in [a, b]} |f(t)| + \max_{t \in [a, b]} |g(t)| = \|f\| + \|g\|.
  $$
  由最值定理，存在 $x_2 \in [a, b]$ 使 $|(f + g)(x_2)| = \|f + g\|$，将 $x = x_2$ 代入上式，立得 $\|f + g\| \le \|f\| + \|g\|$。

综上所述，$(C[a, b], \|\cdot\|)$ 是赋范线性空间。

---

### （b）证明 $f_n \to f$ 的充分必要条件是 $f_n(x)$ 一致收敛于 $f(x)$

先分别写出两个收敛概念的精确定义：

- **$C[a, b]$ 中按范数收敛（$f_n \to f$）**：对任意 $\varepsilon > 0$，存在正整数 $N$，使得对一切 $n \ge N$，均有 $\|f_n - f\| = \max_{x \in [a, b]} |f_n(x) - f(x)| < \varepsilon$。
- **在 $[a, b]$ 上一致收敛**：对任意 $\varepsilon > 0$，存在正整数 $N$，使得对一切 $n \ge N$ 及一切 $x \in [a, b]$，均有 $|f_n(x) - f(x)| < \varepsilon$。

#### 1. 必要性（$\Rightarrow$）：设 $f_n \to f$，证明 $f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$

任取 $\varepsilon > 0$。

1. 由已知 $f_n \to f$，存在正整数 $N$（仅与 $\varepsilon$ 有关，与 $x$ 无关），使得对任意 $n \ge N$，均有
   $$
   \|f_n - f\| = \max_{t \in [a, b]} |f_n(t) - f(t)| < \varepsilon.
   $$
2. 对任意 $n \ge N$ 与任意 $x \in [a, b]$，由最大值的定义，有
   $$
   |f_n(x) - f(x)| \le \max_{t \in [a, b]} |f_n(t) - f(t)| = \|f_n - f\| < \varepsilon.
   $$

由一致收敛的定义，$f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$。

#### 2. 充分性（$\Leftarrow$）：设 $f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$，证明 $f_n \to f$

任取 $\varepsilon > 0$。

1. 由一致收敛的定义，存在正整数 $N$，使得对任意 $n \ge N$ 及任意 $x \in [a, b]$，均有
   $$
   |f_n(x) - f(x)| < \varepsilon. \tag{1}
   $$
2. 任取 $n \ge N$。因为 $f_n, f \in C[a, b]$，故 $|f_n - f|$ 在闭区间 $[a, b]$ 上连续。由闭区间上连续函数的最值定理，存在某一点 $x_n \in [a, b]$，使得
   $$
   \|f_n - f\| = \max_{x \in [a, b]} |f_n(x) - f(x)| = |f_n(x_n) - f(x_n)|.
   $$
3. 因为 $n \ge N$ 且 $x_n \in [a, b]$，将 $x = x_n$ 代入 $(1)$ 式，立得 $\|f_n - f\| = |f_n(x_n) - f(x_n)| < \varepsilon$。

由赋范线性空间中收敛的定义，$f_n \to f$。

---

### （c）证明 $C[a, b]$ 是 Banach 空间

Banach 空间是指**完备的赋范线性空间**。第（a）问已证明 $(C[a, b], \|\cdot\|)$ 是赋范线性空间，因此只需证明 $(C[a, b], \|\cdot\|)$ 完备。

任取 $C[a, b]$ 中的一个柯西列 $\{f_n\}_{n=1}^{\infty}$。由柯西列的定义，对任意 $\varepsilon > 0$，存在正整数 $N$，使得对任意 $m, n \ge N$，均有
$$
\|f_m - f_n\| = \max_{x \in [a, b]} |f_m(x) - f_n(x)| < \varepsilon. \tag{2}
$$

下面分四步完成证明：

1. **构造逐点极限函数 $f$**：  
   固定任意一点 $x_0 \in [a, b]$。任取 $\varepsilon > 0$，由 $(2)$ 式存在正整数 $N$，使得对任意 $m, n \ge N$ 有
   $$
   |f_m(x_0) - f_n(x_0)| \le \|f_m - f_n\| < \varepsilon.
   $$
   因此 $\{f_n(x_0)\}_{n=1}^{\infty}$ 是实数集 $\mathbb{R}$ 中的柯西列。由实数集 $\mathbb{R}$ 的完备性，该数列收敛。因为 $x_0 \in [a, b]$ 任意，故可定义函数 $f: [a, b] \to \mathbb{R}$ 为
   $$
   f(x) = \lim_{n \to \infty} f_n(x) \qquad (\forall x \in [a, b]).
   $$

2. **证明 $f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$**：  
   任取 $\varepsilon > 0$，将 $\dfrac{\varepsilon}{2} > 0$ 代入 $(2)$ 式，存在正整数 $N$（与 $x$ 无关），使得对任意 $m, n \ge N$ 及任意 $x \in [a, b]$，均有
   $$
   |f_m(x) - f_n(x)| \le \|f_m - f_n\| < \frac{\varepsilon}{2}.
   $$
   固定任意 $n \ge N$ 与任意 $x \in [a, b]$，令 $m \to \infty$，由极限的保号性得
   $$
   |f(x) - f_n(x)| = \lim_{m \to \infty} |f_m(x) - f_n(x)| \le \frac{\varepsilon}{2} < \varepsilon.
   $$
   由此，$f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$。

3. **证明 $f \in C[a, b]$（即 $f$ 在 $[a, b]$ 上连续）**：  
   任取 $x_0 \in [a, b]$ 及 $\varepsilon > 0$。
   - 由第 2 步的一致收敛性，对 $\dfrac{\varepsilon}{3} > 0$，存在正整数 $N_0$，使得对一切 $x \in [a, b]$ 均有 $|f_{N_0}(x) - f(x)| < \dfrac{\varepsilon}{3}$（特别地，$|f_{N_0}(x_0) - f(x_0)| < \dfrac{\varepsilon}{3}$）。
   - 因为 $f_{N_0} \in C[a, b]$ 在 $x_0$ 处连续，存在 $\delta > 0$，使得对任意满足 $x \in [a, b]$ 且 $|x - x_0| < \delta$ 的 $x$，均有 $|f_{N_0}(x) - f_{N_0}(x_0)| < \dfrac{\varepsilon}{3}$。
   - 于是对一切满足 $x \in [a, b]$ 且 $|x - x_0| < \delta$ 的 $x$，由绝对值的三角不等式得
     $$
     |f(x) - f(x_0)| \le |f(x) - f_{N_0}(x)| + |f_{N_0}(x) - f_{N_0}(x_0)| + |f_{N_0}(x_0) - f(x_0)| < \frac{\varepsilon}{3} + \frac{\varepsilon}{3} + \frac{\varepsilon}{3} = \varepsilon.
     $$
   故 $f$ 在 $x_0$ 处连续。由于 $x_0 \in [a, b]$ 任意，故 $f \in C[a, b]$。

4. **证明在 $C[a, b]$ 中 $f_n \to f$**：  
   已知 $f_n, f \in C[a, b]$，且由第 2 步知 $f_n(x)$ 在 $[a, b]$ 上一致收敛于 $f(x)$，直接应用第（b）问的充分性结论，立得在 $(C[a, b], \|\cdot\|)$ 中 $f_n \to f$。

综上所述，$C[a, b]$ 中的每一个柯西列都在 $C[a, b]$ 中收敛，故 $(C[a, b], \|\cdot\|)$ 是 Banach 空间。

---

### （d）$C[a, b]$ 按最大范数是否构成 Hilbert 空间？

**结论**：**不能**构成 Hilbert 空间（当闭区间非退化，即 $a < b$ 时）。

**证明（反证法）：**

假设 $(C[a, b], \|\cdot\|)$ 是 Hilbert 空间。由 Hilbert 空间的定义，在 $C[a, b]$ 上存在内积 $\langle \cdot, \cdot \rangle$ 诱导该范数：对任意 $h \in C[a, b]$，有 $\|h\|^{2} = \langle h, h \rangle$。

#### 1. 导出必要条件（平行四边形法则）

由内积的线性性（或共轭线性性），对任意 $f, g \in C[a, b]$，有
$$
\|f + g\|^{2} = \langle f + g, f + g \rangle = \|f\|^{2} + \langle f, g \rangle + \langle g, f \rangle + \|g\|^{2},
$$
$$
\|f - g\|^{2} = \langle f - g, f - g \rangle = \|f\|^{2} - \langle f, g \rangle - \langle g, f \rangle + \|g\|^{2}.
$$
两式相加，交叉项抵消，得平行四边形法则：
$$
\|f + g\|^{2} + \|f - g\|^{2} = 2\bigl(\|f\|^{2} + \|g\|^{2}\bigr). \tag{3}
$$

#### 2. 构造反例并逐项计算

因为 $a < b$，有 $b - a > 0$。在 $[a, b]$ 上定义两个连续函数：
$$
f(x) = 1, \qquad g(x) = \frac{x - a}{b - a} \qquad (\forall x \in [a, b]).
$$
显然 $f, g \in C[a, b]$。对任意 $x \in [a, b]$，有 $0 \le \dfrac{x - a}{b - a} \le 1$，据此逐一计算四项范数：

- $\|f\| = \max_{x \in [a, b]} |1| = 1$；
- $\|g\| = \max_{x \in [a, b]} \left|\dfrac{x - a}{b - a}\right| = 1$（在 $x = b$ 处取到）；
- $\|f + g\| = \max_{x \in [a, b]} \left|1 + \dfrac{x - a}{b - a}\right| = 2$（在 $x = b$ 处取到）；
- $\|f - g\| = \max_{x \in [a, b]} \left|1 - \dfrac{x - a}{b - a}\right| = 1$（在 $x = a$ 处取到）。

#### 3. 验证矛盾

将四项结果代入平行四边形法则 $(3)$：
- 左端：$\|f + g\|^{2} + \|f - g\|^{2} = 2^{2} + 1^{2} = 5$；
- 右端：$2\bigl(\|f\|^{2} + \|g\|^{2}\bigr) = 2\bigl(1^{2} + 1^{2}\bigr) = 4$。

因为 $5 \neq 4$，与 $(3)$ 式矛盾。因此最大范数不能由任何内积诱导，$(C[a, b], \|\cdot\|)$ 不能构成 Hilbert 空间。

（注：若允许退化闭区间 $a = b$，则每个函数仅由单点值 $f(a)$ 确定，范数为 $|f(a)|$，可由内积 $\langle f, g \rangle = f(a)g(a)$ 诱导，此时与 $\mathbb{R}$ 等距同构，构成 Hilbert 空间。）

## 数学依据

### 1. **实线性空间与范数**（讲义定义 7.1.1–7.1.2，pp.124–125）

实线性空间的加法构成交换群，数乘满足 $1u=u$、$\alpha(\beta u)=(\alpha\beta)u$ 及对向量加法和标量加法的两条分配律。非空子集若对任意线性组合 $\alpha u+\beta v$ 封闭，就构成线性子空间。

范数把每个向量映到非负实数，只有零向量的范数为零，且满足 $\|\alpha u\|=|\alpha|\|u\|$ 和 $\|u+v\|\le\|u\|+\|v\|$。它诱导距离 $d(u,v)=\|u-v\|$。

### 2. **闭区间最值定理**（讲义定理 2.3.10，p.40）

闭区间上的连续实函数有界且取得最大值和最小值。连续函数的和、差、常数倍及绝对值仍连续，因此可分别对 $|f|$ 和 $|f_n-f|$ 应用此定理。

### 3. **逐点收敛、一致收敛与连续性**（讲义定义 2.4.2–2.4.3、定理 2.4.2，p.44）

逐点收敛允许 $N$ 随 $x$ 和 $\varepsilon$ 改变。一致收敛要求每给定一个 $\varepsilon>0$，都能选到同一个 $N$，使一切 $n\ge N$、$x\in I$ 都满足 $|f_n(x)-f(x)|<\varepsilon$。若每个 $f_n$ 都连续，且 $f_n$ 在 $I$ 上一致收敛于 $f$，则 $f$ 也连续。

### 4. **柯西列与 Banach 空间**（讲义定理 2.3.11，p.41，定义 7.1.4–7.1.5，p.128）

在赋范线性空间中，若对任意 $\varepsilon>0$，存在 $N$，使得所有 $m,n\ge N$ 都有 $\|f_n-f_m\|<\varepsilon$，就称 $(f_n)$ 为柯西列。若每个柯西列都依范数收敛到空间内某个元素，则称此空间为 Banach 空间。实数的柯西收敛准则给出每一点处的极限，最大范数的柯西条件保证误差在整个区间上一致受控。

### 5. **内积、Hilbert 空间与平行四边形法则**（讲义定义 7.3.3–7.3.4、定理 7.3.4，pp.136–138）

实内积是对称、正定的双线性型。它诱导范数 $\|u\|=\sqrt{\langle u,u\rangle}$。在这个范数下完备的内积空间称为 Hilbert 空间。给定范数可由内积诱导，当且仅当平行四边形恒等式对任意两个向量都成立。为验证必要性，按双线性和对称性展开平方，得到

$$
\begin{aligned}
\|u\pm v\|^2
&=\langle u,u\rangle+\langle v,v\rangle\\
&\quad\pm2\langle u,v\rangle.
\end{aligned}
$$

把取加号、减号的两个等式相加，交叉项恰好抵消。
