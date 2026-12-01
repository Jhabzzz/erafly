import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="page"><main><h1>Off the map.</h1><p>This page doesn’t exist. The rest of the world does.</p><Link className="btn btn-gold" href="/">Back to the globe</Link></main></div>
  );
}
