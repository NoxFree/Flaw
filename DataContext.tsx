import React, { createContext, useContext, useState, useEffect } from 'react';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  basePrice: number;
  portions: {
    name: string;
    multiplier: number;
  }[];
  accompaniments: {
    name: string;
    price: number;
  }[];
  allergens: string[];
  salesCount: number;
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  uploadDate: string;
}

interface DataContextType {
  menuItems: MenuItem[];
  galleryImages: GalleryImage[];
  addMenuItem: (item: Omit<MenuItem, 'id' | 'salesCount'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  addGalleryImage: (image: Omit<GalleryImage, 'id' | 'uploadDate'>) => void;
  deleteGalleryImage: (id: string) => void;
  incrementSales: (menuItemId: string, quantity: number) => void;
  getTopSellingItems: (count: number) => MenuItem[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const defaultMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Pizza Margherita',
    description: 'Pizza classique avec tomate, mozzarella et basilic frais',
    image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400',
    category: 'Pizzas',
    basePrice: 12.50,
    portions: [
      { name: 'Petite (26cm)', multiplier: 1 },
      { name: 'Moyenne (30cm)', multiplier: 1.3 },
      { name: 'Grande (34cm)', multiplier: 1.6 }
    ],
    accompaniments: [
      { name: 'Salade verte', price: 3.50 },
      { name: 'Frites', price: 4.00 },
      { name: 'Olives', price: 2.50 }
    ],
    allergens: ['Gluten', 'Lactose'],
    salesCount: 85
  },
  {
    id: '2',
    name: 'Burger Deluxe',
    description: 'Burger avec steak haché, fromage, salade, tomate et sauce maison',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    category: 'Burgers',
    basePrice: 15.00,
    portions: [
      { name: 'Simple', multiplier: 1 },
      { name: 'Double steak', multiplier: 1.5 }
    ],
    accompaniments: [
      { name: 'Frites', price: 4.00 },
      { name: 'Onion rings', price: 4.50 },
      { name: 'Salade coleslaw', price: 3.00 }
    ],
    allergens: ['Gluten', 'Lactose'],
    salesCount: 92
  },
  {
    id: '3',
    name: 'Salade César',
    description: 'Salade fraîche avec poulet grillé, croûtons, parmesan et sauce César',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
    category: 'Salades',
    basePrice: 11.00,
    portions: [
      { name: 'Normale', multiplier: 1 },
      { name: 'Grande', multiplier: 1.4 }
    ],
    accompaniments: [
      { name: 'Pain grillé', price: 2.00 },
      { name: 'Avocat', price: 3.50 },
      { name: 'Bacon', price: 3.00 }
    ],
    allergens: ['Gluten', 'Lactose', 'Œufs'],
    salesCount: 78
  },
  {
    id: '4',
    name: 'Pasta Carbonara',
    description: 'Pâtes fraîches avec lardons, crème, œuf et parmesan',
    image: '/images/PastaCarbonara.jpg',
    category: 'Pâtes',
    basePrice: 13.50,
    portions: [
      { name: 'Normale', multiplier: 1 },
      { name: 'Grande', multiplier: 1.3 }
    ],
    accompaniments: [
      { name: 'Pain à l\'ail', price: 3.00 },
      { name: 'Salade verte', price: 3.50 },
      { name: 'Parmesan supplémentaire', price: 2.00 }
    ],
    allergens: ['Gluten', 'Lactose', 'Œufs'],
    salesCount: 67
  },
  {
    id: '5',
    name: 'Sushi Platter',
    description: 'Assortiment de sushis frais avec wasabi et gingembre',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
    category: 'Sushis',
    basePrice: 18.00,
    portions: [
      { name: '12 pièces', multiplier: 1 },
      { name: '18 pièces', multiplier: 1.5 },
      { name: '24 pièces', multiplier: 2 }
    ],
    accompaniments: [
      { name: 'Salade d\'algues', price: 4.00 },
      { name: 'Soupe miso', price: 3.50 },
      { name: 'Edamame', price: 3.00 }
    ],
    allergens: ['Poisson', 'Soja'],
    salesCount: 45
  },
  {
    id: '6',
    name: 'Tacos Poulet',
    description: 'Tacos mexicains avec poulet épicé, légumes et sauce',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400',
    category: 'Mexicain',
    basePrice: 9.50,
    portions: [
      { name: '2 tacos', multiplier: 1 },
      { name: '3 tacos', multiplier: 1.4 },
      { name: '4 tacos', multiplier: 1.8 }
    ],
    accompaniments: [
      { name: 'Guacamole', price: 2.50 },
      { name: 'Nachos', price: 4.00 },
      { name: 'Haricots rouges', price: 2.00 }
    ],
    allergens: ['Lactose'],
    salesCount: 56
  }
];

const defaultGalleryImages: GalleryImage[] = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600',
    title: 'Burger artisanal',
    uploadDate: '2024-01-15'
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=600',
    title: 'Pizza fraîche du four',
    uploadDate: '2024-01-16'
  },
  {
    id: '3',
    url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600',
    title: 'Salade colorée',
    uploadDate: '2024-01-17'
  }
];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(defaultMenuItems);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(defaultGalleryImages);

  useEffect(() => {
    const savedMenuItems = localStorage.getItem('restaurant_menu_items');
    if (savedMenuItems) {
      setMenuItems(JSON.parse(savedMenuItems));
    }

    const savedGalleryImages = localStorage.getItem('restaurant_gallery_images');
    if (savedGalleryImages) {
      setGalleryImages(JSON.parse(savedGalleryImages));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('restaurant_menu_items', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('restaurant_gallery_images', JSON.stringify(galleryImages));
  }, [galleryImages]);

  const addMenuItem = (item: Omit<MenuItem, 'id' | 'salesCount'>) => {
    const newItem: MenuItem = {
      ...item,
      id: Date.now().toString(),
      salesCount: 0
    };
    setMenuItems([...menuItems, newItem]);
  };

  const updateMenuItem = (id: string, updatedItem: Partial<MenuItem>) => {
    setMenuItems(menuItems.map(item => 
      item.id === id ? { ...item, ...updatedItem } : item
    ));
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems(menuItems.filter(item => item.id !== id));
  };

  const addGalleryImage = (image: Omit<GalleryImage, 'id' | 'uploadDate'>) => {
    const newImage: GalleryImage = {
      ...image,
      id: Date.now().toString(),
      uploadDate: new Date().toISOString().split('T')[0]
    };
    setGalleryImages([...galleryImages, newImage]);
  };

  const deleteGalleryImage = (id: string) => {
    setGalleryImages(galleryImages.filter(image => image.id !== id));
  };

  const incrementSales = (menuItemId: string, quantity: number) => {
    setMenuItems(menuItems.map(item =>
      item.id === menuItemId 
        ? { ...item, salesCount: item.salesCount + quantity }
        : item
    ));
  };

  const getTopSellingItems = (count: number): MenuItem[] => {
    return [...menuItems]
      .sort((a, b) => b.salesCount - a.salesCount)
      .slice(0, count);
  };

  return (
    <DataContext.Provider value={{
      menuItems,
      galleryImages,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addGalleryImage,
      deleteGalleryImage,
      incrementSales,
      getTopSellingItems
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};