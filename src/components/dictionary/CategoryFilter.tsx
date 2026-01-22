interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onChange: (category: string) => void;
}

export function CategoryFilter({ categories, selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onChange(category)}
          className={`
            px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors
            ${
              selected === category
                ? 'bg-gray-200 text-gray-700'
                : 'bg-white text-gray-500 hover:bg-gray-100'
            }
          `}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
