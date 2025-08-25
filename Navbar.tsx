import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Settings } from 'lucide-react';
import AuthDialog from './AuthDialog';

// Palette de dégradés doux (pastel)
const GRADIENTS = [
  'from-blue-100 via-indigo-100 to-pink-100',
  'from-pink-100 via-rose-100 to-orange-100',
  'from-green-100 via-teal-100 to-cyan-100',
  'from-yellow-100 via-pink-100 to-purple-100',
  'from-fuchsia-100 via-purple-100 to-cyan-100',
  'from-orange-100 via-amber-100 to-yellow-100',
  'from-lime-100 via-green-100 to-emerald-100',
  'from-violet-100 via-indigo-100 to-sky-100',
];

function getRandomGradient(exclude: string | null) {
  let options = GRADIENTS.filter(g => g !== exclude);
  if (options.length === 0) options = GRADIENTS;
  return options[Math.floor(Math.random() * options.length)];
}

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const navItems = [
    { name: 'Accueil', path: '/' },
    { name: 'Nos Menus', path: '/menu' },
    { name: 'Galerie', path: '/gallery' }
  ];

  const isActive = (path: string) => location.pathname === path;

  // Gestion du gradient doux aléatoire
  const [gradient, setGradient] = useState(GRADIENTS[0]);
  useEffect(() => {
    const changeGradient = () => setGradient(prev => getRandomGradient(prev));
    const interval = setInterval(changeGradient, 5 * 60 * 1000); // 5 min
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <nav
        className={`
          sticky top-0 z-50
          bg-gradient-to-r ${gradient}
          shadow-xl border-b-2 border-white/60
          transition-all duration-1000
          rounded-b-3xl
          backdrop-blur-md
        `}
        style={{ minHeight: '5.5rem' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center space-x-4">
              <Link to="/" className="flex-shrink-0 flex items-center space-x-2">
                <img
                  src="/logo-shakaflavors.svg"
                  alt="Logo ShakaFlavors"
                  className="h-12 w-12 rounded-full bg-white shadow-lg border-2 border-blue-200"
                  style={{ objectFit: 'cover' }}
                />
                <span className="text-3xl font-extrabold text-blue-500 tracking-wide drop-shadow-lg font-poppins">
                  ShakaFlavors
                </span>
              </Link>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-5 py-2 rounded-2xl text-lg font-semibold transition-all duration-200 font-poppins shadow-sm
                    ${
                      isActive(item.path)
                        ? 'bg-white/90 text-blue-400 shadow-md scale-105'
                        : 'text-blue-700 hover:bg-white/60 hover:text-blue-600'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center space-x-2 border-blue-200 bg-white/80 hover:bg-blue-100">
                      <User className="w-5 h-5 text-blue-400" />
                      <span className="hidden sm:inline text-blue-600 font-bold">{user?.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex items-center">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profil</span>
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === 'admin' && (
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="flex items-center">
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Administration</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-blue-400">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Déconnexion</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => setShowAuthDialog(true)}
                  className="bg-white/90 text-blue-500 font-bold border-blue-200 hover:bg-blue-100 transition-all"
                >
                  Se connecter
                </Button>
              )}
            </div>
          </div>
          {/* Mobile menu */}
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-xl text-lg font-semibold transition-all duration-200 font-poppins shadow-sm
                    ${
                      isActive(item.path)
                        ? 'bg-white/80 text-blue-400 shadow-md'
                        : 'text-blue-600 hover:bg-white/60 hover:text-blue-500'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>
      <AuthDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} />
    </>
  );
};

export default Navbar;