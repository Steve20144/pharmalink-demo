
import { Bell, UserCircle } from 'lucide-react';

const Header = () => {
  return (
    <header className="flex items-center justify-between p-4 bg-white border-b">
      <div>
        <p className="text-sm text-gray-500">Σήμερα: 10/1/2026</p>
      </div>
      <div className="flex items-center">
        <Bell className="w-6 h-6 text-gray-600 mr-4" />
        <div className="flex items-center">
          <UserCircle className="w-8 h-8 text-gray-600 mr-2" />
          <div>
            <p className="font-semibold">Αλέξανδρος Χριστοδούλου</p>
            <p className="text-sm text-gray-500">Φαρμακοποιός</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
