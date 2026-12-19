export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
export function cloudflareHeaders(){return '/skills/*\n'+Object.entries(securityHeaders).map(([k,v])=>'  '+k+': '+v+'\n').join('');}
