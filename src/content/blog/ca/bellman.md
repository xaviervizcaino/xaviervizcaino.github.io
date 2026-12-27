---
title: "L'equació de Bellman"
description: "Article de prova: la base del reinforcement learning."
date: 2026-12-27
topics: [rl]
draft: false
---

El valor òptim d'un estat es defineix a partir del valor dels estats següents:

$$
V^*(s) = \max_a \sum_{s'} P(s' \mid s, a)\,\big[R(s,a,s') + \gamma V^*(s')\big]
$$

Iterant aquesta expressió s'obté l'algorisme *value iteration*:

```python
def value_iteration(P, R, gamma=0.99, tol=1e-8):
    V = np.zeros(P.shape[0])
    while True:
        Q = (P * (R + gamma * V)).sum(axis=2)  # P, R: (S, A, S)
        if np.abs(Q.max(axis=1) - V).max() < tol:
            return Q.max(axis=1)
        V = Q.max(axis=1)
```
