import {
  Search,
  Filter,
  CheckCircle,
  Circle,
  BookOpen,
  Tag,
} from "lucide-react";
import SearchBar from "./SearchBar";

const ArticleFilters = ({
  searchTerm,
  onSearchChange,
  filter,
  onFilterChange,
  totalCount,
  readCount,
  unreadCount,
  categories = [],
  selectedCategory,
  onCategoryChange,
}) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3 sm:gap-4">
      <div className="relative flex items-center">
        <SearchBar
          value={searchTerm}
          onChange={onSearchChange}
          onSubmit={() => {
            /* optionally trigger immediate search */
          }}
        />
      </div>

      <div
        className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
        role="group"
        aria-label="Filter articles"
      >
        <button
          onClick={() => onFilterChange("all")}
          aria-pressed={filter === "all"}
          aria-label={`Show all articles (${totalCount})`}
          className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border-2 px-2 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 sm:w-auto sm:gap-2 sm:px-4 sm:text-sm ${
            filter === "all"
              ? "bg-blue-500 border-blue-500 text-white"
              : "bg-white border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-500"
          }`}
        >
          <BookOpen size={16} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap">
            All <span className="sr-only sm:not-sr-only">({totalCount})</span>
          </span>
        </button>

        <button
          onClick={() => onFilterChange("unread")}
          aria-pressed={filter === "unread"}
          aria-label={`Show unread articles (${unreadCount})`}
          className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border-2 px-2 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 sm:w-auto sm:gap-2 sm:px-4 sm:text-sm ${
            filter === "unread"
              ? "bg-blue-500 border-blue-500 text-white"
              : "bg-white border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-500"
          }`}
        >
          <Circle size={16} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap">
            Unread{" "}
            <span className="sr-only sm:not-sr-only">({unreadCount})</span>
          </span>
        </button>

        <button
          onClick={() => onFilterChange("read")}
          aria-pressed={filter === "read"}
          aria-label={`Show read articles (${readCount})`}
          className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border-2 px-2 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 sm:w-auto sm:gap-2 sm:px-4 sm:text-sm ${
            filter === "read"
              ? "bg-blue-500 border-blue-500 text-white"
              : "bg-white border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-500"
          }`}
        >
          <CheckCircle size={16} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap">
            Read <span className="sr-only sm:not-sr-only">({readCount})</span>
          </span>
        </button>
      </div>

      {/* Category Filter */}
      {categories.length > 0 && (
        <div className="border-t border-gray-200 pt-3 sm:pt-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Tag size={16} aria-hidden="true" className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                Filter by Category
              </span>
            </div>
            {selectedCategory && (
              <button
                onClick={() => onCategoryChange(null)}
                className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 hover:underline hover:cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <button
              onClick={() => onCategoryChange(null)}
              aria-pressed={selectedCategory === null}
              aria-label="Show all categories"
              className={`min-h-11 shrink-0 rounded-lg border-2 px-3 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 sm:px-4 sm:text-sm ${
                selectedCategory === null
                  ? "bg-gray-800 border-gray-800 text-white"
                  : "bg-white border-gray-200 text-gray-600 hover:border-gray-800 hover:text-gray-800"
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => onCategoryChange(category._id)}
                aria-pressed={selectedCategory === category._id}
                aria-label={`Filter by ${category.name}`}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-95 sm:px-4 sm:text-sm ${
                  selectedCategory === category._id
                    ? "border-gray-800 text-white"
                    : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
                style={{
                  backgroundColor:
                    selectedCategory === category._id
                      ? category.color || "#1f2937"
                      : "white",
                  borderColor:
                    selectedCategory === category._id
                      ? category.color || "#1f2937"
                      : "#e5e7eb",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor:
                      selectedCategory === category._id
                        ? "white"
                        : category.color || "#3b82f6",
                  }}
                />
                <span className="whitespace-nowrap">{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleFilters;
