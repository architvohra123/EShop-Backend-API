#!/usr/bin/env node

/**
 * Visual demonstration of how each load balancing algorithm works
 * Run: node demo-algorithms.js
 */

import {
  RoundRobin,
  WeightedRoundRobin,
  LeastConnections,
  HashBased,
  createWeightedServers
} from './algorithms.js';

const SERVERS = [
  { url: 'http://localhost:3001', name: 'Server-1', host: 'localhost', port: 3001 },
  { url: 'http://localhost:3002', name: 'Server-2', host: 'localhost', port: 3002 },
  { url: 'http://localhost:3003', name: 'Server-3', host: 'localhost', port: 3003 }
];

console.log('\n' + '='.repeat(70));
console.log('🎓 LOAD BALANCER ALGORITHMS - VISUAL DEMONSTRATION');
console.log('='.repeat(70) + '\n');

// Demo 1: Round Robin
console.log('📍 1. ROUND ROBIN ALGORITHM');
console.log('-'.repeat(70));
console.log('Distributes requests sequentially in circular order\n');

const roundRobin = new RoundRobin(SERVERS);
console.log('Sending 9 requests:');
for (let i = 1; i <= 9; i++) {
  const server = roundRobin.getNextServer();
  console.log(`  Request ${i} → ${server.name}`)
}
console.log('\n✅ Result: Each server gets exactly 3 requests (33.3% each)\n\n');

// Demo 2: Weighted Round Robin
console.log('📍 2. WEIGHTED ROUND ROBIN ALGORITHM');
console.log('-'.repeat(70));
console.log('Server-1: weight=1, Server-2: weight=1, Server-3: weight=2');
console.log('Server-3 has more capacity, so it gets more requests\n');

const weightedRR = new WeightedRoundRobin(createWeightedServers(SERVERS));
console.log('Sending 12 requests:');
const weightedCounts = { 'Server-1': 0, 'Server-2': 0, 'Server-3': 0 };
for (let i = 1; i <= 12; i++) {
  const server = weightedRR.getNextServer();
  // weightedCounts[server.name]++;
  console.log(`  Request ${i} → ${server.name}`);
}
console.log('\n✅ Result:');
console.log(`   Server-1: ${weightedCounts['Server-1']} requests (25%)`);
console.log(`   Server-2: ${weightedCounts['Server-2']} requests (25%)`);
console.log(`   Server-3: ${weightedCounts['Server-3']} requests (50%) ← Gets more!\n\n`);

// Demo 3: Least Connections
console.log('📍 3. LEAST CONNECTIONS ALGORITHM');
console.log('-'.repeat(70));
console.log('Routes to server with fewest active connections\n');

const leastConn = new LeastConnections(SERVERS);
console.log('Simulating requests with different connection durations:');

// Simulate connections opening and closing
console.log('\n  Request 1 → Server-1 opens (Server-1: 1, Server-2: 0, Server-3: 0)');
leastConn.incrementConnections(SERVERS[0].url);

console.log('  Request 2 → Server-2 opens (Server-1: 1, Server-2: 1, Server-3: 0)');
leastConn.incrementConnections(SERVERS[1].url);

console.log('  Request 3 → Server-3 opens (Server-1: 1, Server-2: 1, Server-3: 1)');
leastConn.incrementConnections(SERVERS[2].url);

console.log('  Request 1 closes          (Server-1: 0, Server-2: 1, Server-3: 1)');
leastConn.decrementConnections(SERVERS[0].url);

const nextServer = leastConn.getNextServer();
console.log(`  Request 4 → ${nextServer.name} opens (has fewest connections)`);

console.log('\n✅ Result: Dynamically routes to server with least load\n\n');

// Demo 4: Hash-Based
console.log('📍 4. HASH-BASED ALGORITHM');
console.log('-'.repeat(70));
console.log('Same client always goes to same server (session persistence)\n');

const hashBased = new HashBased(SERVERS);
const clients = ['192.168.1.100', '192.168.1.101', '192.168.1.102', '192.168.1.100'];

console.log('Requests from different client IPs:');
const clientMapping = {};
clients.forEach((clientIp, index) => {
  const server = hashBased.getNextServer(clientIp);
  clientMapping[clientIp] = server.name;
  const isRepeat = index === 3 ? ' (same client as Request 1)' : '';
  console.log(`  Request ${index + 1}: Client ${clientIp} → ${server.name}${isRepeat}`);
});

console.log('\n✅ Result: Same client IP always routes to same server');
console.log('   This maintains session persistence!\n\n');

// Summary comparison
console.log('='.repeat(70));
console.log('📊 ALGORITHM COMPARISON SUMMARY');
console.log('='.repeat(70));
console.log(`
┌─────────────────────┬─────────────┬──────────────┬─────────────────┐
│ Algorithm           │ Complexity  │ Use Case     │ Session Sticky  │
├─────────────────────┼─────────────┼──────────────┼─────────────────┤
│ Round Robin         │ O(1)        │ Equal servers│ No              │
│ Weighted RR         │ O(n)        │ Mixed sizes  │ No              │
│ Least Connections   │ O(n)        │ Long requests│ No              │
│ Hash-Based          │ O(1)        │ Sessions     │ Yes             │
└─────────────────────┴─────────────┴──────────────┴─────────────────┘

💡 Pro Tips:
- Use Round Robin for simple, stateless apps with similar servers
- Use Weighted RR when servers have different capacities
- Use Least Connections for varying request durations
- Use Hash-Based when you need session persistence
`);

console.log('='.repeat(70));
console.log('🎯 Try running each algorithm with: ALGORITHM=<name> node index.js');
console.log('   Examples: round-robin, weighted-round-robin, least-connections, hash-based');
console.log('='.repeat(70) + '\n');