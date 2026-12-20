export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self' https://www.googletagmanager.com; connect-src https://www.google-analytics.com https://region1.google-analytics.com; img-src 'self' https://www.google-analytics.com https://www.googletagmanager.com; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
export function cloudflareHeaders(){return '/skills/*\n'+Object.entries(securityHeaders).map(([k,v])=>'  '+k+': '+v+'\n').join('');}
