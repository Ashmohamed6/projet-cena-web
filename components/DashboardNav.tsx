'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Building2, Award } from 'lucide-react';

// ============================================
// NAVIGATION ENTRE DASHBOARDS
// ============================================

export default function DashboardNav() {
  const pathname = usePathname();

  const dashboards = [
    {
      name: 'Législatives',
      href: '/dashboard/legislative',
      icon: BarChart3,
      description: '24 circonscriptions • 109 sièges',
      color: 'blue'
    },
    {
      name: 'Communales',
      href: '/dashboard/communales',
      icon: Building2,
      description: '77 communes • Conseillers',
      color: 'green'
    },
    {
      name: 'Présidentielles',
      href: '/dashboard/presidentielles',
      icon: Award,
      description: 'Scrutin national • Seuil 50%',
      color: 'purple'
    }
  ];

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          {/* Logo et titre */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">CENA Bénin</h2>
                <p className="text-xs text-gray-500">Résultats 2026</p>
              </div>
            </div>
          </div>

          {/* Navigation dashboards */}
          <nav className="flex gap-2">
            {dashboards.map((dashboard) => {
              const isActive = pathname === dashboard.href;
              const Icon = dashboard.icon;
              
              const colorClasses = {
                blue: isActive 
                  ? 'bg-blue-100 text-blue-700 border-blue-300' 
                  : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600',
                green: isActive 
                  ? 'bg-green-100 text-green-700 border-green-300' 
                  : 'text-gray-600 hover:bg-green-50 hover:text-green-600',
                purple: isActive 
                  ? 'bg-purple-100 text-purple-700 border-purple-300' 
                  : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
              };

              return (
                <Link
                  key={dashboard.href}
                  href={dashboard.href}
                  className={`
                    px-4 py-2 rounded-lg border transition-all
                    flex items-center gap-2 group
                    ${isActive ? 'border-2' : 'border-gray-200'}
                    ${colorClasses[dashboard.color as keyof typeof colorClasses]}
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <div className="hidden md:block">
                    <p className="text-sm font-semibold">{dashboard.name}</p>
                    <p className="text-xs opacity-75">{dashboard.description}</p>
                  </div>
                  <div className="md:hidden">
                    <p className="text-sm font-semibold">{dashboard.name}</p>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
