import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MenuItemModal from '@/components/MenuItemModal';
import { MenuItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Filter } from 'lucide-react';

const MenuPage = () => {
  const { menuItems, incrementSales } = useData();
  const { addOrder } = useAuth();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(menuItems.map(item => item.category)))];

  // Filter items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleItemClick = (item: MenuItem) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleAddToCart = (
    item: MenuItem, 
    portion: string, 
    accompaniments: string[], 
    quantity: number, 
    totalPrice: number
  ) => {
    // Create order
    const orderItems = [{
      id: item.id,
      name: item.name,
      portion,
      accompaniments,
      price: totalPrice / quantity,
      quantity
    }];

    addOrder({
      items: orderItems,
      total: totalPrice,
      status: 'Confirmée'
    });

    // Increment sales count
    incrementSales(item.id, quantity);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Nos Menus</h1>
          <p className="text-lg text-gray-600">
            Découvrez notre sélection de plats préparés avec soin
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-label="Recherche" />
            <Input
              placeholder="Rechercher un plat..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="pl-10"
              aria-label="Recherche de plat"
            />
          </div>

          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              <TabsTrigger value="all">Tous</TabsTrigger>
              {categories.slice(1).map(category => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <Card 
              key={item.id} 
              className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleItemClick(item)}
              aria-label={`Voir plus sur ${item.name}`}
            >
              <div className="relative">
                <img
                  src={item.image}
                  alt={`Photo de ${item.name}`}
                  className="w-full h-48 object-cover"
                />
                <Badge 
                  className="absolute top-2 right-2 bg-green-600"
                >
                  {item.salesCount} vendus
                </Badge>
              </div>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-1">{item.name}</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                  <span className="text-lg font-bold text-orange-600 ml-2">
                    À partir de {item.basePrice.toFixed(2)}€
                  </span>
                </div>
                <CardDescription className="line-clamp-2 mt-2">
                  {item.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Allergens */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Allergènes:</p>
                    <div className="flex flex-wrap gap-1">
                      {item.allergens.map(allergen => (
                        <Badge key={allergen} variant="destructive" className="text-xs">
                          {allergen}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Portions available */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Portions disponibles:</p>
                    <div className="flex flex-wrap gap-1">
                      {item.portions.map(portion => (
                        <Badge key={portion.name} variant="outline" className="text-xs">
                          {portion.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full mt-4" aria-label={`Commander ${item.name}`}>
                    Voir les détails et commander
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* No results */}
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Filter className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun plat trouvé
            </h3>
            <p className="text-gray-600">
              Essayez de modifier vos critères de recherche
            </p>
          </div>
        )}
      </div>

      <MenuItemModal
        item={selectedItem}
        open={showModal}
        onOpenChange={setShowModal}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
};

export default MenuPage;