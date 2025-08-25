import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Plus, 
  Edit, 
  Trash2, 
  BarChart3, 
  Users, 
  ShoppingBag,
  TrendingUp,
  Settings,
  LineChart
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { MenuItem } from '@/contexts/DataContext';

// Dummy graph component for illustration. Replace with a real chart library in production.
const RevenueGraph = ({ revenues }: { revenues: { date: string, amount: number }[] }) => (
  <div className="w-full max-w-2xl mx-auto my-6 bg-white border rounded shadow p-4">
    <h4 className="text-lg font-semibold mb-2 flex items-center"><LineChart className="w-4 h-4 mr-2" />Évolution des revenus</h4>
    <div className="h-32 bg-gradient-to-r from-orange-100 to-red-100 rounded flex items-end space-x-2 p-2">
      {revenues.map((r, i) => (
        <div key={i} className="flex flex-col items-center flex-1">
          <div
            className="w-4 bg-orange-400 rounded"
            style={{ height: `${Math.max(r.amount / 10, 5)}px` }}
            title={`€${r.amount} le ${r.date}`}
          />
          <span className="text-xs text-gray-600 mt-1">{new Date(r.date).getDate()}</span>
        </div>
      ))}
    </div>
    <div className="flex justify-end">
      <span className="text-xs text-gray-500">* Schéma illustratif</span>
    </div>
  </div>
);

