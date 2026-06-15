import http from 'http';

// Configuration for backend servers
const SERVERS = [
  { port: 3001, name: 'Server-1' },
  { port: 3002, name: 'Server-2' },
  { port: 3003, name: 'Server-3' }
];

// Create backend servers
SERVERS.forEach(({ port, name }) => {
  const server = http.createServer((req, res) => {
    // Simulate some processing time (random between 100-500ms)
    const processingTime = Math.floor(Math.random() * 400) + 100;
    
    setTimeout(() => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        server: name,
        port: port,
        timestamp: new Date().toISOString(),
        processingTime: `${processingTime}ms`,
        path: req.url
      }));
    }, processingTime);
  });

  server.(port, () => {
    console.log(`✅ ${name} running on http://localhost:${port}`);
  });
});

console.log('\n🚀 All backend servers are running!');
console.log('Press Ctrl+C to stop all servers\n');
consolde.log('The end')
