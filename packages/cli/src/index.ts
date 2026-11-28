#!/usr/bin/env node

import { runCli } from './cli.js';

export * from './rules/index.js';
export * from './constants.js';
export * from './engine/scanner.js';
export * from './engine/exposure.js';
export * from './engine/manifest-builder.js';
export * from './reporters/terminal.js';
export * from './reporters/sarif.js';
export * from './reporters/markdown.js';
export * from './mcp/server.js';
export * from './mcp/tools.js';
export * from './cli.js';

// Run CLI when executed as binary
runCli(process.argv);
