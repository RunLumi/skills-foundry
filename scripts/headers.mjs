// The security headers of every /skills/ page: the build deploys them, and the preview server sends the same policy.
// Google chooses one of its analytics hosts per visitor; omitting a host drops those visits silently without an error
// on the page. Advertising hosts (doubleclick.net, www.google.com/ads, *.google.com) stay excluded.
const analyticsHosts='https://www.google-analytics.com https://region1.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com';
export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self' https://www.googletagmanager.com; connect-src "+analyticsHosts+"; img-src 'self' https://www.googletagmanager.com "+analyticsHosts+"; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
export function cloudflareHeaders(){return '/skills/*\n'+Object.entries(securityHeaders).map(([k,v])=>'  '+k+': '+v+'\n').join('');}
