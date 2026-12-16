(function () {
  var targetOrigin = 'https://www.qrispon.nl';
  var path = window.location.pathname || '/';
  if (!path.startsWith('/')) path = '/' + path;
  var target = targetOrigin + path + (window.location.search || '') + (window.location.hash || '');
  window.location.replace(target);
})();
