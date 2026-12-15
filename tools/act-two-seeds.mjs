// Optional stress replay. Keep the failing control separate from npm test.
const failed = [];
for (let seed = 0; seed < 100; seed++) {
  try {
    await import('../tests/act-two.mjs?seed=' + seed);
  } catch (error) {
    failed.push(seed);
    console.error('Seed', seed, error.message);
  }
}
console.log(JSON.stringify({ control: process.argv.includes('--control'), runs: 100, failed }));
if (failed.length) process.exitCode = 1;
