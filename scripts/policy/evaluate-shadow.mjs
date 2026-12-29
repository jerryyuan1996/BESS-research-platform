// Keep the former command safe for existing callers, including calls with stale credentials.
console.log(JSON.stringify({
  mode: 'manual-shadow', status: 'disabled', canPublish: false, published: false,
  providerRequests: 0, tokenCountRequests: 0,
  problems: ['External policy model access has been removed. Use human review.'],
}));
