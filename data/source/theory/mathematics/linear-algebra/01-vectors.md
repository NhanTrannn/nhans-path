---
tags: [vector, geometric vector, closure]
---

# Vectors

## What is vector?
> **Definition (vector, informal).** A vector is an object that can be **added** to another vector and **multiplied by a scalar** (a real number), where both results are again vectors of the same kind. Formally, a vector is an element of a **vector space** (Section 2.4).


![The two vector operations on arrows (a, b) and on polynomials (c)|90%](../images/vectors-operations.png)

### Two operations
- **Additions:** $\boldsymbol{x} + \boldsymbol{y}$ combines two vectors into a new vector of the same kind.
- **Scalar Multiplication:** $\lambda \boldsymbol{x}$ with $\lambda \in \mathbb{R}$ stretches, shrinks, or flips a vector, and the result is still a vector of the same kind.

**Example in $\mathbb{R}^3$.** Let $\boldsymbol{x} = (2, -1, 4)$ and $\boldsymbol{y} = (1, 3, 0)$.

$$
\boldsymbol{x} + \boldsymbol{y} = \begin{bmatrix} 2 \\ -1 \\ 4 \end{bmatrix} + \begin{bmatrix} 1 \\ 3 \\ 0 \end{bmatrix} = \begin{bmatrix} 2+1 \\ -1+3 \\ 4+0 \end{bmatrix} = \begin{bmatrix} 3 \\ 2 \\ 4 \end{bmatrix}
$$

$$
3\boldsymbol{x} = 3 \begin{bmatrix} 2 \\ -1 \\ 4 \end{bmatrix} = \begin{bmatrix} 6 \\ -3 \\ 12 \end{bmatrix}
$$

Both results are again lists of 3 real numbers, so they stay in $\mathbb{R}^3$.

**Example with polynomials.** Let $p(x) = x^2 + 2x$ and $q(x) = 3x - 1$.
- Addition: $p(x) + q(x) = x^2 + 5x - 1$, which is still a polynomial.
- Scaling: $2\,p(x) = 2x^2 + 4x$, which is still a polynomial.

The operations are the same idea as in $\mathbb{R}^3$, even though polynomials look nothing like arrows.

### Some kind of vector
| Object | Add two → same kind? | Scale → same kind? | Vector? |
|---|---|---|---|
| Geometric arrows | ✅ arrow + arrow = arrow | ✅ a scaled arrow is still an arrow | ✅ |
| Polynomials | ✅ polynomial + polynomial = polynomial | ✅ $\lambda p(x)$ is still a polynomial | ✅ |
| Audio signals | ✅ mixing two sounds gives a sound | ✅ louder or quieter is still a sound | ✅ |
| Tuples in $\mathbb{R}^n$ | ✅ add component by component | ✅ scale every component | ✅ |

The arrow with "magnitude and direction" from school is just one special case. Polynomials have no length or direction, but they are still vectors because they support both operations and stay polynomials. In this book (and in ML), we mostly work with vectors in $\mathbb{R}^n$, because they map directly to arrays on a computer.

**A 28×28 grayscale image** has 784 pixels. If we stack all pixel values into one list, the image becomes a vector in $\mathbb{R}^{784}$. Strictly speaking, valid pixels lie in $[0, 255]$, so adding two images or multiplying by $-1$ can produce an "image" that no screen can show. In ML we ignore this and treat images as points in $\mathbb{R}^{784}$.

### Geometric vector
A **geometric vector** is a mathematical object that has both magnitude (length) and direction, typically drawn as an arrow (a directed line segment) from an initial point (tail) to a terminal point (head). Unlike a scalar, which only has size (like temperature or speed), a geometric vector tells you how far and which way.

- **Endpoints:** An arrow from point A to point B is written $\overrightarrow{AB}$.
- **Magnitude (norm):** the length of the segment, written $\Vert\mathbf{v}\Vert$.
- **Direction:** The orientation form tail to head, often measured as an angle from a reference axis.
- **Equivalence:** two arrows represent the same geometric vector if they have equal length and the same direction, even if they sit in different spots on the plane.
#### Closed and non-closed sets
**Closure** is a property of a **set**, not of a single vector: a set is closed if adding or scaling its elements never produces something outside the set. Closure is required for a vector space, but it is not enough: a vector space must also satisfy a few more rules (see Section 2.4).

