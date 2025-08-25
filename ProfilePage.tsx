import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { 
  User, 
  ShoppingBag, 
  Calendar, 
  Euro, 
  TrendingUp,
  Package,
  Mail,
  Shield
} from 'lucide-react';
import { Navigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const totalOrders = user?.orders.length || 0;
  const totalSpent = user?.totalSpent || 0;
  const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

  // Get recent orders (last 5)
  const recentOrders = user?.orders.slice(-5).reverse() || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mon Profil</h1>
          <p className="text-lg text-gray-600">
            Gérez vos informations et consultez vos commandes
          </p>
        </div>

        {/* User Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Informations personnelles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Nom complet</label>
                <p className="text-lg font-semibold text-gray-900">{user?.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Email</label>
                <div className="flex items-center mt-1">
                  <Mail className="w-4 h-4 mr-2 text-gray-400" />
                  <p className="text-lg text-gray-900">{user?.email}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Rôle</label>
                <div className="flex items-center mt-1">
                  <Shield className="w-4 h-4 mr-2 text-gray-400" />
                  <Badge variant={user?.role === 'admin' ? 'default' : 'secondary'}>
                    {user?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total des commandes
              </CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalOrders}</div>
              <p className="text-xs text-muted-foreground">
                commande{totalOrders > 1 ? 's' : ''} passée{totalOrders > 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total dépensé
              </CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSpent.toFixed(2)}€</div>
              <p className="text-xs text-muted-foreground">
                depuis votre inscription
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Panier moyen
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageOrderValue.toFixed(2)}€</div>
              <p className="text-xs text-muted-foreground">
                prix moyen par commande
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Order History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Historique des commandes
            </CardTitle>
            <CardDescription>
              Vos {totalOrders > 5 ? '5 dernières' : ''} commandes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-semibold">Commande #{order.id}</p>
                          <Badge variant="secondary">{order.status}</Badge>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(order.date).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-orange-600">{order.total.toFixed(2)}€</p>
                        <p className="text-sm text-gray-600">{order.items.length} article{order.items.length > 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    
                    <Separator className="my-3" />
                    
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center text-sm">
                          <div className="flex-1">
                            <span className="font-medium">{item.quantity}x {item.name}</span>
                            {item.portion && (
                              <span className="text-gray-600 ml-2">({item.portion})</span>
                            )}
                            {item.accompaniments.length > 0 && (
                              <div className="text-gray-600 text-xs mt-1">
                                + {item.accompaniments.join(', ')}
                              </div>
                            )}
                          </div>
                          <span className="font-medium">{(item.price * item.quantity).toFixed(2)}€</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Aucune commande
                </p>
                <p className="text-gray-600 mb-4">
                  Vous n'avez pas encore passé de commande
                </p>
                <Button asChild>
                  <a href="/menu">Découvrir nos menus</a>
                </Button>
              </div>
            )}
            
            {totalOrders > 5 && (
              <div className="mt-4 pt-4 border-t text-center">
                <p className="text-sm text-gray-600">
                  Vous avez {totalOrders - 5} autre{totalOrders - 5 > 1 ? 's' : ''} commande{totalOrders - 5 > 1 ? 's' : ''} plus ancienne{totalOrders - 5 > 1 ? 's' : ''}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;