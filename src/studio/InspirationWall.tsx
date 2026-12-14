import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  FolderPlus,
  Grid,
  Heart,
  ImagePlus,
  LayoutGrid,
  Link2,
  Pin,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { usePersonal } from '../personal/PersonalContext';
import {
  BoardSurfaceStyle,
  InspirationCard,
  InspirationCategory,
  WASHI_TAPE_COLORS,
} from './CreativeInventory';
import { useCreativeStudio } from './CreativeStudioContext';

interface InspirationWallProps {
  onClose: () => void;
}

const DEFAULT_CATEGORIES: InspirationCategory[] = [
  'Photo',
  'Polaroid',
  'Poster',
  'Palette',
  'Quote',
  'Travel',
  'Fashion',
  'Art',
  'Architecture',
  'Sticky Note',
  'Goal',
];

const POSTER_THEMES = [
  { label: 'Blush Sakura', accent: '#FF9FCB', secondary: '#FFEBF4' },
  { label: 'Baby Sky', accent: '#A8D8FF', secondary: '#E6F4FF' },
  { label: 'Soft Lavender', accent: '#CDBBFF', secondary: '#F7EFFF' },
  { label: 'Warm Peach', accent: '#FFD1A9', secondary: '#FFF5EB' },
  { label: 'Butter Sticky', accent: '#FFF3B0', secondary: '#FFFBE0' },
  { label: 'Mint Botanical', accent: '#8EEBC6', secondary: '#E8FFF5' },
];

const DISCOVER_CATEGORIES = [
  { name: 'Dream Apartments', emoji: '🏙️', query: 'pastel luxury apartment interior aesthetic' },
  { name: 'Bedroom Aesthetics', emoji: '🛏️', query: 'cozy pastel aesthetic bedroom decor' },
  { name: 'Fashion & Outfits', emoji: '🎀', query: 'soft pastel aesthetic outfit inspiration' },
  { name: 'Hairstyles & Beauty', emoji: '💄', query: 'soft aesthetic hairstyles makeup beauty' },
  { name: 'Travel Destinations', emoji: '✈️', query: 'dream aesthetic travel destinations cherry blossom' },
  { name: 'Cafes & Restaurants', emoji: '☕', query: 'aesthetic pastel cafe interior pastries' },
  { name: 'Study Desks & Productivity', emoji: '📚', query: 'aesthetic study desk setup cozy stationery' },
  { name: 'Programming & CS', emoji: '💻', query: 'software engineering aesthetic coding desk setup' },
  { name: 'Web Design & UI/UX', emoji: '🎨', query: 'modern clean ui ux web design pastel portfolio' },
  { name: 'Architecture', emoji: '🏛️', query: 'modern soft minimalist architecture sunlight' },
  { name: 'Photography', emoji: '📸', query: 'dreamy film photography pastel lighting' },
  { name: 'Art & Illustrations', emoji: '🖌️', query: 'cozy watercolor digital illustration pastel art' },
  { name: 'Fitness Inspiration', emoji: '🧘‍♀️', query: 'pilates yoga aesthetic workout routine' },
  { name: 'Personal Goals & Dream Lifestyle', emoji: '✨', query: 'dream lifestyle vision board goals aesthetic' },
];

function isValidPinterestUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.toLowerCase();
    return (
      host === 'pin.it' ||
      host === 'pinterest.com' ||
      host.endsWith('.pinterest.com')
    );
  } catch {
    return false;
  }
}

function getBoardSurfaceClasses(style: BoardSurfaceStyle): string {
  if (style === 'corkboard') {
    return 'bg-[#EED3B3] border-[#C9A37C] [background-image:radial-gradient(rgba(120,76,36,0.16)_1px,transparent_1px)] [background-size:12px_12px]';
  }
  if (style === 'pastel-magnetic') {
    return 'bg-gradient-to-br from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border-[#CDBBFF] [background-image:linear-gradient(to_right,rgba(170,150,230,0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgba(170,150,230,0.16)_1px,transparent_1px)] [background-size:28px_28px]';
  }
  return 'bg-[#FFFDF9] border-[#E8D7C8] [background-image:repeating-linear-gradient(45deg,rgba(216,196,176,0.12)_0,rgba(216,196,176,0.12)_2px,transparent_2px,transparent_10px)]';
}

const PINTEREST_API_BASE =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_PINTEREST_API_URL || '';

