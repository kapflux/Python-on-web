(function(){
    'use strict';

    let dpr = window.devicePixelRatio || 1;

    function isTyping(el){
        if(!el) return false;
        let t = el.tagName;
        return t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA';
    }

    let canvas = document.getElementById('stars');
    let ctx = canvas ? canvas.getContext('2d') : null;
    let stars = [];
    let pointer = { x: -9999, y: -9999 };
    let lastTime = performance.now();

    function buildStars(){
        let count = Math.round(window.innerWidth * window.innerHeight / 5200);
        count = Math.max(90, Math.min(count, 340));
        stars = [];
        for(let i = 0; i < count; i++){
            stars.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                r: Math.random() * 1.6 + 0.4,
                a: Math.random() * 0.6 + 0.25,
                vx: 0,
                vy: 0,
                tw: Math.random() * Math.PI * 2,
                speed: 0.01 + Math.random() * 0.03
            });
        }
    }

    function resize(){
        if(!canvas || !ctx) return;
        canvas.width = Math.round(window.innerWidth * dpr);
        canvas.height = Math.round(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildStars();
    }

    function drawStars(now){
        let step = Math.min((now - lastTime) / 16.67, 3);
        lastTime = now;

        if(ctx){
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            for(let i = 0; i < stars.length; i++){
                let s = stars[i];
                let dx = s.x - pointer.x;
                let dy = s.y - pointer.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                let R = 150;

                if(dist < R && dist > 0.001){
                    let force = (1 - dist / R) * 0.9;
                    s.vx += (dx / dist) * force;
                    s.vy += (dy / dist) * force;
                }

                s.vx *= 0.94;
                s.vy *= 0.94;
                s.x += s.vx * step;
                s.y += s.vy * step;

                if(s.x < -30) s.x = window.innerWidth + 30;
                if(s.x > window.innerWidth + 30) s.x = -30;
                if(s.y < -30) s.y = window.innerHeight + 30;
                if(s.y > window.innerHeight + 30) s.y = -30;

                s.tw += s.speed * step;
                let alpha = s.a * (0.65 + 0.35 * Math.sin(s.tw));

                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = 'hsla(200, 100%, 92%, ' + alpha.toFixed(3) + ')';
                ctx.fill();
            }
        }

        requestAnimationFrame(drawStars);
    }

    if(canvas && ctx){
        resize();
        window.addEventListener('resize', resize);
        requestAnimationFrame(drawStars);
    }

    let glow = document.querySelector('.cursor-glow');

    document.addEventListener('mousemove', function(e){
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        if(glow){
            glow.style.transform = 'translate(' + e.clientX + 'px, ' + e.clientY + 'px)';
        }
    });

    document.addEventListener('mouseleave', function(){
        pointer.x = -9999;
        pointer.y = -9999;
    });

    document.addEventListener('mousedown', function(){
        if(glow) glow.classList.add('is-down');
    });

    document.addEventListener('mouseup', function(){
        if(glow) glow.classList.remove('is-down');
    });

    function burst(x, y, count){
        count = count || 10;
        for(let i = 0; i < count; i++){
            let s = document.createElement('span');
            let angle = Math.random() * Math.PI * 2;
            let dist = 40 + Math.random() * 120;
            s.className = 'spark';
            s.style.left = x + 'px';
            s.style.top = y + 'px';
            s.style.background = Math.random() > 0.5
                ? 'hsl(190, 95%, 70%)'
                : 'hsl(320, 90%, 70%)';
            s.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
            s.style.setProperty('--dy', (Math.sin(angle) * dist).toFixed(1) + 'px');
            document.body.appendChild(s);

            (function(el){
                setTimeout(function(){
                    if(el.parentNode) el.parentNode.removeChild(el);
                }, 950);
            })(s);
        }
    }

    function flash(x, y){
        let f = document.createElement('div');
        f.className = 'flash';
        f.style.setProperty('--fx', x + 'px');
        f.style.setProperty('--fy', y + 'px');
        document.body.appendChild(f);
        setTimeout(function(){
            if(f.parentNode) f.parentNode.removeChild(f);
        }, 750);
    }

    document.addEventListener('click', function(e){
        let btn = e.target.closest ? e.target.closest('.btn') : null;
        if(btn){
            let rect = btn.getBoundingClientRect();
            let size = Math.max(rect.width, rect.height);
            let span = document.createElement('span');

            span.className = 'ripple';
            span.style.width = size + 'px';
            span.style.height = size + 'px';
            span.style.left = (e.clientX - rect.left - size / 2) + 'px';
            span.style.top = (e.clientY - rect.top - size / 2) + 'px';
            btn.appendChild(span);

            burst(e.clientX, e.clientY, 6);

            setTimeout(function(){
                if(span.parentNode) span.parentNode.removeChild(span);
            }, 700);
        }

        if(!e.target.closest || !e.target.closest('form')){
            burst(e.clientX, e.clientY, 5);
        }
    });

    let help = document.getElementById('helpPanel');
    let helpHidden = false;

    function toggleHelp(){
        if(!help) return;
        helpHidden = !helpHidden;
        help.classList.toggle('hidden', helpHidden);
    }

    let routes = { '1': '/', '2': '/tours/', '3': '/profile/' };

    document.addEventListener('keydown', function(e){
        if(isTyping(document.activeElement)) return;

        if(e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р'){
            toggleHelp();
            return;
        }

        if(routes[e.key]){
            e.preventDefault();
            window.location.href = routes[e.key];
        }
    });

    function initHome(){
        let stage = document.querySelector('.stage');
        let rocket = document.getElementById('rocket');
        if(!stage || !rocket) return;

        let targetX = 0, targetY = 0;
        let curX = 0, curY = 0;
        let velX = 0, velY = 0;
        let pushX = 0, pushY = 0;
        let halfW = 100, halfH = 100;

        function measure(){
            halfW = Math.max(60, stage.clientWidth / 2 - 40);
            halfH = Math.max(50, stage.clientHeight / 2 - 40);
        }

        measure();
        window.addEventListener('resize', measure);

        stage.addEventListener('mousemove', function(e){
            let rect = stage.getBoundingClientRect();
            let x = e.clientX - rect.left - rect.width / 2;
            let y = e.clientY - rect.top - rect.height / 2;
            targetX = Math.max(-halfW, Math.min(halfW, x));
            targetY = Math.max(-halfH, Math.min(halfH, y));
        });

        stage.addEventListener('mouseleave', function(){
            targetX = 0;
            targetY = 0;
        });

        stage.addEventListener('click', function(e){
            flash(e.clientX, e.clientY);
            burst(e.clientX, e.clientY, 16);
        });

        document.addEventListener('keydown', function(e){
            if(isTyping(document.activeElement)) return;

            let step = 48;

            if(e.key === 'ArrowLeft'){ pushX -= step; e.preventDefault(); }
            if(e.key === 'ArrowRight'){ pushX += step; e.preventDefault(); }
            if(e.key === 'ArrowUp'){ pushY -= step; e.preventDefault(); }
            if(e.key === 'ArrowDown'){ pushY += step; e.preventDefault(); }

            if(e.code === 'Space'){
                e.preventDefault();
                pushX += (Math.random() - 0.5) * 80;
                pushY -= 140;

                stage.classList.remove('jumping');
                void stage.offsetWidth;
                stage.classList.add('jumping');

                let rect = stage.getBoundingClientRect();
                flash(rect.left + rect.width / 2, rect.top + rect.height / 2);
                burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
            }
        });

        function loop(){
            velX += (targetX - curX) * 0.06 + pushX * 0.02;
            velY += (targetY - curY) * 0.06 + pushY * 0.02;
            velX *= 0.88;
            velY *= 0.88;
            curX += velX;
            curY += velY;
            pushX *= 0.86;
            pushY *= 0.86;

            if(curX > halfW){ curX = halfW; velX = 0; }
            if(curX < -halfW){ curX = -halfW; velX = 0; }
            if(curY > halfH){ curY = halfH; velY = 0; }
            if(curY < -halfH){ curY = -halfH; velY = 0; }

            let angle = Math.max(-32, Math.min(32, velX * 1.6));
            let stretch = 1 + Math.min(0.3, Math.abs(velY) * 0.02);
            let squash = 1 - Math.min(0.2, Math.abs(velY) * 0.012);

            rocket.style.transform =
                'translate(-50%, -50%) translate(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px) ' +
                'rotate(' + angle.toFixed(1) + 'deg) ' +
                'scale(' + squash.toFixed(3) + ', ' + stretch.toFixed(3) + ')';

            requestAnimationFrame(loop);
        }

        requestAnimationFrame(loop);
    }

    function initTours(){
        let cards = Array.prototype.slice.call(document.querySelectorAll('.tour-card'));
        if(!cards.length) return;

        let info = document.getElementById('tourInfo');
        let infoTitle = document.getElementById('tourInfoTitle');
        let infoText = document.getElementById('tourInfoText');
        let index = 0;

        function update(i, withBurst){
            index = (i + cards.length) % cards.length;
            let card = cards[index];

            cards.forEach(function(c, k){
                c.classList.toggle('is-active', k === index);
            });

            infoTitle.textContent = card.getAttribute('data-title');
            infoText.textContent =
                'Длительность: ' + card.getAttribute('data-days') +
                ' · перегрузки до ' + card.getAttribute('data-g') +
                ' · стоимость ' + card.getAttribute('data-price') + ' руб. за место';

            info.classList.remove('pop');
            void info.offsetWidth;
            info.classList.add('pop');

            if(withBurst){
                let rect = card.getBoundingClientRect();
                burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
            }
        }

        cards.forEach(function(card){
            card.addEventListener('mousemove', function(e){
                let rect = card.getBoundingClientRect();
                let px = (e.clientX - rect.left) / rect.width - 0.5;
                let py = (e.clientY - rect.top) / rect.height - 0.5;

                card.style.transform =
                    'perspective(700px) ' +
                    'rotateY(' + (px * 14).toFixed(1) + 'deg) ' +
                    'rotateX(' + (-py * 14).toFixed(1) + 'deg) ' +
                    'translateY(-6px) scale(1.02)';
            });

            card.addEventListener('mouseleave', function(){
                card.style.transform = '';
            });

            card.addEventListener('click', function(){
                update(cards.indexOf(card), true);
            });
        });

        function go(){
            let card = cards[index];
            let rect = card.getBoundingClientRect();
            flash(rect.left + rect.width / 2, rect.top + rect.height / 2);
            setTimeout(function(){
                window.location.href = card.getAttribute('data-url');
            }, 320);
        }

        document.addEventListener('keydown', function(e){
            if(isTyping(document.activeElement)) return;

            if(e.key === 'ArrowRight' || e.key === 'ArrowDown'){
                e.preventDefault();
                update(index + 1, true);
            }
            if(e.key === 'ArrowLeft' || e.key === 'ArrowUp'){
                e.preventDefault();
                update(index - 1, true);
            }
            if(e.key === 'Enter' && !e.ctrlKey){
                e.preventDefault();
                go();
            }
        });

        update(0, false);

        let openBtn = document.getElementById('mainBtn');
        if(openBtn){
            openBtn.addEventListener('mouseenter', function(){ openBtn.classList.add('is-lit'); });
            openBtn.addEventListener('mouseleave', function(){ openBtn.classList.remove('is-lit'); });
        }
    }

    function initBooking(){
        let form = document.getElementById('bookingForm');
        if(!form) return;

        let callsign = document.getElementById('id_callsign');
        let seats = document.getElementById('id_seats');
        let preview = document.getElementById('callsignPreview');
        let seatsOut = document.getElementById('seatsOut');
        let totalOut = document.getElementById('totalOut');
        let price = Number(totalOut.textContent) || 0;

        function plural(n){
            let mod10 = n % 10;
            let mod100 = n % 100;
            if(mod10 === 1 && mod100 !== 11) return 'пассажир';
            if(mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'пассажира';
            return 'пассажиров';
        }

        function bump(el){
            if(!el) return;
            el.classList.remove('bump');
            void el.offsetWidth;
            el.classList.add('bump');
        }

        function update(){
            let n = Number(seats.value) || 1;
            seatsOut.textContent = n + ' ' + plural(n);
            totalOut.textContent = (price * n).toLocaleString('ru-RU');
            preview.textContent = 'Позывной: ' + (callsign.value.trim() || '—');
        }

        if(callsign){
            callsign.addEventListener('input', function(){
                update();
                bump(preview);
            });
        }

        if(seats){
            seats.addEventListener('input', function(){
                update();
                bump(seatsOut);
            });

            seats.addEventListener('keydown', function(e){
                let n = Number(seats.value);
                if(e.key === 'ArrowRight' || e.key === 'ArrowUp'){
                    e.preventDefault();
                    seats.value = Math.min(6, n + 1);
                    update();
                    bump(seatsOut);
                }
                if(e.key === 'ArrowLeft' || e.key === 'ArrowDown'){
                    e.preventDefault();
                    seats.value = Math.max(1, n - 1);
                    update();
                    bump(seatsOut);
                }
            });
        }

        document.addEventListener('keydown', function(e){
            if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){
                e.preventDefault();
                if(form.requestSubmit){
                    form.requestSubmit();
                }else{
                    form.submit();
                }
            }
        });

        update();
    }

    initHome();
    initTours();
    initBooking();

})();