/* ==========================================================================
   John Radio Web — comportamento da home
   Player ao vivo (sem autoplay), parallax do banner, revelação no scroll
   e modal de Política/Termos.
   ========================================================================== */

(function () {
    'use strict';

    /* URL do stream. Pode vir de js/config.js (window.JRW_CONFIG.streamUrl)
       ou ser preenchida direto aqui — de qualquer forma ela fica visível no
       navegador, então não há ganho em escondê-la.

       Endpoint de áudio do painel Conecta Streaming (Shoutcast2, 128 kbps).
       https://player.conectastreaming.com/player-web/7150 é a *página* do
       player; o áudio que o <audio> consome é o /stream abaixo. Precisa ser
       HTTPS: um site em HTTPS não carrega áudio em HTTP (mixed content). */
    var STREAM_URL_PADRAO = 'https://stm10.conectastreaming.com:7150/stream';

    var config = window.JRW_CONFIG || {};
    var STREAM_URL = config.streamUrl || STREAM_URL_PADRAO;
    var PASSO_VOLUME = 10;

    var semMovimento = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.addEventListener('DOMContentLoaded', function () {
        iniciarPlayer();
        iniciarModal();
        iniciarNavegacao();
        iniciarRevelacao();
        iniciarParallax();
    });

    /* ======================================================================
       Player
       ====================================================================== */

    function iniciarPlayer() {
        var audio = document.getElementById('audio-player');
        var botoesPlay = document.querySelectorAll('[data-play-toggle]');
        var botoesMais = document.querySelectorAll('[data-vol-up]');
        var botoesMenos = document.querySelectorAll('[data-vol-down]');
        var trilhas = document.querySelectorAll('[data-vol-track]');
        var preenchimentos = document.querySelectorAll('[data-vol-fill]');
        var valores = document.querySelectorAll('[data-vol-value]');
        var rotulosStatus = document.querySelectorAll('[data-status-label]');
        var nomesPrograma = document.querySelectorAll('[data-program]');

        var volume = 50;

        if (config.programa) {
            nomesPrograma.forEach(function (el) { el.textContent = config.programa; });
        }

        if (STREAM_URL) {
            audio.src = STREAM_URL;
        } else {
            console.error(
                '[JRW] Nenhuma URL de transmissão configurada. ' +
                'Defina window.JRW_CONFIG.streamUrl em js/config.js ' +
                'ou STREAM_URL_PADRAO em js/script.js.'
            );
            botoesPlay.forEach(function (btn) { btn.disabled = true; });
            rotulosStatus.forEach(function (el) { el.textContent = 'Fora do ar'; });
        }

        aplicarVolume();

        /* --- play / pause --- */

        function tocar() {
            var promessa = audio.play();
            /* navegadores antigos não devolvem promessa em play() */
            if (promessa && typeof promessa.catch === 'function') {
                promessa.catch(function (erro) {
                    console.error('[JRW] Não foi possível iniciar a transmissão:', erro);
                    marcarTocando(false);
                });
            }
        }

        function alternarPlay() {
            if (audio.paused) { tocar(); } else { audio.pause(); }
        }

        /* O estado visual segue o elemento de áudio, não o clique — assim um
           erro de rede ou uma pausa do sistema não deixam a interface mentindo. */
        function marcarTocando(tocando) {
            document.body.classList.toggle('is-playing', tocando);
            botoesPlay.forEach(function (btn) {
                btn.setAttribute('aria-pressed', String(tocando));
                btn.setAttribute('aria-label', tocando ? 'Pausar transmissão' : 'Ouvir ao vivo');
            });
            rotulosStatus.forEach(function (el) {
                el.textContent = tocando ? 'No ar agora' : 'Pausado';
            });
        }

        audio.addEventListener('playing', function () { marcarTocando(true); });
        audio.addEventListener('pause', function () { marcarTocando(false); });
        audio.addEventListener('ended', function () { marcarTocando(false); });
        audio.addEventListener('error', function () {
            console.error('[JRW] Erro na transmissão de áudio.');
            marcarTocando(false);
            rotulosStatus.forEach(function (el) { el.textContent = 'Fora do ar'; });
        });

        botoesPlay.forEach(function (btn) {
            btn.addEventListener('click', alternarPlay);
        });

        /* --- volume --- */

        function aplicarVolume() {
            audio.volume = volume / 100;
            audio.muted = volume === 0;

            preenchimentos.forEach(function (el) { el.style.width = volume + '%'; });
            valores.forEach(function (el) { el.textContent = volume + '%'; });
            trilhas.forEach(function (el) {
                el.setAttribute('aria-valuenow', String(volume));
                el.setAttribute('aria-valuetext', volume + ' por cento');
            });
        }

        function definirVolume(novo) {
            volume = Math.max(0, Math.min(100, Math.round(novo)));
            aplicarVolume();
        }

        botoesMais.forEach(function (btn) {
            btn.addEventListener('click', function () { definirVolume(volume + PASSO_VOLUME); });
        });

        botoesMenos.forEach(function (btn) {
            btn.addEventListener('click', function () { definirVolume(volume - PASSO_VOLUME); });
        });

        trilhas.forEach(function (trilha) {
            trilha.addEventListener('click', function (evento) {
                var caixa = trilha.getBoundingClientRect();
                if (!caixa.width) return;
                definirVolume(((evento.clientX - caixa.left) / caixa.width) * 100);
            });

            trilha.addEventListener('keydown', function (evento) {
                switch (evento.key) {
                    case 'ArrowRight':
                    case 'ArrowUp':
                        definirVolume(volume + PASSO_VOLUME); break;
                    case 'ArrowLeft':
                    case 'ArrowDown':
                        definirVolume(volume - PASSO_VOLUME); break;
                    case 'Home':
                        definirVolume(0); break;
                    case 'End':
                        definirVolume(100); break;
                    default:
                        return;
                }
                evento.preventDefault();
            });
        });
    }

    /* ======================================================================
       Revelação no scroll
       ====================================================================== */

    var observadorRevelacao = null;

    function revelarTudo(alvos) {
        Array.prototype.forEach.call(alvos, function (el) {
            el.classList.add('revelado');
        });
    }

    function iniciarRevelacao() {
        var alvos = document.querySelectorAll('[data-revelar]');
        if (!alvos.length) return;

        /* sem suporte ou com movimento reduzido, nada some da tela */
        if (!('IntersectionObserver' in window) || semMovimento) {
            revelarTudo(alvos);
            return;
        }

        observadorRevelacao = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('revelado');
                observadorRevelacao.unobserve(e.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

        Array.prototype.forEach.call(alvos, function (el) {
            observadorRevelacao.observe(el);
        });
    }

    /* ======================================================================
       Parallax do banner de marca
       A imagem tem 10% de folga acima e abaixo da seção (inset no CSS); esse
       excedente é o curso do deslocamento. Transform em vez de
       `background-attachment: fixed`, que trava no iOS.
       ====================================================================== */

    function iniciarParallax() {
        var foto = document.querySelector('[data-parallax]');
        if (!foto || semMovimento) return;

        var secao = foto.closest('.banner');
        if (!secao || !('IntersectionObserver' in window)) return;

        var visivel = false;
        var pendente = false;

        function aplicar() {
            pendente = false;
            if (!visivel) return;

            var caixa = secao.getBoundingClientRect();
            var altura = window.innerHeight || document.documentElement.clientHeight;

            /* 0 = seção entrando por baixo · 1 = seção saindo por cima */
            var p = (altura - caixa.top) / (altura + caixa.height);
            p = Math.max(0, Math.min(1, p));

            /* 0.10 = a mesma folga do `inset: -10%` em .banner__midia */
            var curso = caixa.height * 0.10;
            var y = (p - 0.5) * 2 * curso;

            foto.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
        }

        function agendar() {
            if (pendente) return;
            pendente = true;
            requestAnimationFrame(aplicar);
        }

        /* o rAF só roda enquanto a seção está na tela */
        new IntersectionObserver(function (entradas) {
            visivel = entradas[0].isIntersecting;
            if (visivel) agendar();
        }, { rootMargin: '100px 0px' }).observe(secao);

        window.addEventListener('scroll', agendar, { passive: true });
        window.addEventListener('resize', agendar);
        agendar();
    }

    /* ======================================================================
       Navegação
       ====================================================================== */

    function iniciarNavegacao() {
        document.querySelectorAll('[data-scroll-top]').forEach(function (link) {
            link.addEventListener('click', function (evento) {
                evento.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: semMovimento ? 'auto' : 'smooth'
                });
            });
        });
    }

    /* ======================================================================
       Modal — Política de Privacidade e Termos de Uso
       ====================================================================== */

    function iniciarModal() {
        var modal = document.getElementById('privacy-modal');
        if (!modal) return;

        var dialogo = modal.querySelector('.modal__dialog');
        var abas = modal.querySelectorAll('[data-tab]');
        var ultimoFoco = null;

        var FOCAVEIS = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

        function mostrarAba(nome) {
            var alvo = document.getElementById('panel-' + nome);
            if (!alvo) return;

            modal.querySelectorAll('.panel').forEach(function (painel) {
                painel.hidden = painel !== alvo;
            });
            abas.forEach(function (aba) {
                aba.setAttribute('aria-selected', String(aba.dataset.tab === nome));
            });
            modal.querySelector('.modal__body').scrollTop = 0;
        }

        function abrir(nome) {
            ultimoFoco = document.activeElement;
            modal.hidden = false;
            document.body.style.overflow = 'hidden';
            mostrarAba(nome || 'politica');
            dialogo.querySelector('.modal__close').focus();
        }

        function fechar() {
            modal.hidden = true;
            document.body.style.overflow = '';
            if (ultimoFoco && typeof ultimoFoco.focus === 'function') {
                ultimoFoco.focus();
            }
            if (location.hash === '#politica' || location.hash === '#termos') {
                history.replaceState('', document.title, location.pathname + location.search);
            }
        }

        document.querySelectorAll('[data-open-modal]').forEach(function (botao) {
            botao.addEventListener('click', function () {
                var nome = botao.dataset.openModal;
                if (modal.hidden) { abrir(nome); } else { mostrarAba(nome); }
            });
        });

        modal.querySelectorAll('[data-close-modal]').forEach(function (botao) {
            botao.addEventListener('click', fechar);
        });

        abas.forEach(function (aba) {
            aba.addEventListener('click', function () { mostrarAba(aba.dataset.tab); });
        });

        /* Esc fecha; Tab circula dentro do diálogo enquanto ele estiver aberto */
        document.addEventListener('keydown', function (evento) {
            if (modal.hidden) return;

            if (evento.key === 'Escape') { fechar(); return; }
            if (evento.key !== 'Tab') return;

            var itens = Array.prototype.filter.call(
                dialogo.querySelectorAll(FOCAVEIS),
                function (el) { return el.offsetParent !== null; }
            );
            if (!itens.length) return;

            var primeiro = itens[0];
            var ultimo = itens[itens.length - 1];

            if (evento.shiftKey && document.activeElement === primeiro) {
                evento.preventDefault();
                ultimo.focus();
            } else if (!evento.shiftKey && document.activeElement === ultimo) {
                evento.preventDefault();
                primeiro.focus();
            }
        });

        /* links diretos: /#politica e /#termos */
        var hash = location.hash.substring(1);
        if (hash === 'politica' || hash === 'termos') {
            abrir(hash);
        }
    }
})();
