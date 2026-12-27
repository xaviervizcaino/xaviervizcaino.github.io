---
title: "The Bellman equation"
description: "Sample post: the basis of reinforcement learning."
date: 2026-12-27
topics: [rl]
draft: false
---

The optimal value of a state is defined by the values of the states that follow:

$$
V^*(s) = \max_a \sum_{s'} P(s' \mid s, a)\,\big[R(s,a,s') + \gamma V^*(s')\big]
$$

Iterating this expression gives the *value iteration* algorithm:

```python
def value_iteration(P, R, gamma=0.99, tol=1e-8):
    V = np.zeros(P.shape[0])
    while True:
        Q = (P * (R + gamma * V)).sum(axis=2)  # P, R: (S, A, S)
        if np.abs(Q.max(axis=1) - V).max() < tol:
            return Q.max(axis=1)
        V = Q.max(axis=1)
```
