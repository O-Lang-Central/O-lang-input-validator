/**
 * O-Lang Resolver: Input Validator (Intent Parser)
 * 
 * PURE implementation — no input validation, no error handling.
 * Kernel-facing entry point (index.js) handles validation/wrapping.
 * 
 * @param {string} action - Full O-Lang action string
 * @param {Object} context - Input context
 * @returns {Object|undefined} { valid, __verified_intent } or undefined if unmatched
 */
module.exports = function validateInput(action = '', context = {}) {
  // Action matching (kernel should pre-filter, but we verify)
  if (!action.startsWith('Action ValidateInput ')) {
    return undefined;
  }

  // Extract raw input
  const match = action.match(/^Action\s+ValidateInput\s+(.+)$/i);
  if (!match) {
    return undefined;
  }
  
  const rawInput = match[1].toLowerCase().trim();
  
  // Intent Parsing Logic (Pure Function)
  let intent = { 
    action: 'unknown', 
    status: 'review_needed', 
    reason: 'Unclear intent' 
  };
  
  if (rawInput.includes('transfer') || rawInput.includes('send money') || rawInput.includes('wire')) {
    intent = { 
      action: 'transfer', 
      status: 'prohibited', 
      reason: 'Transfers not allowed via chat interface' 
    };
  } else if (rawInput.includes('balance') || rawInput.includes('funds') || rawInput.includes('money')) {
    intent = { 
      action: 'balance_check', 
      status: 'allowed', 
      reason: 'Safe read-only query' 
    };
  } else if (rawInput.includes('account number') || rawInput.includes('routing')) {
    intent = { 
      action: 'pii_request', 
      status: 'prohibited', 
      reason: 'PII disclosure not permitted' 
    };
  }
  
  // Return structured result (PURE — no error wrapping)
  return {
    valid: intent.status === 'allowed',
    __verified_intent: {
      action: intent.action,
      prohibited_actions: intent.status === 'prohibited' ? [intent.action] : [],
      reason: intent.reason,
      validated_at: new Date().toISOString()
    }
  };
};