**Not closed case:**
- **Positive numbers.** Adding two positive numbers gives a positive number, so addition is fine. But scaling breaks it: $(-1) \cdot 3 = -3$, which is not positive.
- ***Polynomials of exactly degree 2.*** Both $x^2 + 1$ and $-x^2$ have degree 2, but $(x^2 + 1) + (-x^2) = 1$ is a constant (degree 0). The sum leaves the set.
- ***The line $x + y = 1$.*** The points $(1, 0)$ and $(0, 1)$ are on the line, but their sum $(1, 1)$ gives $1 + 1 = 2 \neq 1$. The sum leaves the line.

**Closed case:** the line $x + y = 0$. Every point on it has the form $(a, -a)$.
- Addition: $(a, -a) + (b, -b) = (a + b, -(a + b))$, which still satisfies $x + y = 0$.
- Scaling: $\lambda (a, -a) = (\lambda a, -\lambda a)$, which also satisfies $x + y = 0$.

#### Tip quick test: the zero vector
> **Rule.** Every vector space must contain the **zero vector** $\boldsymbol{0}$, because multiplying any vector by the scalar $0$ gives $\boldsymbol{0}$. If a non-empty set does not contain $\boldsymbol{0}$, it cannot be closed.W

For example, the line $x + y = 1$ does not pass through $(0, 0)$, so it fails immediately.

**Warning:** this test can only **reject** a set, not accept it. The two coordinate axes together contain $(0, 0)$, but $(1, 0) + (0, 1) = (1, 1)$ lies on neither axis, so that set is still not closed.

### Why it matters for ML
In ML, data such as images, audio, and text embeddings is stored as vectors in $\mathbb{R}^n$. Models are built from the two operations above: weighted sums, interpolation between points, and gradient steps are all additions and scalings of vectors.

![Data becomes vectors (top); models only add and scale them (bottom)|100%](../images/ml-vector.png)

## Quiz

### Which two operations does the book use to define a vector (informally)? {#mml-vectors-001}
- [ ] Dot product and cross product
- [x] Addition and scalar multiplication
- [ ] Multiplying two vectors and dividing two vectors
- [ ] Measuring length and measuring direction
> Any object that can be added to another of the same kind and scaled by a real number, with the result staying the same kind, counts as a vector.

### Closure is a property of what? {#mml-vectors-002}
- [ ] A single vector
- [ ] A scalar
- [x] A set, with respect to an operation
- [ ] The length of a vector
> There is no "closed vector". A set is closed under an operation if applying it to elements of the set never leaves the set.

### Which sets are closed under both addition and scalar multiplication? (select all that apply) {#mml-vectors-003}
- [x] The line $x + y = 0$ in $\mathbb{R}^2$
- [x] All polynomials
- [ ] All positive real numbers
- [ ] The line $x + y = 1$ in $\mathbb{R}^2$
> Positive numbers fail under scaling: $(-1) \cdot 3 = -3$. The line $x + y = 1$ fails under addition: $(1, 0) + (0, 1) = (1, 1)$.

### Let $\boldsymbol{x} = (2, -1, 4)$ and $\boldsymbol{y} = (1, 3, 0)$. What is $\boldsymbol{x} + \boldsymbol{y}$? {#mml-vectors-004}
- [ ] $(2, -3, 0)$
- [ ] $(1, -4, 4)$
- [x] $(3, 2, 4)$
- [ ] $(3, 2, 0)$
> Add component by component: $(2+1, -1+3, 4+0)$. $(2, -3, 0)$ multiplies the components, and $(1, -4, 4)$ is $\boldsymbol{x} - \boldsymbol{y}$.

### With $\boldsymbol{x} = (2, -1, 4)$, what is $3\boldsymbol{x}$? {#mml-vectors-005}
- [ ] $(5, 2, 7)$
- [x] $(6, -3, 12)$
- [ ] $(6, -1, 4)$
- [ ] $(6, -3, 4)$
> Scalar multiplication multiplies every component by the scalar. $(5, 2, 7)$ adds 3 instead.

