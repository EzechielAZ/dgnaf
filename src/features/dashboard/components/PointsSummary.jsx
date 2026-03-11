import React from 'react'

export default function PointsSummary({ points }) {
  const categories = [
    { key: 'personnel', label: 'Points personnels', color: 'blue' },
    { key: 'direct', label: 'Parrainage direct', color: 'green' },
    { key: 'indirect', label: 'Réseau élargi', color: 'purple' },
    { key: 'total', label: 'Total des points', color: 'gold' }
  ]

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Mes points</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.key}
            className={`p-4 rounded-lg border-l-4 ${
              cat.color === 'blue' ? 'border-blue-500 bg-blue-50' :
              cat.color === 'green' ? 'border-green-500 bg-green-50' :
              cat.color === 'purple' ? 'border-purple-500 bg-purple-50' :
              'border-yellow-500 bg-yellow-50'
            }`}
          >
            <p className="text-sm text-gray-600">{cat.label}</p>
            <p className={`text-2xl font-bold ${
              cat.color === 'blue' ? 'text-blue-700' :
              cat.color === 'green' ? 'text-green-700' :
              cat.color === 'purple' ? 'text-purple-700' :
              'text-yellow-700'
            }`}>
              {points[cat.key]?.toLocaleString() || 0}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}