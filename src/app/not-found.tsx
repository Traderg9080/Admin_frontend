import Link from 'next/link';
export default function NotFound(){return <main className="min-h-screen grid place-items-center p-6"><div className="text-center"><div className="text-5xl font-semibold">404</div><p className="text-sm text-gray-500 my-3">This page could not be found.</p><Link className="btn primary" href="/dashboard">Back to dashboard</Link></div></main>}