const AdminPage = () => {
  const { user } = useAuth();
  const { 
    menuItems, 
    addMenuItem, 
    updateMenuItem, 
    deleteMenuItem,
    galleryImages,
    getTopSellingItems,
    orders // <-- Ajoute orders dans ton DataContext pour exploiter l'historique des commandes
  } = useData();
  
  const [showAddMenuDialog, setShowAddMenuDialog] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Redirect if not admin
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Statistics
  const totalMenuItems = menuItems.length;
  const totalGalleryImages = galleryImages.length;
  const totalSales = menuItems.reduce((sum, item) => sum + item.salesCount, 0);
  const topSellingItems = getTopSellingItems(3);

  const categories = Array.from(new Set(menuItems.map(item => item.category)));

  // ---- Revenus
  // Regroupe les commandes par jour pour le graphique
  const revenuesPerDay: { [date: string]: number } = {};
  orders?.forEach(order => {
    const date = new Date(order.date).toLocaleDateString('fr-FR');
    revenuesPerDay[date] = (revenuesPerDay[date] || 0) + order.total;
  });
  const revenuesArray = Object.entries(revenuesPerDay).map(([date, amount]) => ({ date, amount }));

  // Liste détaillée des plats vendus
  const soldItems = orders?.flatMap(order => 
    order.items.map(item => ({
      client: order.userName || 'Client inconnu',
      plat: item.name,
      portion: item.portion || '',
      accompaniments: item.accompaniments?.join(', ') || '',
      prix: item.price,
      quantite: item.quantity,
      date: order.date
    }))
  ) || [];

  const handleAddMenuItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);
    
    const portions: {name: string; multiplier: number}[] = [];
    const accompaniments: {name: string; price: number}[] = [];
    const allergens: string[] = [];

    // Parse portions
    const portionsStr = formData.get('portions') as string;
    if (portionsStr) {
      try {
        portionsStr.split(',').forEach(p => {
          const [name, multiplier] = p.trim().split(':');
          if (!name || !multiplier || isNaN(Number(multiplier))) {
            throw new Error('Format portions invalide');
          }
          portions.push({ name: name.trim(), multiplier: parseFloat(multiplier) });
        });
      } catch {
        setFormError("Erreur dans le format des portions (ex: Petite:1, Moyenne:1.3)");
        return;
      }
    }

    // Parse accompaniments
    const accompanimentsStr = formData.get('accompaniments') as string;
    if (accompanimentsStr) {
      try {
        accompanimentsStr.split(',').forEach(a => {
          const [name, price] = a.trim().split(':');
          if (!name || !price || isNaN(Number(price))) {
            throw new Error('Format accompagnements invalide');
          }
          accompaniments.push({ name: name.trim(), price: parseFloat(price) });
        });
      } catch {
        setFormError("Erreur dans le format des accompagnements (ex: Frites:4.00, Salade:3.50)");
        return;
      }
    }

    // Parse allergens
    const allergensStr = formData.get('allergens') as string;
    if (allergensStr) {
      allergens.push(...allergensStr.split(',').map(a => a.trim()).filter(Boolean));
    }

    // Validation
    if (
      !formData.get('name') ||
      !formData.get('description') ||
      !formData.get('image') ||
      !formData.get('category') ||
      !formData.get('basePrice')
    ) {
      setFormError("Tous les champs obligatoires doivent être remplis.");
      return;
    }

    const newItem = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      image: formData.get('image') as string,
      category: formData.get('category') as string,
      basePrice: parseFloat(formData.get('basePrice') as string),
      portions,
      accompaniments,
      allergens
    };

    addMenuItem(newItem);
    toast.success('Plat ajouté avec succès !');
    setShowAddMenuDialog(false);
    (e.target as HTMLFormElement).reset();
  };

  const handleDeleteMenuItem = (id: string, name: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${name}" ?`)) {
      deleteMenuItem(id);
      toast.success('Plat supprimé');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Administration</h1>
          <p className="text-lg text-gray-600">
            Gérez votre restaurant et consultez les statistiques
          </p>
        </div>

        {/* Welcome message */}
        <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-blue-800 font-medium">
            Bienvenue {user.name} ! Vous êtes connecté en tant qu'administrateur.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plats au menu</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMenuItems}</div>
              <p className="text-xs text-muted-foreground">plats disponibles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Images galerie</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalGalleryImages}</div>
              <p className="text-xs text-muted-foreground">images publiées</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total ventes</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSales}</div>
              <p className="text-xs text-muted-foreground">plats vendus</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Catégories</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{categories.length}</div>
              <p className="text-xs text-muted-foreground">catégories actives</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="menu" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="menu">Gestion du Menu</TabsTrigger>
            <TabsTrigger value="stats">Statistiques</TabsTrigger>
            <TabsTrigger value="revenu">Revenus</TabsTrigger>
            <TabsTrigger value="gallery">Galerie</TabsTrigger>
          </TabsList>

          {/* Menu Management */}
          <TabsContent value="menu">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Gestion du Menu</CardTitle>
                  <CardDescription>
                    Ajoutez, modifiez ou supprimez des plats
                  </CardDescription>
                </div>
                <Dialog open={showAddMenuDialog} onOpenChange={setShowAddMenuDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter un plat
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Ajouter un nouveau plat</DialogTitle>
                      <DialogDescription>
                        Remplissez les informations du nouveau plat
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddMenuItem} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Nom du plat *</Label>
                          <Input id="name" name="name" required />
                        </div>
                        <div>
                          <Label htmlFor="category">Catégorie *</Label>
                          <Input id="category" name="category" placeholder="Ex: Pizzas" required />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Description *</Label>
                        <Textarea id="description" name="description" required />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="basePrice">Prix de base *</Label>
                          <Input id="basePrice" name="basePrice" type="number" step="0.01" required />
                        </div>
                        <div>
                          <Label htmlFor="image">URL de l'image *</Label>
                          <Input id="image" name="image" type="url" required />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="portions">Portions (format: nom:multiplicateur, ...)</Label>
                        <Input 
                          id="portions" 
                          name="portions" 
                          placeholder="Ex: Petite:1, Moyenne:1.3, Grande:1.6"
                        />
                      </div>
                      <div>
                        <Label htmlFor="accompaniments">Accompagnements (format: nom:prix, ...)</Label>
                        <Input 
                          id="accompaniments" 
                          name="accompaniments" 
                          placeholder="Ex: Frites:4.00, Salade:3.50"
                        />
                      </div>
                      <div>
                        <Label htmlFor="allergens">Allergènes (séparés par des virgules)</Label>
                        <Input 
                          id="allergens" 
                          name="allergens" 
                          placeholder="Ex: Gluten, Lactose, Œufs"
                        />
                      </div>
                      {formError && (
                        <div className="text-red-600 text-sm">{formError}</div>
                      )}
                      <div className="flex gap-3">
                        <Button type="button" variant="outline" onClick={() => setShowAddMenuDialog(false)} className="flex-1">
                          Annuler
                        </Button>
                        <Button type="submit" className="flex-1">Ajouter le plat</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {menuItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <img 
                          src={item.image} 
                          alt={`Photo de ${item.name}`}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div>
                          <h4 className="font-semibold">{item.name}</h4>
                          <p className="text-sm text-gray-600">{item.category} • {item.basePrice}€</p>
                          <div className="flex space-x-2 mt-1">
                            <Badge variant="secondary">{item.salesCount} ventes</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" disabled title="Fonction d'édition à venir">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDeleteMenuItem(item.id, item.name)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Statistics */}
          <TabsContent value="stats">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques des ventes</CardTitle>
                <CardDescription>
                  Analysez les performances de vos plats
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-4">Top 3 des plats les plus vendus</h4>
                    <div className="space-y-3">
                      {topSellingItems.map((item, index) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold">
                              #{index + 1}
                            </div>
                            <div>
                              <h5 className="font-medium">{item.name}</h5>
                              <p className="text-sm text-gray-600">{item.category}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{item.salesCount} ventes</p>
                            <p className="text-sm text-gray-600">{item.basePrice.toFixed(2)}€</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Revenus */}
          <TabsContent value="revenu">
            <Card>
              <CardHeader>
                <CardTitle>Revenus et ventes</CardTitle>
                <CardDescription>
                  Suivi financier et détails des plats vendus
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RevenueGraph revenues={revenuesArray} />
                <div className="overflow-x-auto mt-8">
                  <table className="min-w-full border text-sm bg-white">
                    <thead>
                      <tr className="bg-orange-100">
                        <th className="px-4 py-2">Date</th>
                        <th className="px-4 py-2">Client</th>
                        <th className="px-4 py-2">Plat</th>
                        <th className="px-4 py-2">Portion</th>
                        <th className="px-4 py-2">Accompagnements</th>
                        <th className="px-4 py-2">Quantité</th>
                        <th className="px-4 py-2">Prix unitaire</th>
                        <th className="px-4 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {soldItems.length === 0 && (
                        <tr>
                          <td colSpan={8} className="text-center py-4">Aucune vente enregistrée</td>
                        </tr>
                      )}
                      {soldItems.map((s, i) => (
                        <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : ""}>
                          <td className="px-4 py-2">{new Date(s.date).toLocaleDateString('fr-FR')}</td>
                          <td className="px-4 py-2">{s.client}</td>
                          <td className="px-4 py-2">{s.plat}</td>
                          <td className="px-4 py-2">{s.portion}</td>
                          <td className="px-4 py-2">{s.accompaniments}</td>
                          <td className="px-4 py-2">{s.quantite}</td>
                          <td className="px-4 py-2">{s.prix.toFixed(2)}€</td>
                          <td className="px-4 py-2">{(s.prix * s.quantite).toFixed(2)}€</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Gallery Management */}
          <TabsContent value="gallery">
            <Card>
              <CardHeader>
                <CardTitle>Gestion de la Galerie</CardTitle>
                <CardDescription>
                  Consultez les images de la galerie (ajout/suppression via la page Galerie)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {galleryImages.map(image => (
                    <div key={image.id} className="relative">
                      <img 
                        src={image.url} 
                        alt={image.title}
                        className="w-full h-32 object-cover rounded"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white p-2 rounded-b text-sm">
                        <p className="truncate">{image.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {galleryImages.length === 0 && (
                  <p className="text-gray-600 text-center py-8">
                    Aucune image dans la galerie. Ajoutez-en depuis la page Galerie.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPage;