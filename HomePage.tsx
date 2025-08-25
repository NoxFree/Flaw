import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Star, Clock, Users, Upload } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const DEFAULT_HERO_IMG = "/default-hero.jpg";

const HomePage = () => {
  const { getTopSellingItems } = useData();
  const topSellingItems = getTopSellingItems(3);
  const { user } = useAuth();

  // Hero image uploadable par admin
  const [heroImage, setHeroImage] = useState<string>(DEFAULT_HERO_IMG);

  const handleHeroImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setHeroImage(URL.createObjectURL(file));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-100 to-red-50">

      {/* Hero Section */}
      <section className="relative w-full min-h-[380px] md:min-h-[480px] flex items-center justify-center overflow-hidden">
        <img
          src={heroImage}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover brightness-75"
          style={{ zIndex: 1 }}
        />
        <div className="relative z-10 max-w-3xl mx-auto text-center py-16 px-6">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 drop-shadow-lg">
            Bienvenue chez ShakaFlavors
          </h1>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed drop-shadow">
            Savourez nos plats uniques, préparés avec passion et des ingrédients frais de qualité.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90 shadow-lg font-bold">
              <Link to="/menu">Découvrir nos menus</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-orange-100 text-orange-50 hover:bg-orange-100/10 font-bold">
              <Link to="/gallery">Voir la galerie</Link>
            </Button>
          </div>
          {/* Upload Hero Image - admin only */}
          {user?.role === 'admin' && (
            <div className="mt-8 flex flex-col items-center">
              <label htmlFor="hero-upload" className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded shadow font-bold text-orange-700 cursor-pointer hover:bg-orange-100 border border-orange-200">
                <Upload className="w-5 h-5" />
                Changer l'image du hero
                <input
                  id="hero-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleHeroImageChange}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-white/70 mt-1">Image visible uniquement sur la page d'accueil</span>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white shadow-inner rounded-t-3xl">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: <Star className="w-6 h-6 text-orange-600" />, value: "4.8/5", label: "Note moyenne" },
            { icon: <Clock className="w-6 h-6 text-orange-600" />, value: "30 min", label: "Temps de livraison" },
            { icon: <Users className="w-6 h-6 text-orange-600" />, value: "1000+", label: "Clients satisfaits" }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mb-4">
                {stat.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{stat.value}</h3>
              <p className="text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Selling Items */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Nos 3 plats les plus vendus
            </h2>
            <p className="text-lg text-gray-600">
              Découvrez les favoris de nos clients
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {topSellingItems.map((item, index) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-xl transition-shadow border-orange-200">
                <div className="relative">
                  <img src={item.image} alt={`Photo de ${item.name}`} className="w-full h-48 object-cover" />
                  <Badge className="absolute top-2 left-2 bg-orange-600">#{index + 1} Plus vendu</Badge>
                  <Badge variant="secondary" className="absolute top-2 right-2">{item.salesCount} ventes</Badge>
                </div>
                <CardHeader>
                  <CardTitle className="flex justify-between items-start">
                    {item.name}
                    <span className="text-orange-600 font-bold">{item.basePrice.toFixed(2)}€</span>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {item.allergens.slice(0, 3).map(allergen => (
                      <Badge key={allergen} variant="outline" className="text-xs">{allergen}</Badge>
                    ))}
                  </div>
                  <Button asChild className="w-full bg-orange-600 hover:bg-orange-700">
                    <Link to="/menu">Commander maintenant</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-orange-600 to-red-500 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Prêt à commander ?</h2>
          <p className="text-xl mb-8 text-orange-100">
            Explorez notre menu complet et découvrez tous nos délicieux plats
          </p>
          <Button asChild size="lg" variant="secondary" className="text-orange-600 bg-white hover:bg-orange-50">
            <Link to="/menu">Voir tous nos menus</Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;