import { oldHashes } from '@/lib/old-links';

/** Runs before the page is drawn, so an old link such as /#teja opens the new page at once. */
export function OldLinks() {
  const code = `(function(m){function go(){var k=location.hash.slice(1).toLowerCase();if(location.pathname==="/"&&Object.prototype.hasOwnProperty.call(m,k))location.replace(m[k])}go();addEventListener("hashchange",go)})(${JSON.stringify(oldHashes)})`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
