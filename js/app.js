// CalculatorCore is loaded as a global from CalculatorCore.js
        const editor = document.getElementById('editor');
        const resultValue = document.getElementById('resultValue');
        const expressionPreview = document.getElementById('expressionPreview');

        // ---------- Default operation (segmented control) ----------
        let defaultOp = '+';
        const segmentedEl = document.getElementById('segmented');
        const segments = segmentedEl.querySelectorAll('.segment');
        const highlight = document.getElementById('segmentHighlight');

        function moveHighlight(btn) {
            highlight.style.width = btn.offsetWidth + 'px';
            highlight.style.transform = `translateX(${btn.offsetLeft - 3}px)`;
        }

        segments.forEach((btn) => {
            btn.addEventListener('click', () => {
                segments.forEach((s) => s.classList.remove('active'));
                btn.classList.add('active');
                defaultOp = btn.dataset.op;
                moveHighlight(btn);
                calculate();
            });
        });

        window.addEventListener('resize', () => {
            const active = segmentedEl.querySelector('.segment.active');
            if (active) moveHighlight(active);
        });

        // ---------- Theme toggle (persisted to localStorage) ----------
        const THEME_KEY = 'contas-theme';
        const root = document.documentElement;
        const themeToggle = document.getElementById('themeToggle');

        function reflectToggle(theme) {
            themeToggle.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
        }

        function storeTheme(theme) {
            try {
                localStorage.setItem(THEME_KEY, theme);
            } catch (e) {
                // Storage may be unavailable in some sandboxed preview contexts.
                // The chosen theme still applies for the current session either way.
            }
        }

        // Theme attribute was already set by the inline script in <head>; just sync the switch UI.
        reflectToggle(root.getAttribute('data-theme') || 'light');

        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            reflectToggle(next);
            storeTheme(next);
        });

        // ---------- Calculator logic ----------
        const core = new CalculatorCore();

        function calculate() {
            const text = editor.value;
            core.setDefaultOp(defaultOp);
            const calc = core.calculate(text);

            resultValue.textContent = calc.result;
            expressionPreview.textContent = calc.expression;

            resultValue.classList.remove('pulse');
            void resultValue.offsetWidth;
            resultValue.classList.add('pulse');
            
            localStorage.setItem('notepad-text', text);
        }

        editor.addEventListener('input', calculate);

        // ---------- Dragging logic ----------
        const card = document.querySelector('.result-card');
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        function onPointerDown(e) {
            // Permite apenas o clique esquerdo do mouse ou touch
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            
            isDragging = true;
            
            // Grava a posição atual relativa ao offsetParent (main) ANTES de adicionar a classe "dragging",
            // que altera a escala e poderia dar um pequeno pulo
            initialLeft = card.offsetLeft;
            initialTop = card.offsetTop;
            
            card.classList.add('dragging');
            const rect = card.getBoundingClientRect();
            
            // Fixa as dimensões para evitar que ele estique ao remover right/bottom
            card.style.width = rect.width + 'px';
            card.style.right = 'auto';
            card.style.bottom = 'auto';
            
            // Caso seja mobile e ele estivesse grudado na borda inferior, restaura o raio
            if (window.innerWidth <= 640) {
                card.style.borderRadius = '20px';
            }
            
            // Aplica a posição relativa correta (usando os offsetTop e offsetLeft lidos)
            card.style.left = initialLeft + 'px';
            card.style.top = initialTop + 'px';
            
            startX = e.clientX;
            startY = e.clientY;

            card.setPointerCapture(e.pointerId);
        }

        function onPointerMove(e) {
            if (!isDragging) return;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            let newLeft = initialLeft + dx;
            let newTop = initialTop + dy;
            
            // Container pai (geralmente document.body ou a main)
            const parent = card.offsetParent || document.body;
            
            // Mantém a caixa dentro dos limites do container
            newLeft = Math.max(0, Math.min(parent.clientWidth - card.offsetWidth, newLeft));
            newTop = Math.max(0, Math.min(parent.clientHeight - card.offsetHeight, newTop));
            
            card.style.left = newLeft + 'px';
            card.style.top = newTop + 'px';
        }

        function onPointerUp(e) {
            if (!isDragging) return;
            isDragging = false;
            card.classList.remove('dragging');
            card.releasePointerCapture(e.pointerId);
        }

        card.addEventListener('pointerdown', onPointerDown);
        card.addEventListener('pointermove', onPointerMove);
        card.addEventListener('pointerup', onPointerUp);
        card.addEventListener('pointercancel', onPointerUp);

        // Initial setup
        moveHighlight(segmentedEl.querySelector('.segment.active'));
        calculate();

        window.addEventListener('load', () => {
            const savedText = localStorage.getItem('notepad-text');
            if (savedText !== null) {
                editor.value = savedText;
            }
            calculate();
            editor.focus();
        });

        // ---------- Modal Logic ----------
        const modal = document.getElementById('manualModal');
        const infoBtn = document.getElementById('infoBtn');
        const closeBtn = document.getElementById('closeModalBtn');

        function openModal() {
            modal.classList.add('active');
        }

        function closeModal() {
            modal.classList.remove('active');
        }

        infoBtn.addEventListener('click', openModal);
        closeBtn.addEventListener('click', closeModal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });