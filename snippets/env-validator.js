/**
 * Validate environment variables at startup and fail with ONE clear error
 * listing everything that is missing or malformed, instead of crashing
 * halfway through a workflow run. No dependencies.
 *
 * Usage:
 *   import { validateEnv } from "./env-validator.js";
 *
 *   const env = validateEnv({
 *     OPENAI_API_KEY: { required: true },
 *     PORT: { type: "number", default: 3000 },
 *     APP_URL: { type: "url", required: true },
 *     DEBUG: { type: "boolean", default: false },
 *     NODE_ENV: { choices: ["development", "production"], default: "development" },
 *   });
 *   // env.PORT is a number, env.DEBUG is a boolean, etc.
 */
export function validateEnv(schema, source = process.env) {
  const values = {};
  const problems = [];

  for (const [name, rule] of Object.entries(schema)) {
    const raw = source[name];

    if (raw == null || raw === "") {
      if ("default" in rule) values[name] = rule.default;
      else if (rule.required) problems.push(`${name} is required but missing`);
      continue;
    }

    if (rule.choices && !rule.choices.includes(raw)) {
      problems.push(`${name} must be one of: ${rule.choices.join(", ")}`);
      continue;
    }

    switch (rule.type) {
      case "number": {
        const num = Number(raw);
        if (!Number.isFinite(num)) problems.push(`${name} must be a number, got "${raw}"`);
        else values[name] = num;
        break;
      }
      case "boolean": {
        if (["true", "1", "yes"].includes(raw.toLowerCase())) values[name] = true;
        else if (["false", "0", "no"].includes(raw.toLowerCase())) values[name] = false;
        else problems.push(`${name} must be a boolean, got "${raw}"`);
        break;
      }
      case "url": {
        try {
          values[name] = new URL(raw).toString();
        } catch {
          problems.push(`${name} must be a valid URL, got "${raw}"`);
        }
        break;
      }
      default:
        values[name] = raw;
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid environment:\n- ${problems.join("\n- ")}`);
  }
  return values;
}
