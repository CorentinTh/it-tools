export const feedbackEmail = 'zoey95274@gmail.com';

export function buildFeedbackEmailUrl(pagePath = '/') {
  const pageUrl = new URL(pagePath, 'https://wowtoolbar.com').href;
  const query = new URLSearchParams({
    subject: 'WowToolbar Feedback',
    body: `Hi WowToolbar,\n\nI'd like to share the following feedback:\n\n\nPage: ${pageUrl}`,
  });

  return `mailto:${feedbackEmail}?${query.toString()}`;
}
