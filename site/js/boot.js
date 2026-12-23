/* Açılış bekçisi: 3D sayfa yüklenemezse boş ekran yerine sebep gösterir.
   Eski tarayıcılarda da çalışsın diye bilerek eski JavaScript söz dizimiyle yazıldı. */
(function () {
  var shown = false;
  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function show(title, text, detail) {
    if (shown) return;
    shown = true;
    var d = document.createElement('div');
    d.id = 'boot-error';
    d.innerHTML = '<div><h2>' + title + '</h2><p>' + text + '</p>' +
      (detail ? '<p class="boot-detail">Hata: ' + esc(detail) + '</p>' : '') +
      '<p><button type="button" id="boot-retry">Yeniden dene</button> <a href="index.html">Ana sayfa</a> <a href="sorular.html">Soru bankası</a></p></div>';
    document.body.appendChild(d);
    document.getElementById('boot-retry').onclick = function () { location.reload(); };
  }
  window.__bootFail = show;
  function ready() { return !!window.__ml; }
  function hasWebGL2() {
    try {
      var gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return false;
      var x = gl.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
      return true;
    } catch (e) { return false; }
  }
  window.addEventListener('error', function (e) {
    if (ready()) return;
    if (e.target && e.target.tagName === 'SCRIPT') show('3D model yüklenemedi', 'Dosyalar indirilemedi. İnternet bağlantını kontrol edip yeniden dene.');
    else if (e.message) show('3D model açılamadı', 'Tarayıcın bu sayfayı çalıştıramadı. Tarayıcını güncelleyip ya da Chrome / Safari ile yeniden dene.', e.message);
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    if (!ready()) show('3D model açılamadı', 'Beklenmeyen bir hata oluştu.', e.reason && e.reason.message);
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!hasWebGL2()) show('3D görüntü desteklenmiyor', 'Bu tarayıcıda 3D (WebGL 2) kapalı ya da desteklenmiyor. Tarayıcını güncelle; bağlantıyı bir uygulamanın içinden açtıysan Chrome veya Safari ile aç.');
  });
  setTimeout(function () {
    if (!ready()) show('Yükleme çok uzun sürdü', 'Bağlantı yavaş olabilir. Biraz bekleyip yeniden dene.');
  }, 45000);
})();
