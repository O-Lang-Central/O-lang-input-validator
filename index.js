/**
 * O-Lang Resolver: Input Validator — Kernel-Facing Entry Point
 * 
 * Handles:
 * - Action string parsing
 * - Input validation
 * - Error wrapping with structured JSON
 * - Conformance test mode
 * - Metadata exports for kernel discovery
 */
const pureResolver = require('./resolver.js');
const declaration = require('./capability.js');

module.exports = function inputValidator(arg1, arg2) {
  let action, context = {};

  // 🔑 AUTO-DETECT SIGNATURE (supports kernel 1.1.x + legacy)
  if (typeof arg1 === 'string' && arg1.startsWith('Action ValidateInput')) {
    // ✅ KERNEL 1.1.x FORMAT
    action = arg1;
    context = arg2 || {};
  } else if (typeof arg1 === 'string' && typeof arg2 === 'object') {
    // ✅ LEGACY: (action, context)
    action = arg1;
    context = arg2;
  } else {
    // ❌ Invalid signature
    return {
      error: JSON.stringify({
        code: 'INVALID_SIGNATURE',
        message: 'Expected: (action: string, context?: object)',
        resolver: declaration.resolverName
      })
    };
  }

  // 🔒 VALIDATE ACTION FORMAT
  if (!action || typeof action !== 'string' || !action.startsWith('Action ValidateInput')) {
    return {
      error: JSON.stringify({
        code: 'INVALID_ACTION_FORMAT',
        message: 'Expected action string starting with "Action ValidateInput"',
        resolver: declaration.resolverName
      })
    };
  }

  // 🧪 CONFORMANCE TEST MODE
  if (process.env.OLANG_CONFORMANCE_TEST) {
    const testResult = pureResolver(action, context);
    if (testResult) {
      return { output: testResult };
    }
    return {
      error: JSON.stringify({
        code: 'INTENT_UNRECOGNIZED',
        message: 'Input did not match any known intent patterns',
        resolver: declaration.resolverName
      })
    };
  }

  // 🚀 PRODUCTION EXECUTION
  try {
    const result = pureResolver(action, context);
    
    if (result) {
      return { output: result };
    }
    
    // Pure resolver returned undefined → action didn't match
    return {
      error: JSON.stringify({
        code: 'ACTION_NOT_HANDLED',
        message: 'Action string did not match ValidateInput pattern',
        resolver: declaration.resolverName
      })
    };
    
  } catch (err) {
    // ✅ CONSISTENT ERROR WRAPPING
    return {
      error: JSON.stringify({
        code: 'RESOLVER_ERROR',
        message: `Intent parsing failed: ${err.message}`,
        resolver: declaration.resolverName
      })
    };
  }
};

// 🔑 METADATA EXPORTS (required for kernel discovery)
module.exports.resolverName = declaration.resolverName;
module.exports.version = declaration.version;
module.exports.capabilities = [declaration.name];
module.exports.deterministic = declaration.properties.deterministic;
module.exports.sideEffects = declaration.properties.sideEffects;

// 🔑 LINK TO PURE RESOLVER (for conformance harness)
module.exports.resolverDeclaration = require('./resolver.js');