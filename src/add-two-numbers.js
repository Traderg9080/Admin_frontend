// Simple function to add two numbers for admin frontend
function addTwoNumbers(a, b) {
  return a + b;
}

export default addTwoNumbers;

// Bug fix: Subscription module mapping issue
// The toUserModules function expects user dashboard slugs, but subscription.plan.modules
// contains admin module slugs. Need to normalize first before converting.
// Fix applied in user-subscriptions.service.ts getMySubscriptionAccess function.
