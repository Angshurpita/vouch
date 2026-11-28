import { buildApp } from './server.js';
import { CONFIG } from './config.js';

async function main() {
  const app = buildApp({ logger: true });

  try {
    const port = Number(process.env.PORT) || 4000;
    const host = '0.0.0.0';
    await app.listen({ port, host });
    console.log(`🛡️ Vouch DPDP Control Plane API listening on http://${host}:${port}`);
    console.log(`📍 Data Residency enforced: ${CONFIG.DATA_RESIDENCY}`);
    console.log(`⚖️ Statutory Enforcement Deadline: ${CONFIG.ENFORCEMENT_DEADLINE}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
