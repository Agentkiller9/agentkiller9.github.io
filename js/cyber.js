/* ============================================================
   cyber.js — interactive cybersecurity layer
   Matrix rain · boot sequence · hero intro · intel ticker ·
   live terminal · command palette (Ctrl+K) · easter eggs
   Every module feature-detects its DOM, so this file is safe
   to include on every page.
   ============================================================ */
(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onReady = fn => (document.readyState !== 'loading')
        ? fn()
        : document.addEventListener('DOMContentLoaded', fn);

    const IS_INDEX = /(?:^|\/)(index\.html)?$/.test(location.pathname);
    const PREFIX = IS_INDEX ? '' : 'index.html';

    /* ------------------------------------------------------------
       Shared profile data (single source for terminal + palette)
       ------------------------------------------------------------ */
    const P = {
        name: 'Mugtaba Shaikeldin',
        title: 'Cybersecurity Specialist · Penetration Tester · DFIR Practitioner',
        email: 'mujtabaeisa9@gmail.com',
        github: 'https://github.com/Agentkiller9',
        linkedin: 'https://www.linkedin.com/in/mugtaba-shaikeldin/',
        htb: 'https://app.hackthebox.com/public/users/2433757',
        flag: 'MUGTABA{h1r3_m3_b3f0r3_s0m30n3_3ls3_d03s}'
    };

    /* ============================================================
       1. MATRIX RAIN (canvas, self-injected)
       ============================================================ */
    function matrixRain() {
        if (reduceMotion) return;
        const canvas = document.createElement('canvas');
        canvas.id = 'matrix-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.prepend(canvas);
        const ctx = canvas.getContext('2d');

        const CHARS = 'アイウエオカキクケコサシスセソ0123456789ABCDEF$#@%&{}<>/\\|;:~^';
        let cols = 0, drops = [], fontSize = 16, last = 0;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            fontSize = window.innerWidth < 640 ? 13 : 16;
            cols = Math.floor(canvas.width / (fontSize * 1.4));
            drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -50));
        }
        resize();
        window.addEventListener('resize', resize);

        function frame(ts) {
            requestAnimationFrame(frame);
            if (document.hidden) return;
            if (ts - last < 66) return; /* ~15fps is plenty for ambience */
            last = ts;

            ctx.fillStyle = 'rgba(5, 5, 7, 0.12)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = fontSize + 'px monospace';

            for (let i = 0; i < cols; i++) {
                const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
                const x = i * fontSize * 1.4;
                const y = drops[i] * fontSize;
                /* head char brighter, tail dimmer */
                ctx.fillStyle = Math.random() > 0.92
                    ? 'rgba(255, 90, 90, 0.55)'
                    : 'rgba(255, 42, 42, 0.16)';
                ctx.fillText(ch, x, y);
                if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            }
        }
        requestAnimationFrame(frame);
    }

    /* ============================================================
       2. SCROLL PROGRESS BAR (self-injected)
       ============================================================ */
    function scrollProgress() {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.prepend(bar);
        const update = () => {
            const h = document.documentElement;
            const max = h.scrollHeight - h.clientHeight;
            bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* ============================================================
       3. BOOT SEQUENCE (index only, once per session)
       ============================================================ */
    function bootSequence() {
        const el = document.getElementById('boot-screen');
        if (!el) return;
        if (reduceMotion || sessionStorage.getItem('booted')) { el.remove(); return; }
        sessionStorage.setItem('booted', '1');

        const LINES = [
            ['ok',   'Initializing mugtaba.sec kernel 5.0.0-offsec'],
            ['ok',   'Loading modules: pentest.ko  dfir.ko  redteam.ko'],
            ['ok',   'Mounting /dev/skills on /opt/arsenal'],
            ['ok',   'Starting threat-hunting daemon [hayabusa]'],
            ['warn', 'Unrecognized session detected — fingerprinting...'],
            ['ok',   'Verdict: probably a recruiter. Access granted.'],
            ['ok',   'Launching portfolio v2.0 _']
        ];

        el.classList.add('active');
        el.innerHTML = '<div class="boot-inner" id="boot-inner"></div><p class="boot-skip">click anywhere to skip</p>';
        const inner = el.querySelector('#boot-inner');
        let idx = 0, done = false;

        function finish() {
            if (done) return;
            done = true;
            el.classList.add('boot-out');
            setTimeout(() => el.remove(), 450);
        }
        function next() {
            if (done) return;
            if (idx >= LINES.length) { setTimeout(finish, 350); return; }
            const [kind, text] = LINES[idx++];
            const row = document.createElement('p');
            row.className = 'boot-line';
            row.innerHTML = kind === 'warn'
                ? '<span class="b-warn">[ WARN ]</span> ' + text
                : '<span class="b-ok">[  OK  ]</span> ' + text;
            inner.appendChild(row);
            setTimeout(next, 130 + Math.random() * 110);
        }
        el.addEventListener('click', finish);
        document.addEventListener('keydown', finish, { once: true });
        setTimeout(next, 200);
        /* hard cap so it can never trap the visitor */
        setTimeout(finish, 3200);
    }

    /* ============================================================
       4. HERO — role cycler
       ============================================================ */
    function heroIntro() {
        const roleEl = document.getElementById('role-cycler');
        if (!roleEl) return;
        const ROLES = [
            'Penetration Tester', 'DFIR Practitioner', 'Red Teamer',
            'Threat Hunter', 'SOC Analyst', 'CTF Author'
        ];
        if (reduceMotion) { roleEl.textContent = ROLES.join(' · '); return; }

        let ri = 0, ci = 0, deleting = false;
        function tick() {
            const word = ROLES[ri];
            ci += deleting ? -1 : 1;
            roleEl.textContent = word.substring(0, ci);
            let delay = deleting ? 35 : 70;
            if (!deleting && ci === word.length) { delay = 1600; deleting = true; }
            else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % ROLES.length; delay = 300; }
            setTimeout(tick, delay);
        }
        setTimeout(tick, 900);
    }

    /* ============================================================
       5. INTEL TICKER
       ============================================================ */
    function intelTicker() {
        const wrap = document.getElementById('intel-ticker');
        if (!wrap) return;
        const ITEMS = [
            ['CRIT', 'Domain Admin achieved on live production AD — authorised internal engagement'],
            ['CERT', 'eJPTv2 — INE Security · verified'],
            ['ALRT', 'Active cloud-server breach detected & escalated during SecOps internship'],
            ['CERT', 'ICCA — INE Certified Cloud Associate · verified'],
            ['CERT', 'HTB CJCA — Certified Junior Cybersecurity Associate · Dec 2026'],
            ['LOAD', 'HTB CPTS — certification in progress · 2026'],
            ['RLSE', 'Jinsoku v5.1.0 — self-hosted DFIR workbench · production ready'],
            ['LAB',  'AD-Playground — 31 Active Directory attack labs · 7 chained scenarios'],
            ['INFR', 'edo — WireGuard + Docker CTF range with per-team network isolation'],
            ['OPS',  'Security Engineer @ Aswant Solution — Kaspersky / KUMA / XDR · MS Defender E5'],
            ['OPS',  'Former Head of SecOps Functional Unit @ APU — led internal pentests'],
            ['CTF',  'Authored 10+ boot-to-root CTF challenges @ CyberNexus · cynx.fun'],
            ['STAT', 'Open to remote roles worldwide · onsite in Saudi Arabia']
        ];
        const KIND = { CRIT: 'tk-crit', ALRT: 'tk-crit', CERT: 'tk-ok', RLSE: 'tk-ok', LOAD: 'tk-load', LAB: 'tk-info', INFR: 'tk-info', OPS: 'tk-info', CTF: 'tk-info', STAT: 'tk-ok' };
        const html = ITEMS.map(([k, t]) =>
            `<span class="tk-item"><span class="tk-label ${KIND[k]}">[${k}]</span>${t}</span>`
        ).join('');
        /* duplicated for a seamless loop */
        wrap.innerHTML = `<div class="ticker-track${reduceMotion ? ' no-anim' : ''}">${html}${html}</div>`;
    }

    /* ============================================================
       6. LIVE TERMINAL
       ============================================================ */
    function liveTerminal() {
        const out = document.getElementById('term-output');
        const input = document.getElementById('term-input');
        const shell = document.getElementById('live-term');
        if (!out || !input || !shell) return;

        const PROMPT = 'visitor@mugtaba.sec:~$';
        let history = [], hIdx = -1, skillsCache = null;

        const BANNER = [
            ' __  __ _   _  ___ _____ _   ___   _   ',
            '|  \\/  | | | |/ __|_   _/_\\ | _ ) /_\\  ',
            '| |\\/| | |_| | (_ | | |/ _ \\| _ \\/ _ \\ ',
            '|_|  |_|\\___/ \\___| |_/_/ \\_\\___/_/ \\_\\'
        ];

        const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        function println(html, cls = '') {
            const div = document.createElement('div');
            div.className = 'term-o ' + cls;
            div.innerHTML = html === '' ? '&nbsp;' : html;
            out.appendChild(div);
            while (out.children.length > 500) out.removeChild(out.firstChild);
            out.scrollTop = out.scrollHeight;
        }
        const block = (lines, cls = '') => lines.forEach(l => println(l, cls));
        const link = (href, label) => `<a href="${href}" target="_blank" rel="noopener" class="term-link">${label}</a>`;

        function printBanner() {
            BANNER.forEach(l => println(`<span class="t-red">${esc(l)}</span>`, 'term-pre'));
            println('');
            println(`<span class="t-dim">${P.title}</span>`);
            println(`<span class="t-dim">Type</span> <span class="t-red">help</span> <span class="t-dim">to list commands. Hackers may find undocumented ones.</span>`);
            println('');
        }

        const CMDS = {
            help() {
                block([
                    '<span class="t-white">Available commands:</span>',
                    '  <span class="t-red">whoami</span>       target profile',
                    '  <span class="t-red">skills</span>       list the arsenal',
                    '  <span class="t-red">experience</span>   work history',
                    '  <span class="t-red">certs</span>        certifications &amp; status',
                    '  <span class="t-red">projects</span>     featured builds',
                    '  <span class="t-red">nmap</span>         scan mugtaba.sec',
                    '  <span class="t-red">contact</span>      open a channel',
                    '  <span class="t-red">cv</span>           download the CV (region/role picker)',
                    '  <span class="t-red">social</span>       GitHub · LinkedIn · HTB',
                    '  <span class="t-red">ls</span> / <span class="t-red">cat</span>     poke around the filesystem',
                    '  <span class="t-red">banner</span>       reprint the banner',
                    '  <span class="t-red">clear</span>        wipe the screen',
                    '<span class="t-dim">  ...plus a few undocumented ones. You\'re on a hacker\'s site — enumerate.</span>'
                ]);
            },
            whoami() {
                block([
                    `<span class="t-white">${P.name}</span> — ${P.title}`,
                    'Security Engineer @ Aswant Solution · BSc (Hons) Cybersecurity, APU/DMU (2026)',
                    'Former Head of the SecOps Functional Unit @ APU.',
                    'Deploys and defends enterprise security stacks by day; breaks into Active Directory by night.'
                ]);
            },
            id() {
                println('uid=1337(mugtaba) gid=1337(pentest) groups=1337(pentest),4625(dfir),4104(soc),1055(redteam),31337(ctf)');
            },
            async skills() {
                try {
                    if (!skillsCache) skillsCache = await (await fetch('skills.json')).json();
                    skillsCache.forEach(cat => {
                        println(`<span class="t-red">${esc(cat.category)}</span>`);
                        println(`  ${cat.skills.map(esc).join(' · ')}`, 't-dim');
                    });
                } catch { println('error: arsenal is classified (fetch failed)', 't-warn'); }
            },
            experience() {
                block([
                    '<span class="t-red t-date">Sep 2026 – now</span>Security Engineer @ Aswant Solution — Kaspersky · KATA · KUMA · XDR · MS Defender E5',
                    '<span class="t-red t-date">Feb – Aug 2026</span>Head of SecOps Functional Unit @ APU — led internal pentests (web + AD)',
                    '<span class="t-red t-date">Oct 2025 – Feb 2026</span>SecOps Functional Unit Member @ APU — red-team engagements · blue-team detections',
                    '<span class="t-red t-date">Jun – Oct 2025</span>Security Operations Intern @ APU — Domain Admin on prod AD · caught a live cloud breach',
                    '<span class="t-red t-date">Dec 2024 – Aug 2026</span>Technical Assistant @ APU — 100+ workstations · AD/DNS workshop author',
                    '<span class="t-red t-date">Aug 2025 – Aug 2026</span>Board Director &amp; CTF author @ CyberNexus (cynx.fun)'
                ]);
            },
            certs() {
                block([
                    '<span class="t-ok">[ACTIVE]</span>      eJPTv2 — INE Security',
                    '<span class="t-ok">[ACTIVE]</span>      ICCA — INE Certified Cloud Associate',
                    '<span class="t-ok">[ACTIVE]</span>      HTB CJCA — Certified Junior Cybersecurity Associate · Dec 2026',
                    '<span class="t-load">[IN PROGRESS]</span> HTB CPTS — Certified Penetration Testing Specialist · 2026'
                ]);
            },
            projects() {
                block([
                    `<span class="t-red">Jinsoku v5.1.0</span> — self-hosted DFIR workbench (FastAPI + React) ${link('https://github.com/Agentkiller9/Jinsoku', '[repo]')}`,
                    `<span class="t-red">edo</span> — CTF range orchestrator · WireGuard + Docker isolation ${link('https://github.com/Agentkiller9/edo', '[repo]')}`,
                    `<span class="t-red">edo-plugin</span> — CTFd per-team containers · root daemon split ${link('https://github.com/Agentkiller9/edo-plugin', '[repo]')}`,
                    `<span class="t-red">AD-Playground</span> — vulnerable AD lab · 31 technique labs ${link('https://github.com/Agentkiller9/AD-Playground', '[repo]')}`,
                    `<span class="t-red">ThreatVEX</span> — SBOM → CVSS/EPSS/KEV triage pipeline <span class="t-dim">[private]</span>`,
                    `<span class="t-dim">full list → ${link('projects.html', 'projects.html')}</span>`
                ]);
            },
            nmap() {
                block([
                    '<span class="t-dim">Starting Nmap 7.94 ( https://nmap.org ) — authorised scan</span>',
                    'Nmap scan report for mugtaba.sec (10.13.37.1)',
                    '<span class="t-white">PORT      STATE  SERVICE        VERSION</span>',
                    '<span class="t-ok">22/tcp    open</span>   ssh            hardened · key-only auth',
                    '<span class="t-ok">80/tcp    open</span>   http           portfolio v2.0 (you are here)',
                    '<span class="t-ok">443/tcp   open</span>   https          Jinsoku DFIR workbench v5.1.0',
                    '<span class="t-ok">445/tcp   open</span>   microsoft-ds   AD-Playground — intentionally vulnerable ;)',
                    '<span class="t-ok">1337/tcp  open</span>   elite          CTF challenge factory (cynx.fun)',
                    '<span class="t-ok">51820/udp open</span>   wireguard      edo — CTF range · per-team isolation enforced',
                    '<span class="t-ok">5601/tcp  open</span>   kibana         home SOC — Elastic SIEM lab',
                    '<span class="t-dim">Nmap done: 1 host up — all services patched, all monitored.</span>'
                ], 'term-pre');
            },
            contact() {
                block([
                    `email    → ${link('mailto:' + P.email, P.email)}`,
                    `linkedin → ${link(P.linkedin, 'mugtaba-shaikeldin')}`,
                    `form     → ${link('contact.html', 'contact.html')}`,
                    '<span class="t-dim">response time: usually &lt; 24h</span>'
                ]);
            },
            social() {
                block([
                    `github   → ${link(P.github, '@Agentkiller9')}`,
                    `linkedin → ${link(P.linkedin, 'mugtaba-shaikeldin')}`,
                    `htb      → ${link(P.htb, 'hackthebox profile')}`
                ]);
            },
            cv() {
                const btn = document.getElementById('download-cv');
                if (btn) { println('Opening CV selector — pick a region and role.', 't-ok'); btn.click(); }
                else location.href = 'index.html#hire';
            },
            ls() {
                println('about.md   skills/   experience.log   certs/   projects/   blog/   <span class="t-red">flag.txt</span>   hire_me.sh');
            },
            cat(arg) {
                if (!arg) { println('usage: cat &lt;file&gt;', 't-dim'); return; }
                if (/flag/.test(arg)) {
                    block([
                        `<span class="t-ok">${P.flag}</span>`,
                        '<span class="t-dim">Nice enumeration. Mention this flag when you reach out — proof you actually explored.</span>'
                    ]);
                } else if (/about/.test(arg)) { CMDS.whoami(); }
                else if (/hire/.test(arg)) { println('#!/bin/bash — try: <span class="t-red">sudo hire-me</span>', 't-dim'); }
                else println(`cat: ${esc(arg)}: No such file or directory`, 't-warn');
            },
            sudo(arg) {
                if (/hire-?me/.test(arg || '')) {
                    block([
                        '<span class="t-dim">[sudo] password for visitor: **********</span>',
                        '<span class="t-ok">Access granted. Executing recruitment protocol...</span>',
                        '  → availability : <span class="t-white">open to opportunities</span>',
                        '  → regions      : <span class="t-white">remote (worldwide) · onsite (Saudi Arabia)</span>',
                        '  → roles        : <span class="t-white">Pentest / Red Team · SOC / DFIR</span>',
                        `  → channel      : ${link('mailto:' + P.email + '?subject=Recruitment%20protocol%20initiated', P.email)}`,
                        '<span class="t-ok">Protocol armed. Your move.</span>'
                    ]);
                } else println('visitor is not in the sudoers file. This incident will be reported. (Try: sudo hire-me)', 't-warn');
            },
            uname() {
                println('MugtabaOS 5.0.0-offsec #1 SMP PREEMPT x86_64 GNU/Linux — hardened kernel, softer handshake.');
            },
            hack() {
                println('Initializing exploit chain... <span class="t-dim">just kidding. All my hacking is authorised — ask my references.</span>');
            },
            banner() { printBanner(); },
            clear() { out.innerHTML = ''; },
            exit() { println('There is no escape. Type <span class="t-red">cv</span> instead.', 't-dim'); },
            htb() { println(`hackthebox → ${link(P.htb, 'app.hackthebox.com/public/users/2433757')}`); }
        };
        /* aliases */
        CMDS.exp = CMDS.history = CMDS.experience;
        CMDS.resume = CMDS.cv;
        CMDS.arsenal = CMDS.skills;
        CMDS.certifications = CMDS.certs;
        CMDS.email = CMDS.contact;
        CMDS.man = CMDS['--help'] = CMDS.help;

        function run(raw) {
            const line = raw.trim();
            println(`<span class="t-prompt">${PROMPT}</span> <span class="t-white">${esc(line)}</span>`);
            if (!line) return;
            history.push(line); hIdx = history.length;

            if (/^rm\s+-rf\s+\/?/.test(line)) { println('rm: permission denied — nice try. Attempt logged to the SIEM. 😉', 't-warn'); return; }

            const [cmd, ...rest] = line.split(/\s+/);
            const fn = CMDS[cmd.toLowerCase()];
            if (fn) fn(rest.join(' '));
            else println(`command not found: ${esc(cmd)} — try <span class="t-red">help</span>`, 't-warn');
        }

        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') { run(input.value); input.value = ''; }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx] || ''; }
            else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = (hIdx < history.length - 1) ? history[++hIdx] : (hIdx = history.length, ''); }
            else if (e.key === 'Tab') {
                e.preventDefault();
                const v = input.value.toLowerCase();
                if (!v) return;
                const match = Object.keys(CMDS).find(c => c.startsWith(v));
                if (match) input.value = match;
            }
        });
        shell.addEventListener('click', e => {
            if (window.getSelection().toString()) return; /* let them copy text */
            if (e.target.closest('a')) return;
            input.focus({ preventScroll: true });
        });

        printBanner();
    }

    /* ============================================================
       7. COMMAND PALETTE (Ctrl+K / ⌘K, all pages)
       ============================================================ */
    function commandPalette() {
        const anchor = id => IS_INDEX ? '#' + id : PREFIX + '#' + id;
        const ITEMS = [
            { icon: 'fa-file-arrow-down', label: 'Download CV', hint: 'region / role picker', act() {
                const btn = document.getElementById('download-cv');
                if (btn) btn.click(); else location.href = PREFIX + '#hire';
            } },
            { icon: 'fa-envelope', label: 'Email Mugtaba', hint: P.email, act: () => location.href = 'mailto:' + P.email },
            { icon: 'fa-terminal', label: 'Interactive terminal', hint: 'try sudo hire-me', act: () => location.href = anchor('terminal-section') },
            { icon: 'fa-user-secret', label: 'About', hint: 'section', act: () => location.href = anchor('about') },
            { icon: 'fa-toolbox', label: 'Arsenal / skills', hint: 'section', act: () => location.href = anchor('skills') },
            { icon: 'fa-timeline', label: 'Experience', hint: 'section', act: () => location.href = anchor('experience') },
            { icon: 'fa-certificate', label: 'Certifications', hint: 'section', act: () => location.href = anchor('certifications') },
            { icon: 'fa-crosshairs', label: 'Case studies', hint: 'Domain Admin · cloud breach', act: () => location.href = anchor('highlights') },
            { icon: 'fa-handshake', label: 'Hire me', hint: 'availability + CTA', act: () => location.href = anchor('hire') },
            { icon: 'fa-diagram-project', label: 'Projects', hint: 'page', act: () => location.href = 'projects.html' },
            { icon: 'fa-feather', label: 'Blog', hint: 'page', act: () => location.href = 'blog.html' },
            { icon: 'fa-paper-plane', label: 'Contact', hint: 'page', act: () => location.href = 'contact.html' },
            { icon: 'fa-github', fab: true, label: 'GitHub', hint: '@Agentkiller9', act: () => window.open(P.github, '_blank') },
            { icon: 'fa-linkedin', fab: true, label: 'LinkedIn', hint: 'mugtaba-shaikeldin', act: () => window.open(P.linkedin, '_blank') },
            { icon: 'fa-cube', label: 'Hack The Box profile', hint: 'live rank', act: () => window.open(P.htb, '_blank') }
        ];

        const overlay = document.createElement('div');
        overlay.className = 'cmdk-overlay';
        overlay.innerHTML = `
            <div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="Command palette">
                <div class="cmdk-input-row">
                    <span class="t-prompt">$</span>
                    <input type="text" class="cmdk-input" placeholder="run a command... (esc to close)" aria-label="Search commands">
                    <kbd class="cmdk-kbd">esc</kbd>
                </div>
                <div class="cmdk-list" role="listbox"></div>
            </div>`;
        document.body.appendChild(overlay);

        const fab = document.createElement('button');
        fab.className = 'cmdk-fab';
        fab.type = 'button';
        fab.setAttribute('aria-label', 'Open command palette');
        fab.innerHTML = '<i class="fas fa-terminal" aria-hidden="true"></i><span>ctrl K</span>';
        document.body.appendChild(fab);

        const inputEl = overlay.querySelector('.cmdk-input');
        const listEl = overlay.querySelector('.cmdk-list');
        let filtered = ITEMS, sel = 0, open = false;

        function render() {
            listEl.innerHTML = filtered.length ? '' : '<p class="cmdk-empty">no results — command not found</p>';
            filtered.forEach((item, i) => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = 'cmdk-item' + (i === sel ? ' sel' : '');
                row.setAttribute('role', 'option');
                row.innerHTML = `<i class="${item.fab ? 'fab' : 'fas'} ${item.icon}" aria-hidden="true"></i>
                    <span class="cmdk-label">${item.label}</span><span class="cmdk-hint">${item.hint}</span>`;
                row.addEventListener('click', () => { close(); item.act(); });
                row.addEventListener('mousemove', () => { sel = i; paint(); });
                listEl.appendChild(row);
            });
        }
        function paint() {
            [...listEl.children].forEach((el, i) => el.classList && el.classList.toggle('sel', i === sel));
        }
        function openPal() {
            open = true; overlay.classList.add('open');
            inputEl.value = ''; filtered = ITEMS; sel = 0; render();
            setTimeout(() => inputEl.focus(), 30);
        }
        function close() { open = false; overlay.classList.remove('open'); }

        inputEl.addEventListener('input', () => {
            const q = inputEl.value.toLowerCase();
            filtered = ITEMS.filter(it => (it.label + ' ' + it.hint).toLowerCase().includes(q));
            sel = 0; render();
        });
        document.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? close() : openPal(); return; }
            if (!open) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, filtered.length - 1); paint(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); paint(); }
            else if (e.key === 'Enter' && filtered[sel]) { close(); filtered[sel].act(); }
        });
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        fab.addEventListener('click', openPal);
        const navBtn = document.getElementById('cmdk-nav-btn');
        if (navBtn) navBtn.addEventListener('click', openPal);
    }

    /* ============================================================
       8. FOOTER LAST-LOGIN
       ============================================================ */
    function lastLogin() {
        const el = document.getElementById('last-login');
        if (!el) return;
        const now = new Date();
        const fmt = now.toUTCString().replace('GMT', 'UTC');
        el.textContent = `last login: ${fmt} from recruiter.terminal — session recorded for quality & hiring purposes`;
    }

    /* ============================================================
       9. KONAMI EASTER EGG
       ============================================================ */
    function konami() {
        const SEQ = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
        let pos = 0;
        document.addEventListener('keydown', e => {
            pos = (e.key === SEQ[pos]) ? pos + 1 : (e.key === SEQ[0] ? 1 : 0);
            if (pos !== SEQ.length) return;
            pos = 0;
            const toast = document.createElement('div');
            toast.className = 'root-toast';
            toast.innerHTML = '<span class="t-ok">ACCESS LEVEL: ROOT</span> — you found the easter egg. Now type <span class="t-red">sudo hire-me</span> in the terminal.';
            document.body.appendChild(toast);
            document.body.classList.add('root-flash');
            setTimeout(() => document.body.classList.remove('root-flash'), 900);
            setTimeout(() => toast.remove(), 5200);
        });
    }

    onReady(() => {
        matrixRain();
        scrollProgress();
        bootSequence();
        heroIntro();
        intelTicker();
        liveTerminal();
        commandPalette();
        lastLogin();
        konami();
    });
})();
