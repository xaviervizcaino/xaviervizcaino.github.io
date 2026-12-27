---
title: "La ecuación de Bellman"
description: "Artículo de prueba: la base del reinforcement learning."
date: 2026-12-27
topics: [rl]
draft: false
---

El valor óptimo de un estado se define a partir del valor de los estados siguientes:

$$
V^*(s) = \max_a \sum_{s'} P(s' \mid s, a)\,\big[R(s,a,s') + \gamma V^*(s')\big]
$$

Iterando esta expresión se obtiene el algoritmo *value iteration*:

```python
def value_iteration(P, R, gamma=0.99, tol=1e-8):
    V = np.zeros(P.shape[0])
    while True:
        Q = (P * (R + gamma * V)).sum(axis=2)  # P, R: (S, A, S)
        if np.abs(Q.max(axis=1) - V).max() < tol:
            return Q.max(axis=1)
        V = Q.max(axis=1)
```
