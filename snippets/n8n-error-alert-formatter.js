/**
 * Format an n8n error-workflow payload into a readable alert message.
 *
 * In n8n, create an Error Trigger workflow, then pass its output item into a
 * Code node (or your own service) and send the result to Slack, WhatsApp,
 * Telegram or email. No dependencies; works in a plain Code node if you paste
 * the function and call it with `$input.first().json`.
 *
 * Usage:
 *   const text = formatN8nErrorAlert($input.first().json, {
 *     baseUrl: "https://n8n.example.com",
 *   });
 *   return [{ json: { text } }];
 */
export function formatN8nErrorAlert(payload, options = {}) {
  const execution = payload?.execution ?? {};
  const workflow = payload?.workflow ?? {};
  const error = execution.error ?? payload?.error ?? {};

  const workflowName = workflow.name ?? "Unknown workflow";
  const nodeName = error.node?.name ?? execution.lastNodeExecuted ?? "unknown node";
  const message = error.message ?? "No error message provided";
  const executionId = execution.id ?? payload?.executionId;

  const lines = [
    `🚨 n8n workflow failed: ${workflowName}`,
    `Node: ${nodeName}`,
    `Error: ${message}`,
  ];

  if (executionId != null) {
    lines.push(`Execution: ${executionId}`);
    if (options.baseUrl && workflow.id != null) {
      const base = String(options.baseUrl).replace(/\/$/, "");
      lines.push(`Open: ${base}/workflow/${workflow.id}/executions/${executionId}`);
    }
  }

  if (error.description) lines.push(`Details: ${error.description}`);
  return lines.join("\n");
}
