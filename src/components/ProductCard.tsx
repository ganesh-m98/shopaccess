import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Edit, Trash2 } from "lucide-react";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    price: number;
    flipkart_link: string | null;
    amazon_link: string | null;
    meesho_link: string | null;
  };
  isAdmin?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const ProductCard = ({ product, isAdmin, onEdit, onDelete }: ProductCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-elegant transition-all duration-300 animate-fade-in shadow-card">
      <CardHeader className="p-0">
        <div className="aspect-square overflow-hidden bg-muted">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center gradient-hero">
              <span className="text-muted-foreground">No image</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-2">
        <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
        <p className="text-2xl font-bold text-primary">₹{product.price.toFixed(2)}</p>
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0 flex flex-col gap-2">
        <div className="grid grid-cols-3 gap-2 w-full">
          {product.flipkart_link && (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => window.open(product.flipkart_link!, "_blank")}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Flipkart
            </Button>
          )}
          {product.amazon_link && (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => window.open(product.amazon_link!, "_blank")}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Amazon
            </Button>
          )}
          {product.meesho_link && (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => window.open(product.meesho_link!, "_blank")}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Meesho
            </Button>
          )}
        </div>

        {isAdmin && (
          <div className="flex gap-2 w-full">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => onEdit?.(product.id)}
            >
              <Edit className="w-3 h-3 mr-1" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="flex-1"
              onClick={() => onDelete?.(product.id)}
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Delete
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};
