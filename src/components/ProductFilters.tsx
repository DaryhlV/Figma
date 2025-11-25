import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Filter, X } from 'lucide-react';

export interface ProductFilters {
  consola: string;
  genero: string;
  condicion: string;
  rareza: string;
  search: string;
}

interface ProductFiltersProps {
  filters: ProductFilters;
  onFilterChange: (filters: ProductFilters) => void;
  onClearFilters: () => void;
}

export function ProductFiltersPanel({ filters, onFilterChange, onClearFilters }: ProductFiltersProps) {
  const updateFilter = (key: keyof ProductFilters, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-8"
            >
              <X className="h-4 w-4 mr-1" />
              Limpiar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="consola-filter">Consola</Label>
          <Select
            value={filters.consola || "all"}
            onValueChange={(value) => updateFilter('consola', value === "all" ? "" : value)}
          >
            <SelectTrigger id="consola-filter">
              <SelectValue placeholder="Todas las consolas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las consolas</SelectItem>
              <SelectItem value="NES">NES</SelectItem>
              <SelectItem value="SNES">SNES</SelectItem>
              <SelectItem value="Sega Genesis">Sega Genesis</SelectItem>
              <SelectItem value="PlayStation">PlayStation</SelectItem>
              <SelectItem value="N64">Nintendo 64</SelectItem>
              <SelectItem value="Game Boy">Game Boy</SelectItem>
              <SelectItem value="Dreamcast">Dreamcast</SelectItem>
              <SelectItem value="Atari">Atari</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="genero-filter">Género</Label>
          <Select
            value={filters.genero || "all"}
            onValueChange={(value) => updateFilter('genero', value === "all" ? "" : value)}
          >
            <SelectTrigger id="genero-filter">
              <SelectValue placeholder="Todos los géneros" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los géneros</SelectItem>
              <SelectItem value="Acción">Acción</SelectItem>
              <SelectItem value="Aventura">Aventura</SelectItem>
              <SelectItem value="RPG">RPG</SelectItem>
              <SelectItem value="Deportes">Deportes</SelectItem>
              <SelectItem value="Carreras">Carreras</SelectItem>
              <SelectItem value="Lucha">Lucha</SelectItem>
              <SelectItem value="Plataformas">Plataformas</SelectItem>
              <SelectItem value="Puzzle">Puzzle</SelectItem>
              <SelectItem value="Simulación">Simulación</SelectItem>
              <SelectItem value="Estrategia">Estrategia</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="condicion-filter">Condición</Label>
          <Select
            value={filters.condicion || "all"}
            onValueChange={(value) => updateFilter('condicion', value === "all" ? "" : value)}
          >
            <SelectTrigger id="condicion-filter">
              <SelectValue placeholder="Todas las condiciones" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las condiciones</SelectItem>
              <SelectItem value="nuevo">Nuevo</SelectItem>
              <SelectItem value="usado">Usado</SelectItem>
              <SelectItem value="reacondicionado">Reacondicionado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="rareza-filter">Rareza</Label>
          <Select
            value={filters.rareza || "all"}
            onValueChange={(value) => updateFilter('rareza', value === "all" ? "" : value)}
          >
            <SelectTrigger id="rareza-filter">
              <SelectValue placeholder="Todas las rarezas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las rarezas</SelectItem>
              <SelectItem value="comun">Común</SelectItem>
              <SelectItem value="raro">Raro</SelectItem>
              <SelectItem value="muy-raro">Muy Raro</SelectItem>
              <SelectItem value="legendario">Legendario</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Filtros activos:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {filters.consola && (
                <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                  <span>{filters.consola}</span>
                  <button onClick={() => updateFilter('consola', '')}>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {filters.genero && (
                <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                  <span>{filters.genero}</span>
                  <button onClick={() => updateFilter('genero', '')}>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {filters.condicion && (
                <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs capitalize">
                  <span>{filters.condicion}</span>
                  <button onClick={() => updateFilter('condicion', '')}>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {filters.rareza && (
                <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs capitalize">
                  <span>{filters.rareza}</span>
                  <button onClick={() => updateFilter('rareza', '')}>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
