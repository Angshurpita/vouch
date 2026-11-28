import { RuleDefinition } from './types.js';
import { indianPiiRule } from './indian-pii.js';
import { consoleLeaksRule } from './console-leaks.js';
import { prismaRule } from './prisma.js';
import { mongooseRule } from './mongoose.js';
import { sqlRule } from './sql.js';
import { thirdPartyRule } from './third-party.js';

export * from './types.js';
export * from './indian-pii.js';
export * from './console-leaks.js';
export * from './prisma.js';
export * from './mongoose.js';
export * from './sql.js';
export * from './third-party.js';

export const ALL_RULES: RuleDefinition[] = [
  indianPiiRule,
  consoleLeaksRule,
  prismaRule,
  mongooseRule,
  sqlRule,
  thirdPartyRule
];
