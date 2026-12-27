import { Key } from '@vicons/tabler';
import { defineTool } from '../tool';

export const tool = defineTool({
  name: 'Secret key generator',
  path: '/secret-key-generator',
  description: 'Generate a cryptographically secure random key locally in your browser.',
  keywords: ['secret_key', 'signing', 'random', 'crypto', 'docker', 'env', 'hex', 'base64', 'base64url'],
  component: () => import('./secret-key-generator.tool.vue'),
  icon: Key,
});
