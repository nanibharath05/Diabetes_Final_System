// Overwritten at build time by scripts/set-prod-env.js from CORE_API_URL /
// CHATBOT_API_URL environment variables (see vercel-build in package.json).
// Falls back to relative paths if those aren't set.
export const environment = {
  production: true,
  coreApiUrl: '',
  chatbotApiUrl: ''
};
