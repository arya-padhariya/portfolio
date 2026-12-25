document.querySelectorAll('.qa button').forEach(function (b) {
  b.addEventListener('click', function () {
    var item = b.closest('.qa'), open = !item.classList.contains('open');
    document.querySelectorAll('.qa').forEach(function (q) {
      var on = open && q === item;
      q.classList.toggle('open', on);
      q.querySelector('button').setAttribute('aria-expanded', on);
    });
    setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 500);
  });
});