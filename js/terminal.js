

(function () {
    'use strict';

    const output = document.getElementById('terminal-output');
    const input = document.getElementById('terminal-input');

    const history = [];
    let historyIndex = -1;
    const simulatedFiles = [
        { name: 'bin', type: 'dir' },
        { name: 'etc', type: 'dir' },
        { name: 'home', type: 'dir' },
        { name: 'usr', type: 'dir' },
        { name: 'var', type: 'dir' },
        { name: 'README.md', type: 'file' },
        { name: 'package.json', type: 'file' },
        { name: 'src', type: 'dir' },
        { name: 'tmp', type: 'dir' },
        { name: 'logo.png', type: 'file' }
    ];
    const userInfo = { name: 'keya', host: 'termix', shell: '/bin/termix-sh' };

    const commands = {
        help: cmdHelp,
        about: cmdAbout,
        date: cmdDate,
        time: cmdTime,
        echo: cmdEcho,
        clear: cmdClear,
        whoami: cmdWhoami,
        calc: cmdCalc,
        history: cmdHistory,
        ls: cmdLs
    };

    function init() {
        printWelcomeBanner();
        input.focus();
        input.addEventListener('keydown', handleKeydown);
        input.addEventListener('input', () => { historyIndex = -1; });
    }

    function print(text, className) {
        const div = document.createElement('div');
        div.className = 'cmd-line output ' + (className || '');
        div.textContent = text;
        output.appendChild(div);
        scrollToBottom();
    }

    function printHTML(html, className) {
        const div = document.createElement('div');
        div.className = 'cmd-line output ' + (className || '');
        div.innerHTML = html;
        output.appendChild(div);
        scrollToBottom();
    }

    function printPromptLine(command) {
        const div = document.createElement('div');
        div.className = 'cmd-line prompt-line';
        div.innerHTML = '<span class="prompt">user@termix:~$</span> ' + escapeHtml(command);
        output.appendChild(div);
        scrollToBottom();
    }

    function scrollToBottom() { output.scrollTop = output.scrollHeight; }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function addToHistory(cmd) {
        if (!cmd.trim()) return;
        if (history.length > 0 && history[history.length - 1] === cmd) return;
        history.push(cmd);
        historyIndex = -1;
    }

    function handleKeydown(e) {
        if (e.key === 'Enter') {
            const raw = input.value;
            printPromptLine(raw);
            addToHistory(raw);
            processCommand(raw);
            input.value = '';
            historyIndex = -1;
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (history.length === 0) return;
            if (historyIndex === -1) historyIndex = history.length - 1;
            else if (historyIndex > 0) historyIndex--;
            input.value = history[historyIndex];
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex === -1) return;
            if (historyIndex < history.length - 1) {
                historyIndex++;
                input.value = history[historyIndex];
            } else {
                historyIndex = -1;
                input.value = '';
            }
        }
        else if (e.key === 'Tab') {
            e.preventDefault();
        }
        else if (e.key === 'Escape') {
            input.value = '';
            historyIndex = -1;
        }
    }

    function processCommand(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return;
        const parts = trimmed.split(/\s+/);
        const cmdName = parts[0].toLowerCase();
        const args = parts.slice(1);
        const handler = commands[cmdName];
        if (handler) {
            try { handler(args, trimmed); } catch (err) {
                print('Error: ' + err.message, 'error');
            }
        } else {
            printHTML('<span class="error">termix: command not found: ' + escapeHtml(cmdName) + '</span><br>' +
                '<span class="system">Type \'help\' to see available commands.</span>', 'error');
        }
    }

    function cmdHelp() {
        printHTML('<div class="cmd-help">' +
            '<div style="color: var(--accent); font-weight: bold; margin-bottom: 6px;">Available Commands:</div>' +
            '<table>' +
            '<tr><td>help</td><td>Show this help message</td></tr>' +
            '<tr><td>about</td><td>Display project information</td></tr>' +
            '<tr><td>date</td><td>Show current date</td></tr>' +
            '<tr><td>time</td><td>Show current time</td></tr>' +
            '<tr><td>echo &lt;text&gt;</td><td>Print custom text back to terminal</td></tr>' +
            '<tr><td>clear</td><td>Clear the terminal screen</td></tr>' +
            '<tr><td>whoami</td><td>Display current user information</td></tr>' +
            '<tr><td>calc &lt;expr&gt;</td><td>Perform a calculation (e.g. calc 10 + 20)</td></tr>' +
            '<tr><td>history</td><td>Show previously executed commands</td></tr>' +
            '<tr><td>ls</td><td>List simulated files and folders</td></tr>' +
            '</table></div>', 'info');
    }

    function cmdAbout() {
        printHTML('<div class="cmd-about">' +
            '<div style="color: var(--accent); font-weight: bold; font-size: 1.1em;">TermiX – Mini Command Line Simulator</div>' +
            '<table>' +
            '<tr><td>Version</td><td>1.0.0</td></tr>' +
            '<tr><td>Author</td><td>Keya Sen</td></tr>' +
            '<tr><td>Language</td><td>C++ (command processing), HTML/CSS/JS (UI)</td></tr>' +
            '<tr><td>Description</td><td>A lightweight in-browser terminal emulator simulating basic shell commands.</td></tr>' +
            '</table></div>', 'info');
    }

    function cmdDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        print(now.toLocaleDateString(undefined, options), 'success');
    }

    function cmdTime() {
        const now = new Date();
        const options = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        print(now.toLocaleTimeString(undefined, options), 'success');
    }

    function cmdEcho(args) {
        if (args.length === 0) { print('', 'system'); }
        else { print(args.join(' '), 'success'); }
    }

    function cmdClear() {
        output.innerHTML = '';
        printWelcomeBanner();
    }

    function cmdWhoami() {
        printHTML('<span class="calc-result">' + userInfo.name + '</span>@' + userInfo.host + '<br>Shell: ' + userInfo.shell, 'success');
    }

    function cmdCalc(args) {
        if (args.length === 0) {
            print('Usage: calc &lt;expression&gt;  (e.g. calc 10 + 20)', 'error');
            return;
        }
        const expression = args.join(' ');
        if (!/^[\d\s\+\-\*\/\(\)\.]+$/.test(expression)) {
            print('Error: invalid characters in expression', 'error');
            return;
        }
        try {
            const result = eval(expression);
            if (result === undefined || isNaN(result)) {
                print('Error: invalid expression', 'error');
            } else {
                printHTML(expression + ' = <span class="calc-result">' + result + '</span>', 'success');
            }
        } catch (e) {
            print('Error: cannot evaluate expression', 'error');
        }
    }

    function cmdHistory() {
        if (history.length === 0) { print('No history yet.', 'system'); return; }
        const lines = history.map(function (cmd, i) { return '  ' + (i + 1) + '  ' + escapeHtml(cmd); }).join('<br>');
        printHTML(lines, 'info');
    }

    function cmdLs() {
        var items = simulatedFiles.map(function (f) {
            var icon = f.type === 'dir' ? '📁' : '📄';
            var cls = f.type === 'dir' ? 'dir' : 'file';
            return '<div class="file-item ' + cls + '">' + icon + ' ' + escapeHtml(f.name) + '</div>';
        }).join('');
        printHTML('<div class="file-list">' + items + '</div>', 'info');
    }

    function printWelcomeBanner() {
        printHTML('<div class="welcome-banner">' +
            'TermiX v1.0.0 – Mini Command Line Simulator<br>' +
            'Type <span style="color: var(--accent); font-weight: bold;">help</span> to see available commands.</div>', 'system');
    }

    /* =========================================
       CRAZY MODE – Chaotic Extensions
       ========================================= */

    let crazyMode = false;
    let matrixInterval = null;
    let confettiInterval = null;
    let glitchInterval = null;
    const audio = document.getElementById('crazy-audio');

    commands.crazy = cmdCrazy;
    commands.chaos = cmdCrazy;
    commands.matrix = cmdMatrix;
    commands.confetti = cmdConfetti;
    commands.hack = cmdHack;
    commands.sl = cmdSL;
    commands.cow = cmdCow;
    commands.neofetch = cmdNeofetch;
    commands.fortune = cmdFortune;
    commands.figlet = cmdFiglet;
    commands.sudo = cmdSudo;
    commands.reboot = cmdReboot;
    commands.shutdown = cmdShutdown;
    commands.rm = cmdRM;

    function cmdCrazy() {
        crazyMode = !crazyMode;
        const body = document.body;
        const matrix = document.getElementById('matrix-canvas');
        const confetti = document.getElementById('confetti-canvas');

        if (crazyMode) {
            body.classList.add('crazy-mode');
            matrix.style.display = 'block';
            confetti.style.display = 'block';
            startMatrix();
            startConfetti();
            startRandomGlitches();
            playCrazyAudio();
            printHTML('<span style="color:#ff00ff; font-weight:bold;">▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬</span><br>' +
                '<span style="color:#ffff00;">CRAZY MODE: ACTIVATED</span><br>' +
                '<span style="color:#00ffff;">The terminal has been compromised. May God have mercy on your soul.</span><br>' +
                '<span style="color:#ff00ff;">Type <b>crazy</b> again to deactivate.</span>', 'error');
        } else {
            body.classList.remove('crazy-mode');
            matrix.style.display = 'none';
            confetti.style.display = 'none';
            stopMatrix();
            stopConfetti();
            stopRandomGlitches();
            stopCrazyAudio();
            printHTML('<span style="color:#00ff41;">Crazy mode deactivated. Terminal restored to sanity (temporarily).</span>', 'success');
        }
    }

    function cmdMatrix() {
        const matrix = document.getElementById('matrix-canvas');
        if (matrix.style.display === 'none' || matrix.style.display === '') {
            matrix.style.display = 'block';
            startMatrix();
            print('Matrix rain initiated. Wake up, Neo...', 'info');
        } else {
            matrix.style.display = 'none';
            stopMatrix();
            print('Matrix rain stopped.', 'success');
        }
    }

    let matrixCtx, matrixCols, matrixDrops, matrixChars;
    function startMatrix() {
        const canvas = document.getElementById('matrix-canvas');
        matrixCtx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        matrixChars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        matrixCols = canvas.width / 20;
        matrixDrops = [];
        for (let i = 0; i < matrixCols; i++) matrixDrops[i] = 1;

        function draw() {
            if (!crazyMode && document.getElementById('matrix-canvas').style.display === 'none') return;
            matrixCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            matrixCtx.fillRect(0, 0, canvas.width, canvas.height);
            matrixCtx.fillStyle = '#0F0';
            matrixCtx.font = '15px monospace';
            for (let i = 0; i < matrixDrops.length; i++) {
                const text = matrixChars.charAt(Math.floor(Math.random() * matrixChars.length));
                matrixCtx.fillText(text, i * 20, matrixDrops[i] * 20);
                if (matrixDrops[i] * 20 > canvas.height && Math.random() > 0.975) matrixDrops[i] = 0;
                matrixDrops[i]++;
            }
        }
        matrixInterval = setInterval(draw, 50);
    }

    function stopMatrix() {
        if (matrixInterval) clearInterval(matrixInterval);
        matrixInterval = null;
        const ctx = document.getElementById('matrix-canvas').getContext('2d');
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    function cmdConfetti() {
        const confetti = document.getElementById('confetti-canvas');
        confetti.style.display = 'block';
        startConfetti();
        print('🎉 CONFETTI EXPLOSION 🎉', 'success');
        setTimeout(() => { confetti.style.display = 'none'; stopConfetti(); }, 4000);
    }

    function startConfetti() {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'];
        for (let i = 0; i < 150; i++) {
            setTimeout(() => createConfetti(colors[Math.floor(Math.random() * colors.length)]), i * 20);
        }
    }

    function stopConfetti() {
        const container = document.getElementById('confetti-canvas');
        const particles = container.querySelectorAll('.confetti');
        particles.forEach(p => p.remove());
    }

    function createConfetti(color) {
        const p = document.createElement('div');
        p.className = 'confetti';
        p.style.background = color;
        p.style.left = Math.random() * 100 + 'vw';
        p.style.animationDuration = (Math.random() * 2 + 1) + 's';
        p.style.transform = `rotate(${Math.random() * 360}deg)`;
        document.getElementById('confetti-canvas').appendChild(p);
        setTimeout(() => p.remove(), 2500);
    }

    function cmdHack(args) {
        const target = args[0] || 'mainframe';
        printHTML('<div class="hack-bar"><div class="hack-fill" id="hack-fill"></div></div>' +
            '<div class="hack-text" id="hack-text">Initializing hack sequence...</div>', 'info');
        const steps = [
            `Scanning ${target} for vulnerabilities...`,
            `Bypassing firewall on ${target}...`,
            `Injecting payload into ${target}...`,
            `Escalating privileges...`,
            `Downloading sensitive data...`,
            `Planting backdoor...`,
            `Covering tracks...`,
            `HACK COMPLETE. ${target} is owned.`
        ];
        let i = 0;
        const fill = document.getElementById('hack-fill');
        const text = document.getElementById('hack-text');
        const hackInterval = setInterval(() => {
            if (i < steps.length) {
                text.textContent = steps[i];
                fill.style.width = ((i + 1) / steps.length * 100) + '%';
                i++;
            } else {
                clearInterval(hackInterval);
                text.textContent = 'ACCESS GRANTED. SYSTEM COMPROMISED.';
                fill.style.background = '#ff0000';
                printHTML('<span style="color:#ff0000; font-weight:bold;">⚠ SYSTEM BREACHED ⚠</span>', 'error');
                if (crazyMode) triggerConfetti();
            }
        }, 400);
    }

    function cmdSL() {
        printHTML('<div class="ascii-box">' +
            '                                          _______        _______\n' +
            '                                     _  /       \\      /       \\\n' +
            '                                    / \\|         |    /         |\n' +
            '                                   |   |   ____  |  |   ____  |\n' +
            '                                   |  |  |      | |  |      | |\n' +
            '                                    \\ |  |      | |  |      | |\n' +
            '                                     \\|__|      |_|  |______|_|\n' +
            '                                      (__________________________)\n' +
            '                                    oo           oo          oo\n' +
            '</div>', 'info');
    }

    function cmdCow(args) {
        const msg = args.length > 0 ? args.join(' ') : 'MOO';
        printHTML('<div class="ascii-box">' +
            ' ' + ' '.repeat(msg.length + 2).replace(/ /g, '_') + '\n' +
            '< ' + msg + ' >\n' +
            ' ' + ' '.repeat(msg.length + 2).replace(/ /g, '-') + '\n' +
            '        \\   ^__^\n' +
            '         \\  (oo)\\_______\n' +
            '            (__)\\       )\\/\\\\\n' +
            '                ||----w |\n' +
                '                ||     ||\n' +
            '</div>', 'info');
    }

    function cmdNeofetch() {
        printHTML('<div class="ascii-box" style="color:#00ffff;">\n' +
            '           .-/+oossssoo+/-.\n' +
            '        :+ssssssssssssssssss+:\n' +
            '      -ssssssssssssssssssssssss-\n' +
            '     :sssssssssssssssssssssssss:\n' +
            '    /sssssssssssssssssssssssss/\n' +
            '   /sssssssssssssssssssssssss/\n' +
            '  /sssssssssssssssssssssssss/\n' +
            '  ssssssssss/TermiX OS/sssssss\n' +
            '  /sssssssssssssssssssssssss/\n' +
            '   /ssssssssssssssssssssssss/\n' +
            '    /sssssssssssssssssssssss/\n' +
            '     :ssssssssssssssssssssss:\n' +
            '      -ssssssssssssssssssssss-\n' +
            '        :+ssssssssssssssssss+:\n' +
            '           .-/+oossssoo+/-.\n' +
            '</div>' +
            '<div style="margin-top:8px;">' +
            '<span style="color:#ff00ff;">OS:</span> TermiX v1.0.0 Crazy Edition<br>' +
            '<span style="color:#ff00ff;">Shell:</span> /bin/termix-sh (chaotic)<br>' +
            '<span style="color:#ff00ff;">User:</span> keya@termix<br>' +
            '<span style="color:#ff00ff;">Terminal:</span> HTML/CSS/JS + C++ (WASM optional)<br>' +
            '<span style="color:#ff00ff;">Status:</span> COMPROMISED<br>' +
            '</div>', 'info');
    }

    function cmdFortune() {
        const fortunes = [
            'You will encounter a segfault in your near future.',
            'The matrix has you. Follow the white rabbit.',
            'Have you tried turning it off and on again?',
            'rm -rf / is not a solution. (It is, actually.)',
            'Your code works. Do not touch it.',
            'There are 10 types of people: those who understand binary, and those who don\'t.',
            'ERROR: Chair not found. Please insert a human and try again.',
            'sudo: you are not worthy.',
            '404: Sanity not found.',
            'The bug is not in the code. The bug is in you.',
            'It works on my machine.',
            'This is fine. (It is not fine.)',
            'Press any key to continue... or don\'t.',
            'You have been visited by the C++ fairy. Your code will now leak memory.',
            'malloc(0) returns success. Trust nothing.',
        ];
        const f = fortunes[Math.floor(Math.random() * fortunes.length)];
        print(f, 'info');
    }

    function cmdFiglet(args) {
        const text = args.length > 0 ? args.join(' ') : 'TERMIX';
        printHTML('<div class="ascii-box" style="color:#00ffff;">' +
            '  _   _      _ _        __        __         _     _ _ _\n' +
            ' | \\ | |    | | |       \\ \\      / /        | |   | (_) |\n' +
            ' |  \\| | ___| | | ___    \\ \\ \\ / /__  _ __ | | __| |_| |\n' +
            ' | . ` |/ _ \\ | |/ _ \\    \\ \\ V / _ \\| \'_ \\| |/ _` | | |\n' +
            ' | |\\  |  __/ | | (_) |    \\  /\\ (_) | | | | | (_| | | |\n' +
            ' |_| \\_|\\___|_|_|\\___/      \\/  \\___/|_| |_|_|\\__,_|_|_|\n' +
            '</div>', 'info');
    }

    function cmdSudo(args) {
        print(`[sudo] password for keya: `, 'system');
        print('Sorry, try again.', 'error');
        print('sudo: 3 incorrect password attempts', 'error');
        if (crazyMode) triggerConfetti();
    }

    function cmdReboot() {
        print('Rebooting system...', 'system');
        setTimeout(() => print('Failed. The system is possessed.', 'error'), 1000);
        setTimeout(() => { if (crazyMode) cmdCrazy(); }, 1500);
    }

    function cmdShutdown(args) {
        const secs = args[0] || 60;
        print(`Shutdown scheduled in ${secs} seconds.`, 'system');
        print('Type \'shutdown -c\' to cancel.', 'info');
    }

    function cmdRM(args) {
        const target = args.join(' ');
        if (target === '/' || target === '-rf /' || target === '/ --no-preserve-root') {
            printHTML('<span style="color:#ff0000; font-weight:bold; font-size:1.2em;">⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠⚠</span>', 'error');
            printHTML('<span style="color:#ffff00;">rm -rf / detected.</span>', 'error');
            printHTML('<span style="color:#00ff00;">Deleting everything...</span>', 'error');
            setTimeout(() => printHTML('<span style="color:#ff0000;">Everything is gone. Goodbye.</span>', 'error'), 800);
            setTimeout(() => { document.body.innerHTML = '<div style="text-align:center; padding-top:20vh; color:#ff0000; font-family:monospace; font-size:2em;">SYSTEM DESTROYED</div>'; }, 1500);
        } else {
            print(`rm: cannot remove '${target}': No such file or directory`, 'error');
        }
    }

    function startRandomGlitches() {
        glitchInterval = setInterval(() => {
            if (!crazyMode) return;
            const lines = document.querySelectorAll('.cmd-line');
            if (lines.length === 0) return;
            const line = lines[Math.floor(Math.random() * lines.length)];
            const effects = ['invert', 'flip', 'blur', 'spin'];
            const effect = effects[Math.floor(Math.random() * effects.length)];
            line.style.filter = effect === 'invert' ? 'invert(1)' : effect === 'blur' ? 'blur(2px)' : '';
            line.style.transform = effect === 'flip' ? 'scaleX(-1)' : effect === 'spin' ? 'rotate(180deg)' : '';
            setTimeout(() => { line.style.filter = ''; line.style.transform = ''; }, 300);
        }, 800);
    }

    function stopRandomGlitches() {
        if (glitchInterval) clearInterval(glitchInterval);
        glitchInterval = null;
    }

    function playCrazyAudio() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'square';
            osc.frequency.setValueAtTime(200, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.5);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
            osc.start();
            osc.stop(ctx.currentTime + 1);
        } catch (e) {}
    }

    function stopCrazyAudio() {}

    const funnyErrors = [
        'command not found. Did you mean to rage quit?',
        'command not found. Even the terminal is confused.',
        'command not found. This is not the command you are looking for.',
        'command not found. Try pressing random keys instead.',
        'command not found. Have you considered becoming a farmer?',
        'command not found. The void stares back.',
        'command not found. Your terminal is judging you.',
    ];

    const _origProcessCommand = processCommand;
    processCommand = function(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return;
        const parts = trimmed.split(/\s+/);
        const cmdName = parts[0].toLowerCase();
        if (!commands[cmdName]) {
            const funny = funnyErrors[Math.floor(Math.random() * funnyErrors.length)];
            printHTML(`<span class="error">termix: ${cmdName}: ${funny}</span>`, 'error');
            if (crazyMode && Math.random() > 0.7) triggerConfetti();
            return;
        }
        _origProcessCommand(raw);
    };

    function triggerConfetti() {
        const confetti = document.getElementById('confetti-canvas');
        confetti.style.display = 'block';
        startConfetti();
        setTimeout(() => { confetti.style.display = 'none'; stopConfetti(); }, 3000);
    }

    init();
})();