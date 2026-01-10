
import Link from 'next/link';
import { Home, Users, Stethoscope, Pill, Package, FileText, ShoppingCart, GitCompareArrows, Settings } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-gray-50 p-4 border-r">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-blue-600">PharmaLink 360</h1>
        <p className="text-sm text-gray-500">CRM-ERP System</p>
      </div>
      <nav>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Κύριο Μενού</h2>
        <ul>
          <li className="mb-2">
            <Link href="/dashboard" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100 bg-blue-100 font-semibold">
              <Home className="w-5 h-5 mr-3" />
              Αρχική
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/patients" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <Users className="w-5 h-5 mr-3" />
              Ασθενείς
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/doctors" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <Stethoscope className="w-5 h-5 mr-3" />
              Ιατροί
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/drugs" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <Pill className="w-5 h-5 mr-3" />
              Φάρμακα
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/inventory" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <Package className="w-5 h-5 mr-3" />
              Απόθεμα
            </Link>
          </li>
        </ul>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-8 mb-3">Λειτουργίες</h2>
        <ul>
          <li className="mb-2">
            <Link href="/dashboard/orders" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <ShoppingCart className="w-5 h-5 mr-3" />
              Παραγγελίες
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/prescriptions" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <FileText className="w-5 h-5 mr-3" />
              Συνταγές
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/dashboard/transactions" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
              <GitCompareArrows className="w-5 h-5 mr-3" />
              Συναλλαγές
            </Link>
          </li>
        </ul>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-8 mb-3">Ρυθμίσεις</h2>
        <ul>
            <li className="mb-2">
                <Link href="/dashboard/settings" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-blue-100">
                <Settings className="w-5 h-5 mr-3" />
                Ρυθμίσεις
                </Link>
            </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