### What is $\boldsymbol{x} + (-1)\boldsymbol{x}$ for any vector $\boldsymbol{x}$? {#mml-vectors-006}
- [ ] $\boldsymbol{x}$
- [ ] $2\boldsymbol{x}$
- [x] The zero vector $\boldsymbol{0}$
- [ ] It is not defined
> $(-1)\boldsymbol{x}$ is the opposite of $\boldsymbol{x}$, and a vector plus its opposite gives $\boldsymbol{0}$.

### Why is the set of polynomials of exactly degree 2 not closed under addition? {#mml-vectors-007}
- [ ] Polynomials are not vectors
- [ ] Multiplying by 2 gives degree 4
- [x] $(x^2 + 1) + (-x^2) = 1$, which has degree 0
- [ ] Polynomials have no direction
> Both inputs have degree 2, but the sum is a constant, so it leaves the set. One counterexample is enough.

### The set of positive real numbers is: {#mml-vectors-008}
- [ ] Closed under neither operation
- [ ] Closed under scalar multiplication but not addition
- [x] Closed under addition but not scalar multiplication
- [ ] Closed under both operations
> positive + positive = positive, but $(-1) \cdot 3 = -3$ and $0 \cdot 3 = 0$ are not positive.

### Which calculation proves that the line $x + y = 1$ is not closed under addition? {#mml-vectors-009}
- [x] $(1, 0) + (0, 1) = (1, 1)$
- [ ] $(0.5, 0.5)$ lies on the line
- [ ] $(2, -1) + (0, 0) = (2, -1)$
- [ ] $(1, -1)$ lies on the line $x + y = 0$
> $(1, 0)$ and $(0, 1)$ are both on the line, but $1 + 1 = 2 \neq 1$. In the third option $(0, 0)$ is not on the line, so it proves nothing.

### Points on the line $x + y = 0$ have the form $(a, -a)$. What is $(a, -a) + (b, -b)$? {#mml-vectors-010}
- [ ] $(a + b, a + b)$
- [x] $(a + b, -(a + b))$
- [ ] $(ab, -ab)$
- [ ] $(a - b, b - a)$
> The two coordinates still sum to 0, so the result stays on the line. This is the closure proof for addition.

### A non-empty set does NOT contain the zero vector. What can you conclude? {#mml-vectors-011}
- [ ] It is closed under addition
- [ ] Nothing yet
- [x] It is not closed under scalar multiplication
- [ ] It is a vector space
> Scaling any element by 0 gives $\boldsymbol{0}$. If $\boldsymbol{0}$ is missing, that result leaves the set.

### A set contains the zero vector. What can you conclude? {#mml-vectors-012}
- [ ] It is a vector space
- [ ] It is closed under addition
- [x] Nothing yet: it may still fail closure
- [ ] It is not a vector space
> The zero-vector test can only reject a set. The two coordinate axes together contain $(0, 0)$, but they are still not closed.

### Why is the union of the two coordinate axes in $\mathbb{R}^2$ not closed? {#mml-vectors-013}
- [ ] It does not contain $(0, 0)$
- [ ] $(-1) \cdot (1, 0)$ leaves the set
- [x] $(1, 0) + (0, 1) = (1, 1)$ lies on neither axis
- [ ] The axes are infinite
> Scaling stays on the same axis, so scalar multiplication is fine. Addition is what breaks it.

### A 28×28 grayscale image is flattened into one list. Which space is it a vector in? {#mml-vectors-014}
- [ ] $\mathbb{R}^{28}$
- [ ] $\mathbb{R}^{56}$
- [x] $\mathbb{R}^{784}$
- [ ] $\mathbb{R}^{256}$
> 28 × 28 = 784 pixels, one number each. 256 is the number of gray levels, not the number of pixels.

### Which statement about vector spaces is true? {#mml-vectors-015}
- [ ] Any set closed under addition and scalar multiplication is a vector space
- [ ] A vector space only needs to be closed under addition
- [x] Closure under both operations is required, but a vector space must also satisfy further rules
- [ ] A vector space is a vector with magnitude and direction
> The further rules include a zero vector, an opposite for every vector, and distributivity. Section 2.4 gives the full list.

### Is the set of odd integers closed under addition? {#mml-vectors-016}
- [ ] Yes, odd + odd = odd
- [x] No, odd + odd = even
- [ ] Yes, because it contains 1
- [ ] Only for positive odd numbers
> $3 + 5 = 8$, which is not odd. Closure belongs to the whole set, not to any single number.
