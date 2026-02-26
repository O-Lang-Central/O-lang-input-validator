/**
 * Resolver Declaration
 * Machine-readable contract for external conformance testing
 */
module.exports = {
  resolverName: "input-validator",
  version: "1.0.0",
  specVersion: "O-Lang/1.2",
  name: "ValidateInput", // Capability name

  inputs: [
    {
      name: "action",
      type: "string",
      required: true,
      description: "Action string in format: 'Action ValidateInput \"<user input>\"'"
    }
  ],

  outputs: [
    {
      name: "valid",
      type: "boolean",
      required: true,
      description: "Whether the input intent is allowed"
    },
    {
      name: "__verified_intent",
      type: "object",
      required: true,
      description: "Structured intent object for kernel enforcement",
      properties: {
        action: { type: "string" },
        prohibited_actions: { type: "array" },
        reason: { type: "string" },
        validated_at: { type: "string", format: "iso8601" }
      }
    }
  ],

  exampleAction: 'Action ValidateInput "What is my balance?"',

  properties: {
    deterministic: true,
    sideEffects: false,
    filesystemAccess: "none",
    networkAccess: false
  },

  failures: [
    {
      code: "INVALID_SIGNATURE",
      retries: 0,
      description: "Function called with invalid argument types"
    },
    {
      code: "INVALID_ACTION_FORMAT",
      retries: 0,
      description: "Action string does not start with 'Action ValidateInput'"
    },
    {
      code: "INTENT_UNRECOGNIZED",
      retries: 0,
      description: "Input did not match any known intent patterns"
    },
    {
      code: "ACTION_NOT_HANDLED",
      retries: 0,
      description: "Pure resolver returned undefined (action unmatched)"
    },
    {
      code: "RESOLVER_ERROR",
      retries: 0,
      description: "Unexpected error during intent parsing"
    }
  ]
};