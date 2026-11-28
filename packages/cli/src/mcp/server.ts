import * as readline from 'node:readline';
import { MCP_TOOLS } from './tools.js';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: any;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export function startMcpServer(): void {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });

  const sendResponse = (response: JsonRpcResponse) => {
    process.stdout.write(JSON.stringify(response) + '\n');
  };

  rl.on('line', async (line) => {
    if (!line.trim()) return;

    let request: JsonRpcRequest;
    try {
      request = JSON.parse(line);
    } catch {
      sendResponse({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON' }
      });
      return;
    }

    const id = request.id !== undefined ? request.id : null;

    try {
      switch (request.method) {
        case 'initialize': {
          sendResponse({
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: '2024-11-05',
              serverInfo: {
                name: 'vouch-dpdp-mcp',
                version: '0.1.0'
              },
              capabilities: {
                tools: {}
              }
            }
          });
          break;
        }

        case 'notifications/initialized': {
          // Notification, no reply needed
          break;
        }

        case 'tools/list': {
          sendResponse({
            jsonrpc: '2.0',
            id,
            result: {
              tools: MCP_TOOLS.map((t) => ({
                name: t.name,
                description: t.description,
                inputSchema: t.inputSchema
              }))
            }
          });
          break;
        }

        case 'tools/call': {
          const { name, arguments: args } = request.params || {};
          const tool = MCP_TOOLS.find((t) => t.name === name);

          if (!tool) {
            sendResponse({
              jsonrpc: '2.0',
              id,
              error: {
                code: -32601,
                message: `Tool not found: ${name}`
              }
            });
            return;
          }

          const output = await tool.handler(args || {});
          sendResponse({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: typeof output === 'string' ? output : JSON.stringify(output, null, 2)
                }
              ]
            }
          });
          break;
        }

        case 'ping': {
          sendResponse({
            jsonrpc: '2.0',
            id,
            result: {}
          });
          break;
        }

        default: {
          sendResponse({
            jsonrpc: '2.0',
            id,
            error: {
              code: -32601,
              message: `Method not found: ${request.method}`
            }
          });
        }
      }
    } catch (err: any) {
      sendResponse({
        jsonrpc: '2.0',
        id,
        error: {
          code: -32000,
          message: err?.message || 'Internal MCP error'
        }
      });
    }
  });

  process.stderr.write('[vouch-dpdp] MCP server started over stdio.\n');
}
