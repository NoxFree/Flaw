import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MenuItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ShoppingCart } from 'lucide-react';

interface MenuItemModalProps {
  item: MenuItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart?: (item: MenuItem, portion: string, accompaniments: string[], quantity: number, totalPrice: number) => void;
}

const MenuItemModal = ({ item, open, onOpenChange, onAddToCart }: MenuItemModalProps) => {
  const { isAuthenticated } = useAuth();
  const [selectedPortion, setSelectedPortion] = useState('');
  const [selectedAccompaniments, setSelectedAccompaniments] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  if (!item) return null;

  const selectedPortionData = item.portions.find(p => p.name === selectedPortion);
  const basePrice = selectedPortionData ? item.basePrice * selectedPortionData.multiplier : item.basePrice;
  const accompanimentsPrice = selectedAccompaniments.reduce((sum, acc) => {
    const accompaniment = item.accompaniments.find(a => a.name === acc);
    return sum + (accompaniment?.price || 0);
  }, 0);
  const totalPrice = (basePrice + accompanimentsPrice) * quantity;

  const handleAccompanimentChange = (accompanimentName: string, checked: boolean) => {
    if (checked) {
      setSelectedAccompaniments([...selectedAccompaniments, accompanimentName]);
    } else {
      setSelectedAccompaniments(selectedAccompaniments.filter(name => name !== accompanimentName));
    }
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour passer commande');
      return;
    }

    if (!selectedPortion) {
      toast.error('Veuillez sélectionner une portion');
      return;
    }

    onAddToCart?.(item, selectedPortion, selectedAccompaniments, quantity, totalPrice);
    toast.success('Plat ajouté au panier !');
    onOpenChange(false);
    
    // Reset form
    setSelectedPortion('');
    setSelectedAccompaniments([]);
    setQuantity(1);
  };

  const resetForm = () => {
    setSelectedPortion('');
    setSelectedAccompaniments([]);
    setQuantity(1);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      if (!open) resetForm();
      onOpenChange(open);
    }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
          <DialogDescription>{item.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image */}
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-48 object-cover rounded-lg"
          />

          {/* Allergènes */}
          <div>
            <h4 className="font-medium mb-2">Allergènes</h4>
            <div className="flex flex-wrap gap-2">
              {item.allergens.map(allergen => (
                <Badge key={allergen} variant="destructive">
                  {allergen}
                </Badge>
              ))}
            </div>
          </div>

          {/* Portions */}
          <div>
            <Label htmlFor="portion">Choisir une portion *</Label>
            <Select value={selectedPortion} onValueChange={setSelectedPortion}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une portion" />
              </SelectTrigger>
              <SelectContent>
                {item.portions.map(portion => (
                  <SelectItem key={portion.name} value={portion.name}>
                    {portion.name} - {(item.basePrice * portion.multiplier).toFixed(2)}€
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Accompagnements */}
          <div>
            <Label>Accompagnements (optionnels)</Label>
            <div className="mt-2 space-y-3">
              {item.accompaniments.map(accompaniment => (
                <div key={accompaniment.name} className="flex items-center space-x-2">
                  <Checkbox
                    id={`acc-${accompaniment.name}`}
                    checked={selectedAccompaniments.includes(accompaniment.name)}
                    onCheckedChange={(checked) => 
                      handleAccompanimentChange(accompaniment.name, checked as boolean)
                    }
                  />
                  <Label 
                    htmlFor={`acc-${accompaniment.name}`}
                    className="flex-1 cursor-pointer"
                  >
                    {accompaniment.name} (+{accompaniment.price.toFixed(2)}€)
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Quantité */}
          <div>
            <Label htmlFor="quantity">Quantité</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-20"
            />
          </div>

          {/* Prix total */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Total:</span>
              <span>{totalPrice.toFixed(2)}€</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Annuler
            </Button>
            <Button onClick={handleAddToCart} className="flex-1">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Ajouter au panier
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MenuItemModal;