export const InspirationWall: React.FC<InspirationWallProps> = ({ onClose }) => {
  const { pushToast, recordActivity } = useApartment();
  const { snapApartmentPhoto } = usePersonal();
  const {
    studio,
    setBoardStyle,
    createBoard,
    updateBoard,
    deleteBoard,
    duplicateBoard,
    addInspirationCard,
    updateInspirationCard,
    removeInspirationCard,
    duplicateInspirationCard,
    moveInspirationCard,
    reorderInspirationCards,
    restyleBoardCards,
  } = useCreativeStudio();

  // Top-level Navigation
  const [mainTab, setMainTab] = useState<'moodboard' | 'boards' | 'pinterest' | 'discover'>(
    'moodboard'
  );

  // Active Board & View Controls
  const [selectedBoardId, setSelectedBoardId] = useState<string>('all');
  const [layoutMode, setLayoutMode] = useState<'masonry' | 'grid'>('masonry');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'favorites'>('newest');
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  // Add / Edit Pin Form
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('Photo');
  const [customCategory, setCustomCategory] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [assignBoardId, setAssignBoardId] = useState<string>('');
  const [themeIdx, setThemeIdx] = useState(0);
  const [uploadedImg, setUploadedImg] = useState<string | undefined>(undefined);
  const [confirmDeleteCardId, setConfirmDeleteCardId] = useState<string | null>(null);

  // Lightbox Modal
  const [lightboxCardId, setLightboxCardId] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  // Boards Management State
  const [boardNameInput, setBoardNameInput] = useState('');
  const [boardThemeInput, setBoardThemeInput] = useState<BoardSurfaceStyle>('pastel-magnetic');
  const [boardCoverInput, setBoardCoverInput] = useState<string | undefined>(undefined);
  const [boardSearch, setBoardSearch] = useState('');
  const [renamingBoardId, setRenamingBoardId] = useState<string | null>(null);
  const [renamingBoardText, setRenamingBoardText] = useState('');

  // Pinterest Tab State
  const [pinterestSubTab, setPinterestSubTab] = useState<
    'boards' | 'pins' | 'imported' | 'recent' | 'favorites'
  >('imported');
  const [pinterestConnected, setPinterestConnected] = useState(false);
  const [pinterestStatusMsg, setPinterestStatusMsg] = useState<string | null>(null);
  const [pinterestUrlInput, setPinterestUrlInput] = useState('');
  const [pinterestTitleInput, setPinterestTitleInput] = useState('');
  const [pinterestNotesInput, setPinterestNotesInput] = useState('');
  const [pinterestTagsInput, setPinterestTagsInput] = useState('');
  const [pinterestImgInput, setPinterestImgInput] = useState<string | undefined>(undefined);
  const [pinterestBoardId, setPinterestBoardId] = useState('');
  const [pinterestUrlError, setPinterestUrlError] = useState<string | null>(null);
  const [importingPin, setImportingPin] = useState(false);

  // Discover Tab State
  const [discoverSearch, setDiscoverSearch] = useState('');

  const readImageFile = (file: File | null, onLoad: (dataUrl: string) => void) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      pushToast('⚠️', 'Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetPinForm = () => {
    setEditingCardId(null);
    setTitle('');
    setContent('');
    setTagsInput('');
    setSourceUrl('');
    setUploadedImg(undefined);
    setCustomCategory('');
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory =
      category === '__custom__' ? customCategory.trim() || 'Custom' : category;
    if (!title.trim() && !content.trim() && !uploadedImg) return;
    const theme = POSTER_THEMES[themeIdx] ?? POSTER_THEMES[0];
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const targetBoard =
      assignBoardId || (selectedBoardId !== 'all' ? selectedBoardId : undefined);

    if (editingCardId) {
      updateInspirationCard(editingCardId, {
        category: resolvedCategory,
        title: title.trim() || resolvedCategory,
        content: content.trim(),
        tags: parsedTags,
        sourceUrl: sourceUrl.trim() || undefined,
        boardId: targetBoard,
        accentColor: theme.accent,
        secondaryColor: theme.secondary,
        ...(uploadedImg ? { imageDataUrl: uploadedImg } : {}),
      });
      resetPinForm();
      pushToast('✏️', 'Pin updated!');
      return;
    }

    await addInspirationCard({
      category: resolvedCategory,
      title: title.trim() || resolvedCategory,
      content: content.trim(),
      tags: parsedTags,
      sourceUrl: sourceUrl.trim() || undefined,
      boardId: targetBoard,
      accentColor: theme.accent,
      secondaryColor: theme.secondary,
      paletteColors:
        resolvedCategory === 'Palette'
          ? [theme.accent, '#A8D8FF', '#CDBBFF', '#FFD1A9', '#FFF8F5']
          : undefined,
      imageDataUrl: uploadedImg,
      sourceType: 'manual',
    });
    resetPinForm();
    recordActivity('Updated Pinterest Inspiration Wall');
    pushToast('📌', 'Pinned to your Moodboard & saved permanently!');
  };

  const startEditingCard = (card: InspirationCard) => {
    setEditingCardId(card.id);
    if (DEFAULT_CATEGORIES.includes(card.category)) {
      setCategory(card.category);
      setCustomCategory('');
    } else {
      setCategory('__custom__');
      setCustomCategory(card.category);
    }
    setTitle(card.title);
    setContent(card.content);
    setTagsInput((card.tags || []).join(', '));
    setSourceUrl(card.sourceUrl || '');
    setAssignBoardId(card.boardId || '');
    setUploadedImg(card.imageDataUrl);
    setMainTab('moodboard');
  };

  // Active board theme
  const activeBoardObj = useMemo(
    () => studio.boards.find((b) => b.id === selectedBoardId) ?? null,
    [studio.boards, selectedBoardId]
  );
  const effectiveBoardStyle: BoardSurfaceStyle = activeBoardObj?.theme ?? studio.boardStyle;

  // All distinct categories currently used + defaults
  const allCategories = useMemo(() => {
    const extras = Array.from(
      new Set(
        studio.inspirationCards
          .map((c) => c.category)
          .filter((c) => !DEFAULT_CATEGORIES.includes(c))
      )
    );
    return [...DEFAULT_CATEGORIES, ...extras];
  }, [studio.inspirationCards]);

  // Filtered + Sorted Cards
  const visibleCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...studio.inspirationCards]
      .filter((c) => {
        if (selectedBoardId !== 'all' && c.boardId !== selectedBoardId) return false;
        if (filterCat !== 'All' && c.category !== filterCat) return false;
        if (q) {
          const hay = `${c.title} ${c.content} ${c.category} ${(c.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortBy === 'favorites' && a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        if (sortBy === 'oldest') {
          return (a.createdAt || '').localeCompare(b.createdAt || '');
        }
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }, [studio.inspirationCards, selectedBoardId, filterCat, searchQuery, sortBy]);

  const lightboxIndex = useMemo(
    () => visibleCards.findIndex((c) => c.id === lightboxCardId),
    [visibleCards, lightboxCardId]
  );
  const lightboxCard = lightboxIndex >= 0 ? visibleCards[lightboxIndex] : null;

  // Official Pinterest OAuth check
  const handleConnectPinterest = async () => {
    if (!PINTEREST_API_BASE) {
      setPinterestConnected(false);
      setPinterestStatusMsg(
        'Official Pinterest OAuth backend is not configured in this local build (set VITE_PINTEREST_API_URL to your secure server OAuth endpoint). Use "Import from Pinterest" below to save any Pinterest pin URL & image!'
      );
      return;
    }
    try {
      const res = await fetch(`${PINTEREST_API_BASE.replace(/\/$/, '')}/auth/status`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Auth check failed');
      const data = (await res.json()) as { connected?: boolean; authUrl?: string };
      if (data.connected) {
        setPinterestConnected(true);
        setPinterestStatusMsg('Connected to Pinterest via official OAuth session.');
      } else if (data.authUrl) {
        window.open(data.authUrl, '_blank', 'noopener,noreferrer');
        setPinterestStatusMsg('Opened official Pinterest sign-in in a new tab.');
      } else {
        setPinterestStatusMsg('Pinterest OAuth endpoint did not return an authorization URL.');
      }
    } catch {
      setPinterestConnected(false);
      setPinterestStatusMsg(
        'Could not reach configured Pinterest OAuth backend. You can still import pins manually below.'
      );
    }
  };

  // Import from Pinterest URL handler (validates real Pinterest URLs, never fakes metadata!)
  const handleImportPinterestPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinterestUrlError(null);
    const cleanUrl = pinterestUrlInput.trim();
    if (!isValidPinterestUrl(cleanUrl)) {
      setPinterestUrlError(
        'Please enter a valid Pinterest link (e.g. https://www.pinterest.com/pin/... or https://pin.it/...).'
      );
      return;
    }
    setImportingPin(true);
    let resolvedTitle = pinterestTitleInput.trim();
    let resolvedImg = pinterestImgInput;

    if (PINTEREST_API_BASE) {
      try {
        const res = await fetch(
          `${PINTEREST_API_BASE.replace(/\/$/, '')}/pins/resolve?url=${encodeURIComponent(cleanUrl)}`,
          { credentials: 'include' }
        );
        if (res.ok) {
          const meta = (await res.json()) as { title?: string; imageUrl?: string };
          if (!resolvedTitle && meta.title) resolvedTitle = meta.title;
          if (!resolvedImg && meta.imageUrl) resolvedImg = meta.imageUrl;
        }
      } catch {
        // Honest fallback to user-provided title & uploaded image
      }
    }

    await addInspirationCard({
      category: resolvedImg ? 'Photo' : 'Poster',
      title: resolvedTitle || 'Pinterest Inspiration',
      content: pinterestNotesInput.trim() || 'Imported from Pinterest',
      tags: pinterestTagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      sourceUrl: cleanUrl,
      boardId: pinterestBoardId || undefined,
      imageDataUrl: resolvedImg,
      accentColor: '#FF9FCB',
      secondaryColor: '#FFEBF4',
      sourceType: 'pinterest',
    });

    setImportingPin(false);
    setPinterestUrlInput('');
    setPinterestTitleInput('');
    setPinterestNotesInput('');
    setPinterestTagsInput('');
    setPinterestImgInput(undefined);
    pushToast('📌', 'Imported Pinterest inspiration to your Moodboard!');
  };

  const importedPinterestCards = useMemo(
    () =>
      studio.inspirationCards.filter(
        (c) => c.sourceType === 'pinterest' || (c.sourceUrl && isValidPinterestUrl(c.sourceUrl))
      ),
    [studio.inspirationCards]
  );

  const favoriteCards = useMemo(
    () => studio.inspirationCards.filter((c) => c.favorite),
    [studio.inspirationCards]
  );

  const filteredBoards = useMemo(() => {
    const q = boardSearch.trim().toLowerCase();
    return studio.boards.filter((b) => !q || b.name.toLowerCase().includes(q));
  }, [studio.boards, boardSearch]);

  const filteredDiscover = useMemo(() => {
    const q = discoverSearch.trim().toLowerCase();
    return DISCOVER_CATEGORIES.filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [discoverSearch]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[93vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#FFD1A9]/55 to-[#A8D8FF]/75 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Pin className="w-5 h-5 text-[#E60023]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm">
                PINTEREST INSPIRATION &amp; MOODBOARD WALL
              </h2>
              <p className="text-[11px] opacity-85">
                Multi-board moodboard · Persistent photo uploads (IndexedDB) · Official Pinterest integration
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white"
            aria-label="Close Moodboard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Navigation Tabs */}
        <div className="px-5 py-2 bg-white/90 border-b border-[#FF9FCB]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['moodboard', `📌 My Moodboard (${studio.inspirationCards.length})`],
                ['boards', `🗂️ Boards (${studio.boards.length})`],
                ['pinterest', `❤️ Pinterest (${importedPinterestCards.length})`],
                ['discover', '✨ Discover Inspiration'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMainTab(id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  mainTab === id
                    ? id === 'pinterest'
                      ? 'bg-[#E60023] text-white shadow-sm'
                      : 'bg-[#FF6FAD] text-white shadow-sm'
                    : 'bg-white border border-[#E6DAF6] hover:bg-[#FFF0F7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Board Surface Theme + Restyle Controls */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {(
              [
                ['corkboard', '🪵 Corkboard'],
                ['pastel-magnetic', '🧲 Magnetic Pastel'],
                ['cream-linen', '🤍 Cream Linen'],
              ] as [BoardSurfaceStyle, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (activeBoardObj) {
                    updateBoard(activeBoardObj.id, { theme: id });
                  } else {
                    setBoardStyle(id);
                  }
                  pushToast('🎨', `Board theme switched to ${label.slice(2).trim()}!`);
                }}
                className={`px-2.5 py-1 rounded-xl font-bold ${
                  effectiveBoardStyle === id
                    ? 'bg-[#303B60] text-white'
                    : 'bg-[#FFF8F5] border border-[#D9EEFF]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                restyleBoardCards(selectedBoardId !== 'all' ? selectedBoardId : null);
                pushToast('✨', 'Restyled card accents & poster palette!');
              }}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-[#FF9FCB] to-[#CDBBFF] text-[#303B60] font-bold flex items-center gap-1 hover:opacity-90"
              title="Refresh pastel accent themes across cards"
            >
              <Sparkles className="w-3.5 h-3.5" /> Restyle
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {/* ==================== TAB 1: MY MOODBOARD ==================== */}
          {mainTab === 'moodboard' && (
            <>
              {/* Create / Edit Pin Form */}
              <form
                onSubmit={handleSavePin}
                className="p-3.5 rounded-2xl bg-white/95 border border-[#FF9FCB]/45 space-y-2.5 shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] text-xs font-bold"
                    >
                      {DEFAULT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="__custom__">+ Custom Category</option>
                    </select>
                  </div>
                  {category === '__custom__' && (
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                        Custom Name
                      </label>
                      <input
                        type="text"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        placeholder="e.g. Dream Cafe"
                        className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                      />
                    </div>
                  )}
                  <div className={category === '__custom__' ? 'md:col-span-3' : 'md:col-span-3'}>
                    <label className="text-[10px] font-bold text-[#54608C] block mb-1">Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Kyoto Autumn Aesthetic"
                      className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                    />
                  </div>
                  <div className={category === '__custom__' ? 'md:col-span-3' : 'md:col-span-4'}>
                    <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                      Quote / Note / Caption
                    </label>
                    <input
                      type="text"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write a quote, goal, or inspiration caption..."
                      className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                    />
                  </div>
                  <div className={category === '__custom__' ? 'md:col-span-2' : 'md:col-span-3'}>
                    <div className="flex items-center gap-1.5">
                      <label className="px-2.5 py-1.5 rounded-xl bg-[#D9EEFF] hover:bg-[#A8D8FF] text-[#303B60] text-[10px] font-bold cursor-pointer flex items-center gap-1 shrink-0">
                        <ImagePlus className="w-3.5 h-3.5" />
                        {uploadedImg ? 'Image ✓' : 'Upload'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            readImageFile(e.target.files?.[0] ?? null, (url) => {
                              setUploadedImg(url);
                              if (category === 'Sticky Note') setCategory('Photo');
                            })
                          }
                        />
                      </label>
                      <button
                        type="submit"
                        className="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold flex items-center justify-center gap-1 shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" /> {editingCardId ? 'Save' : 'Pin'}
                      </button>
                      {editingCardId && (
                        <button
                          type="button"
                          onClick={resetPinForm}
                          className="px-2 py-1.5 rounded-xl bg-[#F1E8FA] font-bold text-[10px]"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Second Row: Board, Tags, Source URL, Image Preview & Accent Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={assignBoardId}
                    onChange={(e) => setAssignBoardId(e.target.value)}
                    className="px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px] font-bold"
                  >
                    <option value="">Board: Unsorted / Main Wall</option>
                    {studio.boards.map((b) => (
                      <option key={b.id} value={b.id}>
                        Board: {b.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Tags (comma-separated, e.g. cozy, pastel, desk)"
                    className="px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
                  />
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="Optional source URL (https://...)"
                    className="px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#F7EFFF]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-[#6A739C]">Accent:</span>
                    {POSTER_THEMES.map((pt, i) => (
                      <button
                        key={pt.label}
                        type="button"
                        onClick={() => setThemeIdx(i)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                          themeIdx === i
                            ? 'border-[#303B60] ring-1 ring-[#FF6FAD]'
                            : 'border-transparent'
                        }`}
                        style={{ backgroundColor: pt.accent }}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  {uploadedImg && (
                    <div className="flex items-center gap-2">
                      <img
                        src={uploadedImg}
                        alt="Upload preview"
                        className="w-9 h-9 rounded-lg object-cover border border-[#FF9FCB]"
                      />
                      <button
                        type="button"
                        onClick={() => setUploadedImg(undefined)}
                        className="text-[10px] font-bold text-[#E11D48] hover:underline"
                      >
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Search, Board Filter, Category Filter, Sort & Masonry/Grid Toggle */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pins by title, caption, or tag..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#E6DAF6]"
                  />
                </div>

                <select
                  value={selectedBoardId}
                  onChange={(e) => setSelectedBoardId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E6DAF6] font-bold text-[11px]"
                >
                  <option value="all">All Boards ({studio.inspirationCards.length})</option>
                  {studio.boards.map((b) => (
                    <option key={b.id} value={b.id}>
                      🗂️ {b.name} (
                      {studio.inspirationCards.filter((c) => c.boardId === b.id).length})
                    </option>
                  ))}
                </select>

                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E6DAF6] font-bold text-[11px]"
                >
                  <option value="All">All Categories</option>
                  {allCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'favorites')}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E6DAF6] font-bold text-[11px]"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="oldest">Sort: Oldest</option>
                  <option value="favorites">Sort: Favorites</option>
                </select>

                <div className="flex rounded-xl bg-white border border-[#E6DAF6] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setLayoutMode('masonry')}
                    className={`px-2.5 py-1.5 flex items-center gap-1 text-[10px] font-bold ${
                      layoutMode === 'masonry' ? 'bg-[#303B60] text-white' : ''
                    }`}
                    title="Masonry layout"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Masonry
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('grid')}
                    className={`px-2.5 py-1.5 flex items-center gap-1 text-[10px] font-bold ${
                      layoutMode === 'grid' ? 'bg-[#303B60] text-white' : ''
                    }`}
                    title="Uniform grid layout"
                  >
                    <Grid className="w-3.5 h-3.5" /> Grid
                  </button>
                </div>
              </div>

              {/* Moodboard Surface */}
              <div
                className={`p-4 rounded-3xl border-4 shadow-inner min-h-[260px] ${getBoardSurfaceClasses(
                  effectiveBoardStyle
                )}`}
              >
                {visibleCards.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white/88 border-2 border-dashed border-[#DFC4EC] text-center space-y-2 max-w-md mx-auto my-4">
                    <div className="text-2xl">📌✨</div>
                    <h3 className="font-pixel text-xs text-[#303B60]">
                      {studio.inspirationCards.length === 0
                        ? 'Your inspiration wall is waiting ♡'
                        : 'No pins match this board or filter'}
                    </h3>
                    <p className="text-[11px] text-[#6A739C]">
                      {studio.inspirationCards.length === 0
                        ? 'Pin your first idea, upload a JPG/PNG/WEBP photo above, or import from Pinterest to begin!'
                        : 'Try switching boards or clearing your search filter.'}
                    </p>
                  </div>
                ) : (
                  <div
                    className={
                      layoutMode === 'masonry'
                        ? 'columns-1 sm:columns-2 md:columns-3 gap-3.5 space-y-3.5'
                        : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5'
                    }
                  >
                    {visibleCards.map((card, idx) => (
                      <div
                        key={card.id}
                        draggable
                        onDragStart={() => setDraggedCardId(card.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (draggedCardId && draggedCardId !== card.id) {
                            reorderInspirationCards(draggedCardId, card.id);
                          }
                          setDraggedCardId(null);
                        }}
                        className={`rounded-2xl border border-[#303B60]/15 shadow-md p-3 flex flex-col justify-between gap-2 relative break-inside-avoid transition ${
                          draggedCardId === card.id ? 'opacity-50 scale-95' : 'hover:shadow-lg'
                        }`}
                        style={{
                          backgroundColor:
                            card.category === 'Sticky Note' ? card.accentColor : '#FFFFFF',
                        }}
                      >
                        <span
                          className="w-10 h-2.5 rounded-sm mx-auto -mt-4 opacity-90 shadow-sm block"
                          style={{
                            backgroundColor:
                              card.accentColor || WASHI_TAPE_COLORS[idx % WASHI_TAPE_COLORS.length],
                          }}
                        />

                        {/* Card Visual Preview */}
                        {card.imageDataUrl ? (
                          <button
                            type="button"
                            onClick={() => {
                              setLightboxCardId(card.id);
                              setLightboxZoom(1);
                            }}
                            className="p-1.5 pb-2 bg-white border border-[#E6E6EE] rounded-lg shadow-inner overflow-hidden group text-left"
                            title="Click to open full-screen lightbox"
                          >
                            <img
                              src={card.imageDataUrl}
                              alt={card.title}
                              className="w-full max-h-56 object-cover rounded group-hover:scale-[1.02] transition"
                            />
                          </button>
                        ) : card.paletteColors ? (
                          <div className="flex rounded-xl overflow-hidden h-16 border border-[#303B60]/15">
                            {card.paletteColors.map((hex) => (
                              <div
                                key={hex}
                                className="flex-1 flex items-end justify-center pb-1 text-[8px] font-mono font-bold text-[#303B60]"
                                style={{ backgroundColor: hex }}
                              >
                                {hex}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div
                            className="rounded-xl p-3 border border-[#303B60]/10"
                            style={{
                              background: `linear-gradient(135deg, ${card.accentColor}66, ${
                                card.secondaryColor || '#FFF8F5'
                              })`,
                            }}
                          >
                            <span className="text-[9px] font-bold uppercase tracking-wide text-[#54608C]">
                              {card.category}
                            </span>
                            <p className="font-semibold text-xs text-[#303B60] mt-1">
                              {card.content || card.title}
                            </p>
                          </div>
                        )}

                        {/* Card Meta & Tags */}
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <h4 className="font-bold text-xs leading-snug">{card.title}</h4>
                              {card.imageDataUrl && card.content && (
                                <p className="text-[11px] text-[#54608C] mt-0.5">{card.content}</p>
                              )}
                            </div>
                            <span className="px-1.5 py-0.5 rounded-md bg-[#F7EFFF] text-[#6A4C93] text-[9px] font-bold shrink-0">
                              {card.category}
                            </span>
                          </div>

                          {card.tags && card.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {card.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded bg-[#FFF0F7] text-[#C81E68] text-[9px] font-semibold"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {card.sourceUrl && (
                            <a
                              href={card.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2563EB] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" /> Open Source Link
                            </a>
                          )}
                        </div>

                        {/* Move to Board Quick Selector */}
                        {studio.boards.length > 0 && (
                          <select
                            value={card.boardId || ''}
                            onChange={(e) =>
                              updateInspirationCard(card.id, {
                                boardId: e.target.value || undefined,
                              })
                            }
                            className="w-full px-2 py-0.5 rounded-lg bg-[#FFF8F5] border border-[#EFE6F7] text-[10px]"
                            title="Move pin to another board"
                          >
                            <option value="">Main Wall (Unsorted)</option>
                            {studio.boards.map((b) => (
                              <option key={b.id} value={b.id}>
                                Board: {b.name}
                              </option>
                            ))}
                          </select>
                        )}

                        {/* Card Action Footer */}
                        <div className="flex items-center justify-between pt-1.5 border-t border-[#F1E8FA] gap-1">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveInspirationCard(card.id, 'left')}
                              className="p-1 rounded hover:bg-[#F7EFFF]"
                              title="Move earlier"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveInspirationCard(card.id, 'right')}
                              className="p-1 rounded hover:bg-[#F7EFFF]"
                              title="Move later"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateInspirationCard(card.id, { favorite: !card.favorite })
                              }
                              className={`p-1 rounded hover:bg-[#FFF0F7] ${
                                card.favorite ? 'text-[#E11D48]' : 'text-[#8D96B8]'
                              }`}
                              title="Favorite"
                            >
                              <Heart
                                className="w-3.5 h-3.5"
                                fill={card.favorite ? 'currentColor' : 'none'}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateInspirationCard(card.id, { pinned: !card.pinned })
                              }
                              className={`p-1 rounded hover:bg-[#F7EFFF] ${
                                card.pinned ? 'text-[#7B5FD3]' : 'text-[#8D96B8]'
                              }`}
                              title="Pin to top"
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-0.5">
                            {card.imageDataUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  snapApartmentPhoto({
                                    roomName: 'Creative Studio Moodboard',
                                    timeOfDay: 'morning',
                                    weather: 'clear',
                                    caption: `${card.title} (Moodboard)`,
                                    accent: card.accentColor || '#FF9FCB',
                                    imageDataUrl: card.imageDataUrl,
                                  });
                                  pushToast('📱', 'Saved memory to Blue iPhone 15 Gallery!');
                                }}
                                className="p-1 rounded hover:bg-[#E6F4FF] text-[#2563EB]"
                                title="Save to iPhone 15 Gallery"
                              >
                                <Smartphone className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => duplicateInspirationCard(card.id)}
                              className="p-1 rounded hover:bg-[#F7EFFF] text-[#6A739C]"
                              title="Duplicate pin"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditingCard(card)}
                              className="p-1 rounded hover:bg-[#F7EFFF] text-[#6A739C]"
                              title="Edit pin"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteCardId === card.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  removeInspirationCard(card.id);
                                  setConfirmDeleteCardId(null);
                                  pushToast('🗑️', 'Pin removed.');
                                }}
                                className="px-1.5 py-0.5 rounded bg-[#E11D48] text-white text-[9px] font-bold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCardId(card.id)}
                                className="p-1 rounded hover:bg-[#FFE4EC] text-[#FF6FAD]"
                                title="Delete pin"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ==================== TAB 2: BOARDS MANAGEMENT ==================== */}
          {mainTab === 'boards' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!boardNameInput.trim()) return;
                  createBoard(boardNameInput.trim(), boardThemeInput, boardCoverInput);
                  setBoardNameInput('');
                  setBoardCoverInput(undefined);
                  pushToast('🗂️', 'Created new moodboard!');
                }}
                className="p-4 rounded-2xl bg-white border border-[#CDBBFF] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                    New Board Name
                  </label>
                  <input
                    type="text"
                    value={boardNameInput}
                    onChange={(e) => setBoardNameInput(e.target.value)}
                    placeholder="e.g. Dream Apartment, Outfits, Study Desk..."
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                    Board Surface Theme
                  </label>
                  <select
                    value={boardThemeInput}
                    onChange={(e) => setBoardThemeInput(e.target.value as BoardSurfaceStyle)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
                  >
                    <option value="corkboard">🪵 Corkboard</option>
                    <option value="pastel-magnetic">🧲 Magnetic Pastel</option>
                    <option value="cream-linen">🤍 Cream Linen</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="w-full px-3 py-1.5 rounded-xl bg-[#E6F4FF] hover:bg-[#D4E9FF] font-bold text-[11px] cursor-pointer flex items-center justify-center gap-1">
                    <ImagePlus className="w-3.5 h-3.5" />
                    {boardCoverInput ? 'Cover ✓' : 'Cover'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        readImageFile(e.target.files?.[0] ?? null, setBoardCoverInput)
                      }
                    />
                  </label>
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full py-1.5 px-3 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center justify-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" /> Create Board
                  </button>
                </div>
              </form>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                <input
                  type="text"
                  value={boardSearch}
                  onChange={(e) => setBoardSearch(e.target.value)}
                  placeholder="Search your boards..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#E6DAF6]"
                />
              </div>

              {filteredBoards.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-2xl bg-white border border-dashed border-[#D8B4E2] text-[#6A739C]">
                  <p className="font-bold text-[#303B60] mb-1">No custom boards yet ♡</p>
                  <p className="text-[11px]">
                    Create unlimited boards above to organize Dream Apartments, Outfits, Coding Projects, and more!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {filteredBoards.map((board) => {
                    const count = studio.inspirationCards.filter(
                      (c) => c.boardId === board.id
                    ).length;
                    const firstImg =
                      board.coverImageUrl ||
                      studio.inspirationCards.find((c) => c.boardId === board.id && c.imageDataUrl)
                        ?.imageDataUrl;
                    return (
                      <div
                        key={board.id}
                        className="rounded-2xl bg-white border border-[#E6DAF6] overflow-hidden shadow-sm flex flex-col justify-between"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBoardId(board.id);
                            setMainTab('moodboard');
                          }}
                          className="h-32 w-full bg-gradient-to-br from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] flex items-center justify-center overflow-hidden"
                        >
                          {firstImg ? (
                            <img
                              src={firstImg}
                              alt={board.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl opacity-60">🗂️</span>
                          )}
                        </button>
                        <div className="p-3 space-y-2">
                          {renamingBoardId === board.id ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (renamingBoardText.trim()) {
                                  updateBoard(board.id, { name: renamingBoardText.trim() });
                                }
                                setRenamingBoardId(null);
                              }}
                              className="flex gap-1"
                            >
                              <input
                                type="text"
                                value={renamingBoardText}
                                onChange={(e) => setRenamingBoardText(e.target.value)}
                                autoFocus
                                className="flex-1 px-2 py-0.5 rounded-lg border border-[#FF6FAD] text-xs"
                              />
                              <button
                                type="submit"
                                className="px-2 py-0.5 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            </form>
                          ) : (
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-sm truncate">{board.name}</h4>
                              <span className="text-[10px] font-bold text-[#6A739C]">
                                {count} pins
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-1 border-t border-[#F1E8FA]">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBoardId(board.id);
                                setMainTab('moodboard');
                              }}
                              className="text-[10px] font-bold text-[#FF6FAD] hover:underline"
                            >
                              Open Board →
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingBoardId(board.id);
                                  setRenamingBoardText(board.name);
                                }}
                                className="p-1 rounded hover:bg-[#F7EFFF] text-[#6A739C]"
                                title="Rename board"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  duplicateBoard(board.id);
                                  pushToast('🗂️', `Duplicated "${board.name}"!`);
                                }}
                                className="p-1 rounded hover:bg-[#F7EFFF] text-[#6A739C]"
                                title="Duplicate board"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (selectedBoardId === board.id) setSelectedBoardId('all');
                                  deleteBoard(board.id);
                                  pushToast('🗑️', 'Board deleted (pins moved to Main Wall).');
                                }}
                                className="p-1 rounded hover:bg-[#FFE4EC] text-[#FF6FAD]"
                                title="Delete board"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: PINTEREST INTEGRATION ==================== */}
          {mainTab === 'pinterest' && (
            <div className="space-y-4">
              {/* Official Pinterest Account Connection Card */}
              <div className="p-4 rounded-2xl bg-white border border-[#FFC2CC] flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#FFE4E8] text-[#E60023] font-bold text-[10px]">
                      PINTEREST OFFICIAL INTEGRATION
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        pinterestConnected
                          ? 'bg-[#E6F7F0] text-[#147A55]'
                          : 'bg-[#F1E8FA] text-[#54608C]'
                      }`}
                    >
                      {pinterestConnected ? 'Connected via OAuth' : 'Not Connected'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#54608C]">
                    Connect your Pinterest account through an official OAuth v5 backend (tokens stay securely on the server — never stored in browser storage), or import any Pinterest pin URL &amp; image right below.
                  </p>
                  {pinterestStatusMsg && (
                    <p className="text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1.5 rounded-xl mt-1">
                      {pinterestStatusMsg}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConnectPinterest}
                    className="px-4 py-2 rounded-xl bg-[#E60023] hover:bg-[#C8001E] text-white font-bold shadow-sm"
                  >
                    {pinterestConnected ? 'Refresh Pinterest Sync' : 'Connect Pinterest'}
                  </button>
                  <a
                    href="https://www.pinterest.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] font-bold flex items-center gap-1"
                  >
                    Open Pinterest <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Import from Pinterest URL Form */}
              <form
                onSubmit={handleImportPinterestPin}
                className="p-4 rounded-2xl bg-white border border-[#E6DAF6] space-y-3 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#E60023]" />
                  <h3 className="font-pixel text-[11px] text-[#303B60]">IMPORT FROM PINTEREST</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                  <input
                    type="url"
                    value={pinterestUrlInput}
                    onChange={(e) => {
                      setPinterestUrlInput(e.target.value);
                      setPinterestUrlError(null);
                    }}
                    placeholder="Paste Pinterest pin URL (https://www.pinterest.com/pin/... or https://pin.it/...)"
                    className="md:col-span-6 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                  />
                  <input
                    type="text"
                    value={pinterestTitleInput}
                    onChange={(e) => setPinterestTitleInput(e.target.value)}
                    placeholder="Pin title (e.g. Dream Pastel Study Desk)"
                    className="md:col-span-3 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                  />
                  <select
                    value={pinterestBoardId}
                    onChange={(e) => setPinterestBoardId(e.target.value)}
                    className="md:col-span-3 px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
                  >
                    <option value="">Save to Main Wall</option>
                    {studio.boards.map((b) => (
                      <option key={b.id} value={b.id}>
                        Board: {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={pinterestNotesInput}
                    onChange={(e) => setPinterestNotesInput(e.target.value)}
                    placeholder="Caption or note..."
                    className="md:col-span-5 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
                  />
                  <input
                    type="text"
                    value={pinterestTagsInput}
                    onChange={(e) => setPinterestTagsInput(e.target.value)}
                    placeholder="Tags (comma-separated)..."
                    className="md:col-span-3 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
                  />
                  <label className="md:col-span-2 px-3 py-1.5 rounded-xl bg-[#E6F4FF] hover:bg-[#D4E9FF] font-bold text-[11px] cursor-pointer flex items-center justify-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    {pinterestImgInput ? 'Image ✓' : 'Attach Image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        readImageFile(e.target.files?.[0] ?? null, setPinterestImgInput)
                      }
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={importingPin}
                    className="md:col-span-2 py-1.5 px-3 rounded-xl bg-[#E60023] hover:bg-[#C8001E] text-white font-bold disabled:opacity-60"
                  >
                    {importingPin ? 'Saving...' : 'Import Pin'}
                  </button>
                </div>
                {pinterestUrlError && (
                  <p className="text-[11px] font-bold text-[#E11D48]">{pinterestUrlError}</p>
                )}
              </form>

              {/* Pinterest Sub-Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['boards', `My Boards (${studio.boards.length})`],
                    ['pins', `My Pins (${studio.inspirationCards.length})`],
                    ['imported', `Imported Inspiration (${importedPinterestCards.length})`],
                    ['recent', 'Recently Saved'],
                    ['favorites', `Favorites (${favoriteCards.length})`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPinterestSubTab(id)}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] ${
                      pinterestSubTab === id
                        ? 'bg-[#303B60] text-white'
                        : 'bg-white border border-[#E6DAF6]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Sub-Tab Content */}
              {pinterestSubTab === 'boards' ? (
                studio.boards.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-white border border-dashed border-[#E6DAF6] text-center text-[#6A739C]">
                    No boards yet. Create a board in the Boards tab or connect Pinterest OAuth to sync your boards.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {studio.boards.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBoardId(b.id);
                          setMainTab('moodboard');
                        }}
                        className="p-3 rounded-2xl bg-white border border-[#E6DAF6] text-left hover:border-[#FF6FAD]"
                      >
                        <h4 className="font-bold">{b.name}</h4>
                        <p className="text-[10px] text-[#6A739C]">
                          {studio.inspirationCards.filter((c) => c.boardId === b.id).length} pins
                        </p>
                      </button>
                    ))}
                  </div>
                )
              ) : (
                (() => {
                  const list =
                    pinterestSubTab === 'imported'
                      ? importedPinterestCards
                      : pinterestSubTab === 'favorites'
                      ? favoriteCards
                      : pinterestSubTab === 'recent'
                      ? studio.inspirationCards.slice(0, 12)
                      : studio.inspirationCards;
                  if (list.length === 0) {
                    return (
                      <div className="p-8 rounded-2xl bg-white border border-dashed border-[#E6DAF6] text-center text-[#6A739C]">
                        Nothing saved in this section yet — import a Pinterest pin above or pin your own inspiration!
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {list.map((card) => (
                        <div
                          key={card.id}
                          className="p-3 rounded-2xl bg-white border border-[#E6DAF6] space-y-2"
                        >
                          {card.imageDataUrl && (
                            <img
                              src={card.imageDataUrl}
                              alt={card.title}
                              className="w-full h-36 object-cover rounded-xl cursor-pointer"
                              onClick={() => {
                                setLightboxCardId(card.id);
                                setLightboxZoom(1);
                              }}
                            />
                          )}
                          <h4 className="font-bold">{card.title}</h4>
                          {card.content && (
                            <p className="text-[11px] text-[#6A739C]">{card.content}</p>
                          )}
                          {card.sourceUrl && (
                            <a
                              href={card.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E60023] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" /> Open on Pinterest
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* ==================== TAB 4: DISCOVER INSPIRATION (14 REAL CATEGORIES) ==================== */}
          {mainTab === 'discover' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-[#CDBBFF] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-pixel text-[11px] text-[#7B5FD3]">
                    DISCOVER INSPIRATION — 14 CURATED CATEGORIES
                  </h3>
                  <p className="text-[11px] text-[#6A739C] mt-0.5">
                    Explore real inspiration directly on Pinterest or start a custom pin in any category (zero fake placeholder images).
                  </p>
                </div>
                <div className="relative min-w-[220px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                  <input
                    type="text"
                    value={discoverSearch}
                    onChange={(e) => setDiscoverSearch(e.target.value)}
                    placeholder="Filter categories..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredDiscover.map((cat) => (
                  <div
                    key={cat.name}
                    className="p-3.5 rounded-2xl bg-white border border-[#E6DAF6] shadow-sm flex flex-col justify-between gap-3 hover:border-[#FF9FCB] transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFEBF4] to-[#E6F4FF] flex items-center justify-center text-lg">
                        {cat.emoji}
                      </span>
                      <div>
                        <h4 className="font-bold text-xs">{cat.name}</h4>
                        <p className="text-[10px] text-[#6A739C]">
                          Search real pins or save your own
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(
                          cat.query
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#E60023] hover:bg-[#C8001E] text-white font-bold text-[10px] flex items-center justify-center gap-1"
                      >
                        Browse on Pinterest <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setCategory('__custom__');
                          setCustomCategory(cat.name);
                          setMainTab('moodboard');
                          pushToast('📌', `Ready to pin under "${cat.name}"!`);
                        }}
                        className="py-1.5 px-2.5 rounded-xl bg-[#F7EFFF] hover:bg-[#EBDDFF] text-[#6A4C93] font-bold text-[10px]"
                      >
                        + Pin Idea
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Full-Screen Image Lightbox with Zoom & Prev/Next */}
      {lightboxCard && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxCardId(null);
          }}
        >
          <div
            className="max-w-4xl w-full bg-[#1C2139] text-white rounded-3xl overflow-hidden border border-white/15 shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-sm">{lightboxCard.title}</h4>
                <p className="text-[11px] text-white/70">{lightboxCard.content}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLightboxZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono w-12 text-center">
                  {Math.round(lightboxZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxCardId(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-black/40">
              {lightboxCard.imageDataUrl && (
                <img
                  src={lightboxCard.imageDataUrl}
                  alt={lightboxCard.title}
                  style={{ transform: `scale(${lightboxZoom})` }}
                  className="max-h-[68vh] rounded-xl transition-transform origin-center"
                />
              )}
            </div>
            {visibleCards.length > 1 && (
              <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const prev =
                      (lightboxIndex - 1 + visibleCards.length) % visibleCards.length;
                    setLightboxCardId(visibleCards[prev].id);
                    setLightboxZoom(1);
                  }}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="text-white/70">
                  {lightboxIndex + 1} / {visibleCards.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = (lightboxIndex + 1) % visibleCards.length;
                    setLightboxCardId(visibleCards[next].id);
                    setLightboxZoom(1);
                  }}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-1"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
