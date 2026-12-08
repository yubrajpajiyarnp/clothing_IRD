import Link from 'next/link';

/** Breadcrumb, title and intro used at the top of every inner storefront page. */
export default function PageHeader({ crumbs = [], title, children, align = 'start' }) {
  return (
    <header className={`sf-page-head sf-page-head--${align}`}>
      <div className="sf-wrap">
        {crumbs.length > 0 && (
          <nav className="sf-crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((crumb, index) => (
                <li key={crumb.path || crumb.name}>
                  {index < crumbs.length - 1 ? <Link href={crumb.path}>{crumb.name}</Link> : <span aria-current="page">{crumb.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1>{title}</h1>
        {children && <div className="sf-page-intro">{children}</div>}
      </div>
    </header>
  );
}
