const http = require('http');

http
  .createServer((request, response) => {
    response.writeHead(200, {
      'Content-Security-Policy': "script-src 'unsafe-inline';",
    }).end(`
    <script>
        console.log('hi!');
        eval(location.hash);
    </script>`);
  })
  .listen(8080);
