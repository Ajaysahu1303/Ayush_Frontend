const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
  //    target: 'http://localhost:8080',
      target: 'https://ayushbackend-production.up.railway.app',
      changeOrigin: true,
      secure: false,
    })
  );
}; 