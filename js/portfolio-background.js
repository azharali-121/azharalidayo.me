function initPortfolioBackground() {
    'use strict';

    const hero = document.querySelector('.hero');
    if (!hero) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobileViewport = matchMedia('(max-width: 767px)');
    const entranceDuration = 400;
    const canvas = document.createElement('canvas');
    canvas.className = 'portfolio-background';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: true, powerPreference: 'low-power' });
    if (!gl) return;

    const vertexSource = `
        precision mediump float;
        attribute vec2 aGrid;
        uniform float uTime;
        uniform float uAspect;
        uniform float uRibbon;
        uniform vec2 uPointer;
        varying vec2 vGrid;
        varying float vLight;

        void main() {
            float x = aGrid.x;
            float v = aGrid.y;
            float wide = smoothstep(0.68, 1.25, uAspect);
            float phase = uTime + uRibbon * 1.85;
            float twist = x * 2.35 + phase * 0.55;
            float depth = v * sin(twist) * 0.46 + cos(x * 3.0 + phase) * 0.24;
            float rise = x * 0.61 + sin(x * 3.2 - phase) * 0.20;
            float offset = (uRibbon - 0.5) * 0.26;
            float height = rise + v * cos(twist) * 0.29 + offset;
            float perspective = 1.0 / (1.0 + depth * 0.32);
            vec2 screen = vec2(
                x * mix(1.65, 1.26, wide) + mix(0.16, 0.45, wide),
                height - mix(0.23, 0.34, wide)
            );
            screen *= perspective;
            screen += uPointer * vec2(0.085, 0.055) * perspective;
            gl_Position = vec4(screen, 0.0, 1.0);
            vGrid = aGrid;
            vLight = 0.55 + 0.45 * cos(twist - v * 1.4);
        }
    `;

    const fragmentSource = `
        precision mediump float;
        uniform float uRibbon;
        uniform float uWire;
        varying vec2 vGrid;
        varying float vLight;

        void main() {
            float edge = smoothstep(0.78, 1.0, abs(vGrid.y));
            float fade = smoothstep(-1.0, -0.48, vGrid.x);
            vec3 blue = mix(vec3(0.14, 0.35, 0.98), vec3(0.16, 0.86, 1.0), vLight);
            vec3 color = mix(blue, vec3(0.39, 0.43, 0.98), uRibbon * 0.65);
            float alpha = mix(0.12 + vLight * 0.12, 0.20 + vLight * 0.34 + edge * 0.22, uWire);
            alpha *= fade;
            gl_FragColor = vec4(color * alpha, alpha);
        }
    `;

    function compileShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
        gl.deleteShader(shader);
        return null;
    }

    function buildMesh() {
        const surface = [];
        const wire = [];
        const columns = 64;
        const rows = 16;

        for (let column = 0; column < columns; column++) {
            const left = column * 2 / columns - 1;
            const right = (column + 1) * 2 / columns - 1;
            for (let row = 0; row < rows; row++) {
                const bottom = row * 2 / rows - 1;
                const top = (row + 1) * 2 / rows - 1;
                surface.push(left, bottom, right, bottom, left, top, left, top, right, bottom, right, top);
                wire.push(left, bottom, right, bottom);
                if (column % 4 === 0) wire.push(left, bottom, left, top);
            }
            wire.push(left, 1, right, 1);
        }

        return {
            vertices: new Float32Array([...surface, ...wire]),
            surfaceCount: surface.length / 2,
            wireCount: wire.length / 2
        };
    }

    function initialize() {
        const vertex = compileShader(gl.VERTEX_SHADER, vertexSource);
        const fragment = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
        if (!vertex || !fragment) return null;

        const program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        gl.deleteShader(vertex);
        gl.deleteShader(fragment);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            return null;
        }

        const { vertices, surfaceCount, wireCount } = buildMesh();
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        const grid = gl.getAttribLocation(program, 'aGrid');
        gl.enableVertexAttribArray(grid);
        gl.vertexAttribPointer(grid, 2, gl.FLOAT, false, 0, 0);
        gl.clearColor(0, 0, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        return {
            aspect: gl.getUniformLocation(program, 'uAspect'),
            time: gl.getUniformLocation(program, 'uTime'),
            ribbon: gl.getUniformLocation(program, 'uRibbon'),
            wire: gl.getUniformLocation(program, 'uWire'),
            pointer: gl.getUniformLocation(program, 'uPointer'),
            surfaceCount,
            wireCount
        };
    }

    let scene = initialize();
    if (!scene) return;

    let heroVisible = true;
    let frame = null;
    let lastFrame = 0;
    let entrancePlayed = false;
    let entrance = null;
    let elapsed = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    function draw(timestamp) {
        frame = null;
        if (!scene || document.hidden || !heroVisible) return;
        const previous = lastFrame;
        if (!previous || timestamp - previous >= 30 || reducedMotion.matches) {
            lastFrame = timestamp;
            if (!reducedMotion.matches && !entrance && previous) {
                elapsed += Math.min(timestamp - previous, 50) / 1000;
                pointerX += (targetX - pointerX) * 0.12;
                pointerY += (targetY - pointerY) * 0.12;
            }
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(scene.aspect, canvas.width / canvas.height);
            gl.uniform1f(scene.time, reducedMotion.matches ? 0.85 : elapsed * 0.62);
            gl.uniform2f(scene.pointer, reducedMotion.matches ? 0 : pointerX, reducedMotion.matches ? 0 : pointerY);
            for (let ribbon = mobileViewport.matches ? 0 : 1; ribbon >= 0; ribbon--) {
                gl.uniform1f(scene.ribbon, ribbon);
                gl.uniform1f(scene.wire, 0);
                gl.drawArrays(gl.TRIANGLES, 0, scene.surfaceCount);
                gl.uniform1f(scene.wire, 1);
                gl.drawArrays(gl.LINES, scene.surfaceCount, scene.wireCount);
            }
            if (!entrancePlayed) playEntrance();
        }
        if (!reducedMotion.matches && !entrance) frame = requestAnimationFrame(draw);
    }

    function playEntrance() {
        entrancePlayed = true;
        if (reducedMotion.matches) return;

        // Move the rendered canvas on the compositor before starting the ambient motion.
        entrance = canvas.animate([
            { opacity: 0, transform: 'translate3d(29%, 14%, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ], { duration: entranceDuration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

        function finishEntrance() {
            entrance = null;
            refresh();
        }

        entrance.finished.then(finishEntrance, finishEntrance);
    }

    function refresh() {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastFrame = 0;
        if (scene && !document.hidden && heroVisible) {
            frame = requestAnimationFrame(draw);
        }
    }

    function resize() {
        const scale = Math.min(devicePixelRatio || 1, 1.35);
        const width = Math.max(1, Math.round(hero.clientWidth * scale));
        const height = Math.max(1, Math.round(hero.clientHeight * scale));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
        refresh();
    }

    hero.prepend(canvas);
    resize();
    new ResizeObserver(resize).observe(hero);

    new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        refresh();
    }).observe(hero);

    hero.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        targetX = event.clientX / innerWidth * 2 - 1;
        targetY = 1 - event.clientY / innerHeight * 2;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
    });
    document.addEventListener('visibilitychange', refresh);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) entrance?.cancel();
        refresh();
    });
    mobileViewport.addEventListener('change', refresh);

    canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        scene = null;
        refresh();
    });
    canvas.addEventListener('webglcontextrestored', () => {
        scene = initialize();
        if (scene) resize();
    });
}

// Give the homepage a paint before setting up the decorative WebGL context.
requestAnimationFrame(() => requestAnimationFrame(initPortfolioBackground));
