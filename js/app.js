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

        // ---------- Visual Viewport & Keyboard Offset Handler ----------
        function clampCardPosition() {
            if (!card || !card.style.top || !card.style.left) return;
            const maxW = window.innerWidth;
            const maxH = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
            const padding = 12;
            const headerEl = document.querySelector('header');
            const minTop = headerEl ? (headerEl.getBoundingClientRect().bottom + padding) : padding;
            
            let currentLeft = parseFloat(card.style.left) || padding;
            let currentTop = parseFloat(card.style.top) || minTop;
            
            const maxLeft = Math.max(padding, maxW - card.offsetWidth - padding);
            const maxTop = Math.max(minTop, maxH - card.offsetHeight - padding);
            
            currentLeft = Math.max(padding, Math.min(maxLeft, currentLeft));
            currentTop = Math.max(minTop, Math.min(maxTop, currentTop));
            
            card.style.left = currentLeft + 'px';
            card.style.top = currentTop + 'px';
        }

        function updateViewport() {
            if (window.visualViewport) {
                const vv = window.visualViewport;
                // Calculate virtual keyboard height (difference between window height and visual viewport)
                const keyboardHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
                
                document.documentElement.style.setProperty('--keyboard-offset', `${Math.round(keyboardHeight)}px`);
                
                if (keyboardHeight > 50) {
                    document.body.classList.add('keyboard-open');
                } else {
                    document.body.classList.remove('keyboard-open');
                }
            }
            
            clampCardPosition();
        }

        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', updateViewport);
            window.visualViewport.addEventListener('scroll', updateViewport);
        }
        window.addEventListener('resize', updateViewport);

        // ---------- Dragging logic (Mobile & Desktop) ----------
        const card = document.querySelector('.result-card');
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        function onPointerDown(e) {
            // Permite apenas o clique esquerdo do mouse ou touch
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            
            isDragging = true;
            
            // Grava a posição visual exata na tela antes de iniciar o drag
            const rect = card.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;
            
            card.classList.add('dragging');
            card.style.position = 'fixed';
            card.style.right = 'auto';
            card.style.bottom = 'auto';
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
            
            const maxW = window.innerWidth;
            const maxH = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
            const padding = 12;
            const headerEl = document.querySelector('header');
            const minTop = headerEl ? (headerEl.getBoundingClientRect().bottom + padding) : padding;
            
            const maxLeft = Math.max(padding, maxW - card.offsetWidth - padding);
            const maxTop = Math.max(minTop, maxH - card.offsetHeight - padding);
            
            newLeft = Math.max(padding, Math.min(maxLeft, newLeft));
            newTop = Math.max(minTop, Math.min(maxTop, newTop));
            
            card.style.left = newLeft + 'px';
            card.style.top = newTop + 'px';
        }

        function onPointerUp(e) {
            if (!isDragging) return;
            isDragging = false;
            card.classList.remove('dragging');
            try {
                card.releasePointerCapture(e.pointerId);
            } catch (err) {}
        }

        card.addEventListener('pointerdown', onPointerDown);
        card.addEventListener('pointermove', onPointerMove);
        card.addEventListener('pointerup', onPointerUp);
        card.addEventListener('pointercancel', onPointerUp);

        // Initial setup
        updateViewport();
        moveHighlight(segmentedEl.querySelector('.segment.active'));
        calculate();

        window.addEventListener('load', () => {
            const savedText = localStorage.getItem('notepad-text');
            if (savedText !== null) {
                editor.value = savedText;
            }
            calculate();
            updateViewport();
            // Don't auto-focus on mobile to prevent unwanted immediate keyboard popup on page load
            if (window.innerWidth > 640) {
                editor.focus();
            }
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