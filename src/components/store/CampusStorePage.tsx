import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Star } from "lucide-react";

export const CampusStorePage = () => {
  const categories = [
    { id: 1, name: "Food & Beverages", count: 25 },
    { id: 2, name: "Stationery", count: 18 },
    { id: 3, name: "Electronics", count: 12 },
    { id: 4, name: "Clothing", count: 8 }
  ];

  const products = [
    {
      id: 1,
      name: "Campus Burger Combo",
      price: 12.99,
      rating: 4.5,
      category: "Food",
      image: "/placeholder.svg"
    },
    {
      id: 2,
      name: "Notebook Set",
      price: 8.50,
      rating: 4.2,
      category: "Stationery",
      image: "/placeholder.svg"
    },
    {
      id: 3,
      name: "Campus Hoodie",
      price: 35.00,
      rating: 4.8,
      category: "Clothing",
      image: "/placeholder.svg"
    },
    {
      id: 4,
      name: "Wireless Earbuds",
      price: 45.99,
      rating: 4.3,
      category: "Electronics",
      image: "/placeholder.svg"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Campus Store</h2>
        <Button>
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart (0)
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <Card key={category.id} className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="p-4 text-center">
              <h3 className="font-semibold">{category.name}</h3>
              <p className="text-sm text-muted-foreground">{category.count} items</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Featured Products</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-square bg-muted"></div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <Badge variant="outline" className="text-xs">{product.category}</Badge>
                  <h4 className="font-semibold">{product.name}</h4>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{product.rating}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">${product.price}</span>
                    <Button size="sm">Add to Cart</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};