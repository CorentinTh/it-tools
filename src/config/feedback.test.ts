import { describe, expect, it } from 'vitest';
import { buildFeedbackEmailUrl, feedbackEmail } from './feedback';

describe('feedback email link', () => {
  it('addresses feedback to the configured mailbox with page context', () => {
    const url = buildFeedbackEmailUrl('/jwt-parser?source=test');
    const [address, queryString] = url.replace('mailto:', '').split('?');
    const query = new URLSearchParams(queryString);

    expect(address).to.equal(feedbackEmail);
    expect(query.get('subject')).to.equal('WowToolbar Feedback');
    expect(query.get('body')).to.contain('https://wowtoolbar.com/jwt-parser?source=test');
  });
});
