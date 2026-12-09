import { Mail } from '@vicons/tabler';
import { defineTool } from '../tool';

export const tool = defineTool({
  name: 'Smtp tester',
  path: '/smtp-tester',
  description: 'Check whether an email server can connect, negotiate TLS/SSL encryption, authenticate credentials, and send test emails while showing where errors happen',
  keywords: ['smtp', 'tester'],
  component: () => import('./smtp-tester.vue'),
  icon: Mail,
  createdAt: new Date('2026-12-08'),
});
