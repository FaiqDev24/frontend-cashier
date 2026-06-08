//
// Spinner.jsx
// Komponen loading spinner yang reusable.
// Digunakan saat data sedang di-fetch dari API.
//

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizes[size]} border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin`}
      />
    </div>
  );
}

//
// FullPageSpinner: spinner yang menutupi seluruh area konten
//
export function FullPageSpinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Spinner size="lg" />
        <p className="mt-3 text-sm text-slate-500">Memuat data...</p>
      </div>
    </div>
  );
}
