import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  // A list of all locales that are supported
  locales: ['es', 'en', 'fr', 'pt'],

  // Used when no locale matches
  defaultLocale: 'es',
  
  // Keep the locale prefix in path
  localePrefix: 'always'
});

export const config = {
  // Matcher ignoring API routes, static assets, etc.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
