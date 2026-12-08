import { useState, useMemo, useRef, useEffect } from "react";
import ArticleCard from "./ArticleCard";
import ArticleCardSkeleton from "./ArticleCardSkeleton";
import ArticleFilters from "./ArticleFilters";
import Pagination from "./Pagination";
import { BookOpen, Download } from "lucide-react";
import { articlesAPI } from "../services/api";

const ArticlesList = ({
  articles,
  onToggleRead,
  onDeleteArticle,
  isLoading,
  categories = [],
  onUpdateArticle,
  pagination,
  onPageChange,
  searchTerm,
  debouncedSearchTerm,
  onSearchChange,
  isSearching = false,
}) => {
  const [filter, setFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  const articleRefs = useRef({});
  const containerRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const handleExportMarkdown = async () => {
    if (isExporting) return;

    try {
      setIsExporting(true);

      const response = await articlesAPI.exportMarkdown();
      const blob = new Blob([response.data], {
        type:
          response.headers?.["content-type"] || "text/markdown;charset=utf-8",
      });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `readstack-export-${new Date()
        .toISOString()
        .slice(0, 10)}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } finally {
      setIsExporting(false);
    }
  };

  const filteredArticles = useMemo(() => {
    let filtered = articles;

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter((article) =>
        article.categories?.some((cat) => cat._id === selectedCategory),
      );
    }

    // Apply read/unread filter
    if (filter === "read") {
      filtered = filtered.filter((article) => article.is_read);
    } else if (filter === "unread") {
      filtered = filtered.filter((article) => !article.is_read);
    }

    // Sort by saved date (newest first)
    return filtered.sort(
      (a, b) => new Date(b.saved_date) - new Date(a.saved_date),
    );
  }, [articles, filter, selectedCategory]);

  // When a debounced search is performed, scroll the whole list container
  // into view (so the search box / filters remain visible) instead of
  // centering the first result which hides the search input while typing.
  useEffect(() => {
    if (debouncedSearchTerm?.trim() && filteredArticles.length > 0) {
      const el = containerRef.current;
      if (el && el.scrollIntoView) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [debouncedSearchTerm, filteredArticles]);

  const counts = {
    total: articles.length,
    read: articles.filter((a) => a.is_read).length,
    unread: articles.filter((a) => !a.is_read).length,
  };

  if (isLoading && articles.length === 0) {
    return (
      <div className="space-y-4">
        {/* Show 3 skeleton cards while loading */}
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col gap-6">
      {isSearching && articles.length > 0 && (
        <div
          className="text-xs text-gray-500 transition-opacity"
          role="status"
          aria-live="polite"
        >
          Updating search results…
        </div>
      )}

      <ArticleFilters
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        filter={filter}
        onFilterChange={setFilter}
        totalCount={counts.total}
        readCount={counts.read}
        unreadCount={counts.unread}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          <span className="sm:hidden">{filteredArticles.length} articles</span>
          <span className="hidden sm:inline">
            Showing {filteredArticles.length} of {articles.length} articles
          </span>
        </p>
        <button
          onClick={handleExportMarkdown}
          disabled={isExporting || articles.length === 0}
          aria-label={isExporting ? "Exporting Markdown" : "Export Markdown"}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          title="Export the full article library to Markdown"
        >
          <Download size={16} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">
            {isExporting ? "Exporting..." : "Export Markdown"}
          </span>
        </button>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <BookOpen size={48} className="text-gray-400 mx-auto mb-4" />
          {articles.length === 0 ? (
            <>
              <h3 className="text-xl mb-2 text-gray-900">
                No articles saved yet
              </h3>
              <p>Start by adding your first article using the form above!</p>
            </>
          ) : selectedCategory ? (
            <>
              <h3 className="text-xl mb-2 text-gray-900">
                No articles in this category
              </h3>
              <p>
                Try selecting a different category or clear the category filter
                to see all articles.
              </p>
              <button
                onClick={() => setSelectedCategory(null)}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
              >
                Clear Category Filter
              </button>
            </>
          ) : (
            <>
              <h3 className="text-xl mb-2 text-gray-900">
                No articles match your filters
              </h3>
              <p>
                Try adjusting your search terms or filters to see more results.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredArticles.map((article) => (
            <div
              key={article._id}
              ref={(el) => (articleRefs.current[article._id] = el)}
              className="h-full"
            >
              <ArticleCard
                article={article}
                onToggleRead={onToggleRead}
                onDelete={onDeleteArticle}
                categories={categories}
                onUpdateArticle={onUpdateArticle}
                currentTime={currentTime}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination && onPageChange && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalCount={pagination.totalCount}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};

export default ArticlesList;
