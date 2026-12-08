import { fontStylesheetUrl, themeRootProps } from '@/lib/storefront-templates.js';
import './storefront.css';
import './product-reviews.css';

/**
 * The storefront design-system root. Everything inside reads its colours,
 * fonts and shape from the CSS custom properties set here, so one published
 * theme styles every customer page the same way.
 */
export default function ThemeRoot({ theme, className = '', children }) {
  return (
    <div className={`sf ${className}`.trim()} {...themeRootProps(theme)}>
      {/* React hoists these into <head>; a stylesheet link loads in parallel. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={fontStylesheetUrl(theme)} precedence="default" />
      {children}
    </div>
  );
}
