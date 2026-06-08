//
// Badge.jsx
// Komponen label/badge kecil untuk status, kategori, dll.
//
// Props:
// - color: 'blue' | 'green' | 'yellow' | 'red' | 'slate' (default: 'blue')
// - children: teks di dalam badge
//

export default function Badge({ color = 'blue', children }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-700 ring-blue-600/20',
    green:  'bg-green-50 text-green-700 ring-green-600/20',
    yellow: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
    red:    'bg-red-50 text-red-700 ring-red-600/20',
    slate:  'bg-slate-100 text-slate-700 ring-slate-600/20',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[color]}`}>
      {children}
    </span>
  );
}
