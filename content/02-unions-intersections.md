# 并集与交集的像和原像

作业编号：1-4、1-5
来源：2026-09-30 作业四、五 · 课堂练习 2.4、2.5（讲义练习 2.2.2、2.2.3，p.35）
考点：第 1 题③ · 集合与映射

## 题目

### 1-4　练习 2.4　并集与交集的像

设 $f:X\to Y$，且对每个 $\alpha\in\Gamma$ 都有 $A_\alpha\subseteq X$。证明下列关系，并举例说明第二式中的包含关系可以是严格的。

$$
\begin{aligned}
f\left(\bigcup_{\alpha\in\Gamma}A_\alpha\right)
  &=\bigcup_{\alpha\in\Gamma}f(A_\alpha),\\
f\left(\bigcap_{\alpha\in\Gamma}A_\alpha\right)
  &\subseteq\bigcap_{\alpha\in\Gamma}f(A_\alpha).
\end{aligned}
$$

### 1-5　练习 2.5　并集与交集的原像

设 $f:X\to Y$，且对每个 $\alpha\in\Gamma$ 都有 $A_\alpha\subseteq Y$。证明

$$
\begin{aligned}
f^{-1}\left(\bigcup_{\alpha\in\Gamma}A_\alpha\right)
  &=\bigcup_{\alpha\in\Gamma}f^{-1}(A_\alpha),\\
f^{-1}\left(\bigcap_{\alpha\in\Gamma}A_\alpha\right)
  &=\bigcap_{\alpha\in\Gamma}f^{-1}(A_\alpha).
\end{aligned}
$$

## 解答

### 1-4　练习 2.4

**并集。** 任取 $y\in Y$。$y\in f(\bigcup_{\alpha\in\Gamma}A_\alpha)$，当且仅当存在一个属于这族集合的并集的 $x$ 满足 $f(x)=y$，也就是存在 $\alpha\in\Gamma$ 和 $x\in A_\alpha$ 使得 $f(x)=y$。这恰好是 $y\in\bigcup_{\alpha\in\Gamma}f(A_\alpha)$。

**交集。** 若 $y\in f(\bigcap_{\alpha\in\Gamma}A_\alpha)$，就有同一个 $x$ 属于每个 $A_\alpha$，且 $f(x)=y$。因此对每个 $\alpha\in\Gamma$ 都有 $y\in f(A_\alpha)$，即 $y\in\bigcap_{\alpha\in\Gamma}f(A_\alpha)$。

**严格包含的例子。** 取 $f:\mathbb R\to\mathbb R$，$f(x)=x^2$，$A_1=\{-1\}$，$A_2=\{1\}$。两个集合没有公共元素，但 $f(-1)=f(1)=1$，所以

$$
f(A_1\cap A_2)=\varnothing\subsetneq
\{1\}=f(A_1)\cap f(A_2).
$$

### 1-5　练习 2.5

任取 $x\in X$。由原像的定义，

$$
\begin{aligned}
x\in f^{-1}\!\left(\bigcup_{\alpha\in\Gamma}A_\alpha\right)
&\iff \exists\,\alpha\in\Gamma:\ f(x)\in A_\alpha\\
&\iff \exists\,\alpha\in\Gamma:\ x\in f^{-1}(A_\alpha)\\
&\iff x\in\bigcup_{\alpha\in\Gamma}f^{-1}(A_\alpha),\\[6pt]
x\in f^{-1}\!\left(\bigcap_{\alpha\in\Gamma}A_\alpha\right)
&\iff \forall\,\alpha\in\Gamma,\ f(x)\in A_\alpha\\
&\iff \forall\,\alpha\in\Gamma,\ x\in f^{-1}(A_\alpha)\\
&\iff x\in\bigcap_{\alpha\in\Gamma}f^{-1}(A_\alpha).
\end{aligned}
$$

两条等价链都对所有 $x\in X$ 成立，所以两个集合等式都成立。若指标集 $\Gamma$ 为空，按空并为 $\varnothing$、空交为所在全集的惯例，这两题的关系仍成立。

## 数学依据

### 1. **并集与交集的定义**（讲义定义 2.1.2、例 2.1.1，p.29–30）

若每个 $A_\alpha$ 都是同一全集 $U$ 的子集，则并集与交集的成员条件为

$$
\begin{aligned}
x\in\bigcup_{\alpha\in\Gamma}A_\alpha
&\iff \exists\,\alpha\in\Gamma:\ x\in A_\alpha,\\
x\in\bigcap_{\alpha\in\Gamma}A_\alpha
&\iff \forall\,\alpha\in\Gamma,\ x\in A_\alpha
\end{aligned}
$$

其中 $x$ 取遍 $U$。判断元素是否属于并集用存在量词，判断是否属于交集用全称量词。

### 2. **像与原像的定义**（讲义定义 2.1.3、2.1.5，p.31）

设 $f:X\to Y$，$A\subseteq X$，$B\subseteq Y$。对 $y\in Y$，$y\in f(A)$ 等价于存在 $x\in A$ 使 $f(x)=y$。对 $x\in X$，$x\in f^{-1}(B)$ 等价于 $f(x)\in B$。尤其 $f(\varnothing)=\varnothing$。

### 3. **子集与集合相等**（集合论基础，讲义 §2.1，p.29）

若 $A$ 的每个元素都属于 $B$，则 $A\subseteq B$。若同一全集的每个元素属于 $A$ 当且仅当它属于 $B$，则 $A=B$。若 $A\subseteq B$ 但存在属于 $B$ 而不属于 $A$ 的元素，则 $A\subsetneq B$。
