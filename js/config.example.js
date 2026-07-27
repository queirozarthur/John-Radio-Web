/* ==========================================================================
   Modelo de configuração — John Radio Web

   Copie este arquivo para js/config.js e preencha os valores.
   js/config.js está no .gitignore, então NÃO vai para o GitHub Pages:
   se o site publicado precisa tocar, preencha STREAM_URL_PADRAO
   em js/script.js (a URL do stream é pública de qualquer forma).
   ========================================================================== */

window.JRW_CONFIG = {
    /* URL da transmissão ao vivo. Sobrescreve STREAM_URL_PADRAO do script.js.
       Endpoint atual (Conecta Streaming, Shoutcast2 128 kbps): */
    streamUrl: 'https://stm10.conectastreaming.com:7150/stream',

    /* Nome exibido na barra do player. Opcional. */
    programa: 'Programação John Radio Web'
};
