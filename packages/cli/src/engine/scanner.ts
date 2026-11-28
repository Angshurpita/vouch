import * as fs from 'node:fs';
import * as path from 'node:path';
import { ALL_RULES } from '../rules/index.js';
import { ScanFinding, RuleContext } from '../rules/types.js';
import { calculateExposure, ExposureReport } from './exposure.js';
import { buildManifest, DPDPManifest } from './manifest-builder.js';

export interface ScanOptions {
  cwd?: string;
  ignorePatterns?: string[];
  maxFiles?: number;
  appName?: string;
  statuteFilter?: string[];
  severityFilter?: string[];
}

export interface ScanResult {
  targetPath: string;
  scannedFilesCount: number;
  durationMs: number;
  findings: ScanFinding[];
  exposure: ExposureReport;
  manifest: DPDPManifest;
}

const DEFAULT_IGNORE = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.turbo',
  '.next',
  'coverage',
  '.DS_Store'
];

function collectFilesRecursively(dir: string, customIgnores: string[] = []): string[] {
  const results: string[] = [];
  const ignores = new Set([...DEFAULT_IGNORE, ...customIgnores]);

  function walk(current: string) {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (ignores.has(entry.name)) continue;
      const fullPath = path.join(current, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        if (
          entry.name.endsWith('.min.js') ||
          entry.name.endsWith('.map') ||
          entry.name === 'pnpm-lock.yaml' ||
          entry.name === 'package-lock.json' ||
          entry.name === 'yarn.lock' ||
          entry.name === 'vouch-report.sarif' ||
          entry.name === 'dpdp-manifest.yaml' ||
          entry.name === 'DPDP-RISK-ASSESSMENT.md'
        ) {
          continue;
        }
        results.push(fullPath);
      }
    }
  }

  walk(dir);
  return results.sort();
}

export async function scanTarget(
  target: string,
  options: ScanOptions = {}
): Promise<ScanResult> {
  const startTime = Date.now();
  const cwd = options.cwd || process.cwd();
  const resolvedTarget = path.isAbsolute(target) ? target : path.resolve(cwd, target);

  let filesToScan: string[] = [];

  if (fs.existsSync(resolvedTarget)) {
    const stat = fs.statSync(resolvedTarget);
    if (stat.isFile()) {
      filesToScan = [resolvedTarget];
    } else if (stat.isDirectory()) {
      filesToScan = collectFilesRecursively(resolvedTarget, options.ignorePatterns);
    }
  } else {
    // If directory not directly found, check cwd
    const fallbackPath = path.resolve(cwd, target);
    if (fs.existsSync(fallbackPath) && fs.statSync(fallbackPath).isDirectory()) {
      filesToScan = collectFilesRecursively(fallbackPath, options.ignorePatterns);
    }
  }

  const allFindings: ScanFinding[] = [];

  for (const filePath of filesToScan) {
    try {
      // Skip very large files (> 5MB)
      const fstat = fs.statSync(filePath);
      if (fstat.size > 5 * 1024 * 1024) continue;

      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      const ctx: RuleContext = {
        filePath,
        content,
        lines
      };

      for (const rule of ALL_RULES) {
        const findings = rule.evaluate(ctx);
        for (const f of findings) {
          // Check filters
          if (options.statuteFilter && !options.statuteFilter.includes(f.statute)) {
            continue;
          }
          if (options.severityFilter && !options.severityFilter.includes(f.severity)) {
            continue;
          }
          allFindings.push(f);
        }
      }
    } catch {
      // Continue on unreadable/binary files
    }
  }

  const durationMs = Date.now() - startTime;
  const exposure = calculateExposure(allFindings);
  const appName = options.appName || path.basename(resolvedTarget) || 'vouch-app';
  const manifest = buildManifest(allFindings, appName);

  return {
    targetPath: resolvedTarget,
    scannedFilesCount: filesToScan.length,
    durationMs,
    findings: allFindings,
    exposure,
    manifest
  };
}

export function scanBuffer(
  content: string,
  filePath: string,
  _options: ScanOptions = {}
): ScanResult {
  const startTime = Date.now();
  const lines = content.split('\n');
  const ctx: RuleContext = { filePath, content, lines };
  const allFindings: ScanFinding[] = [];

  for (const rule of ALL_RULES) {
    const findings = rule.evaluate(ctx);
    allFindings.push(...findings);
  }

  const durationMs = Date.now() - startTime;
  const exposure = calculateExposure(allFindings);
  const manifest = buildManifest(allFindings, path.basename(filePath));

  return {
    targetPath: filePath,
    scannedFilesCount: 1,
    durationMs,
    findings: allFindings,
    exposure,
    manifest
  };
}
