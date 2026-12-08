"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CircleDot,
  Gem,
  Heart,
  Search,
  Sparkles,
  Spade,
  Trophy,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GAME_CATALOG, GAME_CATEGORIES, type GameIconName } from "@/lib/games";

const GAME_ICONS: Record<GameIconName, LucideIcon> = {
  sparkles: Sparkles,
  spade: Spade,
  wheel: CircleDot,
  gem: Gem,
  trophy: Trophy,
};

type SortMode = "featured" | "az" | "za";

export default function GameLobby() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof GAME_CATEGORIES)[number]>("All Games");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const visibleGames = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matchingGames = GAME_CATALOG.filter((game) => {
      const matchesCategory =
        activeCategory === "All Games" || game.category === activeCategory;
      const searchableText = [
        game.name,
        game.category,
        game.description,
        ...game.tags,
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch =
        normalizedQuery.length === 0 || searchableText.includes(normalizedQuery);
      const matchesFavorites = !favoritesOnly || favoriteIds.has(game.id);

      return matchesCategory && matchesSearch && matchesFavorites;
    });

    return [...matchingGames].sort((first, second) => {
      if (sortMode === "az") return first.name.localeCompare(second.name);
      if (sortMode === "za") return second.name.localeCompare(first.name);
      return Number(second.featured) - Number(first.featured) ||
        first.name.localeCompare(second.name);
    });
  }, [activeCategory, favoriteIds, favoritesOnly, searchQuery, sortMode]);

  function toggleFavorite(gameId: string) {
    setFavoriteIds((current) => {
      const next = new Set(current);
      if (next.has(gameId)) next.delete(gameId);
      else next.add(gameId);
      return next;
    });
  }

  function clearFilters() {
    setSearchQuery("");
    setActiveCategory("All Games");
    setSortMode("featured");
    setFavoritesOnly(false);
  }

  return (
    <section className="lobby-section section-shell" aria-label="Game collection">
      <div className="lobby-section-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            BROWSE THE COLLECTION
          </div>
          <h2>THE GAME <span>DIRECTORY.</span></h2>
          <p>Find a format, explore a category or save a concept to your session favorites.</p>
        </div>
        <div className="lobby-session-note">
          <span className="lobby-session-dot" />
          {"FREE SOCIAL PLAY \u00B7 NO CASH VALUE"}
        </div>
      </div>


      <div className="lobby-controls">
        <label className="lobby-search" htmlFor="game-search">
          <Search size={18} aria-hidden="true" />
          <input
            id="game-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search games, categories or tags..."
            autoComplete="off"
          />
          {searchQuery && (
            <button
              className="lobby-search-clear"
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </label>

        <button
          className={`lobby-favorites-filter${favoritesOnly ? " is-active" : ""}`}
          type="button"
          onClick={() => setFavoritesOnly((current) => !current)}
          aria-pressed={favoritesOnly}
        >
          <Heart size={16} fill={favoritesOnly ? "currentColor" : "none"} />
          Favorites <span>{favoriteIds.size}</span>
        </button>
      </div>

      <div className="lobby-category-row" role="group" aria-label="Filter by game category">
        {GAME_CATEGORIES.map((category) => {
          const count = category === "All Games"
            ? GAME_CATALOG.length
            : GAME_CATALOG.filter((game) => game.category === category).length;
          const selected = activeCategory === category;

          return (
            <button
              className={`lobby-category${selected ? " is-active" : ""}`}
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={selected}
            >
              {category}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="lobby-results-bar">
        <p aria-live="polite">
          <strong>{visibleGames.length}</strong> of {GAME_CATALOG.length} experiences
          {favoritesOnly ? " \u00B7 your favorites" : ""}
        </p>
        <label className="lobby-sort" htmlFor="game-sort">
          <span>Sort by</span>
          <select
            id="game-sort"
            value={sortMode}
            onChange={(event) => setSortMode(event.target.value as SortMode)}
          >
            <option value="featured">Featured</option>
            <option value="az">Name: A to Z</option>
            <option value="za">Name: Z to A</option>
          </select>
        </label>
      </div>

      {visibleGames.length > 0 ? (
        <div className="lobby-grid">
          {visibleGames.map((game) => {
            const GameIcon = GAME_ICONS[game.icon];
            const isFavorite = favoriteIds.has(game.id);

            return (
              <article className="lobby-card" key={game.id}>
                <div className={`lobby-card-art lobby-art--${game.artwork}`}>
                  <span className="lobby-art-index">VS / {String(GAME_CATALOG.indexOf(game) + 1).padStart(2, "0")}</span>
                  {game.featured && <span className="lobby-featured">FEATURED</span>}
                  <div className="lobby-art-emblem">
                    <GameIcon size={54} strokeWidth={1.25} aria-hidden="true" />
                  </div>
                  <span className="lobby-art-word">{game.name.toUpperCase()}</span>
                </div>

                <div className="lobby-card-body">
                  <div className="lobby-card-heading">
                    <div>
                      <span className="lobby-card-category">{game.category}</span>
                      <h3>{game.name}</h3>
                    </div>
                    <button
                      className={`lobby-favorite-button${isFavorite ? " is-active" : ""}`}
                      type="button"
                      onClick={() => toggleFavorite(game.id)}
                      aria-label={isFavorite ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
                      aria-pressed={isFavorite}
                    >
                      <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <p className="lobby-card-description">{game.description}</p>
                  <div className="lobby-card-tags">
                    {game.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </div>

                {game.href ? (
                  <Link
                    href={game.href}
                    className="lobby-card-footer lobby-card-footer--practice"
                    aria-label={`Open ${game.name} practice mode`}
                  >
                    <span className="lobby-status-dot" />
                    <span>PRACTICE MODE</span>
                    <span className="lobby-coming-soon">
                      OPEN GAME <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </Link>
                ) : (
                  <div className="lobby-card-footer">
                    <span className="lobby-status-dot" />
                    <span>IN DEVELOPMENT</span>
                    <span className="lobby-coming-soon">COMING SOON</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="lobby-empty-state">
          <span className="lobby-empty-icon"><Search size={25} /></span>
          <h3>{favoritesOnly && favoriteIds.size === 0 ? "Your favorites start here." : "No games found."}</h3>
          <p>
            {favoritesOnly && favoriteIds.size === 0
              ? "Save a game with the heart button and it will appear in this session list."
              : "Try another search or category to explore the collection."}
          </p>
          <button type="button" className="lobby-reset-button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}

      <p className="lobby-favorites-footnote">
        Favorites are held in this page session only and are not saved to an account.
      </p>
    </section>
  );
}