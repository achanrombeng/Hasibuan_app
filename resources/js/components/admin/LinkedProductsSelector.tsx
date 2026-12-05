import {
  ArrowDown,
  ArrowUp,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

export interface ProductOption {
  id: number;
  name: string;
  sku: string;
  category?: { name: string } | null;
}

interface LinkedProductsSelectorProps {
  allProducts: ProductOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export const LinkedProductsSelector: React.FC<LinkedProductsSelectorProps> = ({
  allProducts = [],
  selectedIds = [],
  onChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Map for fast product lookup
  const productsMap = useMemo(() => {
    const map = new Map<number, ProductOption>();
    allProducts.forEach((p) => map.set(p.id, p));
    return map;
  }, [allProducts]);

  // Currently selected products in order
  const selectedProducts = useMemo(() => {
    return selectedIds
      .map((id) => productsMap.get(id))
      .filter((p): p is ProductOption => p !== undefined);
  }, [selectedIds, productsMap]);

  // Available unselected products filtered by search
  const filteredAvailable = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    const query = searchQuery.toLowerCase().trim();

    return allProducts
      .filter((p) => !selectedSet.has(p.id))
      .filter((p) => {
        if (!query) return true;
        return (
          p.name.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query)
        );
      });
  }, [allProducts, selectedIds, searchQuery]);

  const handleAdd = (id: number) => {
    if (!selectedIds.includes(id)) {
      onChange([...selectedIds, id]);
    }
    setSearchQuery('');
  };

  const handleRemove = (id: number) => {
    onChange(selectedIds.filter((item) => item !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const next = [...selectedIds];
    const temp = next[index - 1];
    next[index - 1] = next[index];
    next[index] = temp;
    onChange(next);
  };

  const handleMoveDown = (index: number) => {
    if (index === selectedIds.length - 1) return;
    const next = [...selectedIds];
    const temp = next[index + 1];
    next[index + 1] = next[index];
    next[index] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-terra-100 pb-3.5 sm:pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-wood/10 text-wood">
            <Layers size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-terra-900 sm:text-lg">
              Linked / Collection Products
            </h2>
            <p className="text-xs text-terra-500">
              Select other products included in this collection/set (they will
              be automatically hyperlinked on the store page).
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center rounded-full bg-terra-50 px-3 py-1 text-xs font-semibold text-terra-700">
          {selectedIds.length} Products Linked
        </span>
      </div>

      {/* Product Selector Dropdown / Search */}
      <div className="space-y-2.5 sm:space-y-3">
        <label className="block text-xs font-medium text-terra-700 sm:text-sm">
          Add Products to This Collection
        </label>
        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-terra-400"
              />
              <input
                type="text"
                placeholder="Search product name or SKU..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                className="w-full rounded-xl border border-terra-200 bg-sand-50 py-2.5 pr-9 pl-10 text-base text-terra-900 transition-all placeholder:text-sm placeholder:text-terra-400 focus:border-wood focus:ring-2 focus:ring-wood/30 focus:outline-none sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear product search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-terra-400 hover:text-terra-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-terra-100 bg-white p-2 shadow-xl">
              {filteredAvailable.length > 0 ? (
                <div className="space-y-1">
                  {filteredAvailable.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        handleAdd(prod.id);
                        setIsDropdownOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-terra-50 hover:text-wood sm:px-3"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium text-terra-900">
                          {prod.name}
                        </p>
                        <p className="truncate text-xs text-terra-500">
                          SKU: {prod.sku}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-wood/10 px-2 py-1 text-xs font-semibold text-wood">
                        <Plus size={13} />
                        Select
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-3 py-4 text-center text-xs text-terra-400">
                  {allProducts.length === 0
                    ? 'No other products available yet.'
                    : 'No matching products found or all products have been selected.'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Selected Products List */}
      {selectedProducts.length > 0 ? (
        <div className="space-y-2">
          <label className="block text-xs font-semibold tracking-wider text-terra-500 uppercase">
            Selected Products ({selectedProducts.length})
          </label>
          <div className="space-y-2">
            {selectedProducts.map((prod, index) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-terra-100 bg-sand-50/70 p-2.5 transition-all hover:border-terra-200 sm:p-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terra-200/60 text-xs font-bold text-terra-700">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-terra-900">
                      {prod.name}
                    </p>
                    <p className="truncate text-xs text-terra-500">
                      SKU: {prod.sku}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {/* Ordering buttons */}
                  <button
                    type="button"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    title="Move up"
                    className="cursor-pointer rounded-lg p-1.5 text-terra-400 hover:bg-white hover:text-terra-700 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === selectedProducts.length - 1}
                    title="Move down"
                    className="cursor-pointer rounded-lg p-1.5 text-terra-400 hover:bg-white hover:text-terra-700 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowDown size={15} />
                  </button>
                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={() => handleRemove(prod.id)}
                    title="Remove from collection"
                    className="ml-1 cursor-pointer rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-terra-200 p-6 text-center">
          <p className="text-sm font-medium text-terra-600">
            No products linked to this collection yet.
          </p>
          <p className="mt-1 text-xs text-terra-400">
            Use the search box above if this product is a set or bundle
            containing multiple items.
          </p>
        </div>
      )}
    </div>
  );
};
