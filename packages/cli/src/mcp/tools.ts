import { scanTarget, scanBuffer } from '../engine/scanner.js';
import { formatManifestYaml } from '../engine/manifest-builder.js';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  handler: (args: any) => Promise<unknown>;
}

export const MCP_TOOLS: ToolDefinition[] = [
  {
    name: 'vouch_scan_directory',
    description: 'Scan a codebase directory for Indian PII leaks, unmasked console logs, database schema exposures (Prisma/Mongoose/SQL), and third-party processors under DPDP Act 2023.',
    inputSchema: {
      type: 'object',
      properties: {
        directory: {
          type: 'string',
          description: 'Absolute or relative path to the directory to scan (e.g. "./src" or ".")'
        },
        appName: {
          type: 'string',
          description: 'Name of the application or tenant'
        }
      },
      required: ['directory']
    },
    handler: async (args: { directory: string; appName?: string }) => {
      const result = await scanTarget(args.directory, { appName: args.appName });
      return {
        target: result.targetPath,
        filesScanned: result.scannedFilesCount,
        durationMs: result.durationMs,
        riskTier: result.exposure.riskTier,
        readinessScore: result.exposure.dpdpReadinessScore,
        maxStatutoryCeilingCr: result.exposure.maxStatutoryCeilingCr,
        totalFindings: result.findings.length,
        findings: result.findings.map(f => ({
          ruleId: f.ruleId,
          category: f.category,
          severity: f.severity,
          statute: f.statute,
          file: f.file,
          line: f.line,
          snippet: f.snippet,
          message: f.message,
          recommendation: f.recommendation
        })),
        manifestSummary: {
          purposesCount: result.manifest.spec.purposes.length,
          processorsCount: result.manifest.spec.third_party_processors.length
        }
      };
    }
  },
  {
    name: 'vouch_scan_file',
    description: 'Scan an individual code, schema, or config file for Indian PII, Aadhaar/PAN, children data, or log leaks.',
    inputSchema: {
      type: 'object',
      properties: {
        filePath: {
          type: 'string',
          description: 'Path to the file to scan'
        },
        content: {
          type: 'string',
          description: 'Optional file content string (if unsaved in IDE)'
        }
      },
      required: ['filePath']
    },
    handler: async (args: { filePath: string; content?: string }) => {
      if (args.content) {
        const result = scanBuffer(args.content, args.filePath);
        return {
          file: args.filePath,
          findings: result.findings,
          exposure: result.exposure
        };
      } else {
        const result = await scanTarget(args.filePath);
        return {
          file: args.filePath,
          findings: result.findings,
          exposure: result.exposure
        };
      }
    }
  },
  {
    name: 'vouch_generate_manifest',
    description: 'Generate the declarative dpdp-manifest.yaml (RoPA / Record of Processing Activities) for a target codebase.',
    inputSchema: {
      type: 'object',
      properties: {
        directory: {
          type: 'string',
          description: 'Directory to scan and generate manifest for'
        },
        appName: {
          type: 'string',
          description: 'Application name'
        }
      },
      required: ['directory']
    },
    handler: async (args: { directory: string; appName?: string }) => {
      const result = await scanTarget(args.directory, { appName: args.appName });
      const yamlContent = formatManifestYaml(result.manifest);
      return {
        manifestYaml: yamlContent,
        purposes: result.manifest.spec.purposes,
        processors: result.manifest.spec.third_party_processors
      };
    }
  },
  {
    name: 'vouch_calculate_penalty',
    description: 'Calculate DPDP Act statutory penalty exposures and readiness score for given findings.',
    inputSchema: {
      type: 'object',
      properties: {
        directory: {
          type: 'string',
          description: 'Codebase directory to evaluate'
        }
      },
      required: ['directory']
    },
    handler: async (args: { directory: string }) => {
      const result = await scanTarget(args.directory);
      return {
        exposure: result.exposure,
        enforcementDeadline: '2027-05-13',
        daysRemaining: result.exposure.daysRemainingUntilEnforcement
      };
    }
  }
];
