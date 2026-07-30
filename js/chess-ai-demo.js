'use strict';

// Lightweight, illustrative chess search-tree size estimator (not a real
// engine benchmark) - lets a visitor plug in a branching factor/depth and
// see how naive brute-force node counts compare to a simple pruning
// estimate.
(function () {
    const bfEl = document.getElementById('bf-input');
    const dEl = document.getElementById('depth-input');
    const btn = document.getElementById('compare-btn');
    const naiveNodesEl = document.getElementById('naive-nodes');
    const optNodesEl = document.getElementById('opt-nodes');
    const naiveTimeEl = document.getElementById('naive-time');
    const optTimeEl = document.getElementById('opt-time');
    if (!bfEl || !dEl || !btn) return;

    // Assume ~0.02 ms per position (simulated work)
    const msPerNode = 0.02;

    function formatNumber(n) {
        return n.toLocaleString('en-US');
    }

    function estimate(bf, depth) {
        const naive = Math.pow(bf, depth);
        // Simple pruning estimate (~40% of naive work). Not exact, just illustrative.
        const optimized = Math.round(naive * 0.4);
        return {
            naive,
            optimized,
            naiveMs: naive * msPerNode,
            optMs: optimized * msPerNode,
        };
    }

    btn.addEventListener('click', () => {
        const bf = Math.max(2, Math.min(40, parseInt(bfEl.value || '20', 10)));
        const d = Math.max(2, Math.min(6, parseInt(dEl.value || '4', 10)));
        const { naive, optimized, naiveMs, optMs } = estimate(bf, d);
        naiveNodesEl.textContent = formatNumber(naive);
        optNodesEl.textContent = formatNumber(optimized);
        naiveTimeEl.textContent = `${naiveMs.toFixed(2)} ms`;
        optTimeEl.textContent = `${optMs.toFixed(2)} ms`;
    });
})();
