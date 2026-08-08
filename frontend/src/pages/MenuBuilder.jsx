import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  FolderPlus, 
  ChevronDown, 
  ChevronUp, 
  DollarSign, 
  Upload, 
  Layers, 
  Move,
  Loader2, 
  Check, 
  X,
  FileText,
  AlertCircle,
  Image as ImageIcon,
  Star,
} from 'lucide-react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { getMediaUrl } from '../utils/media';
import { formatPrice, CURRENCY_SYMBOL } from '../utils/currency';
import { computeFinalPrice } from '../utils/discount';
import ItemPriceDisplay from '../components/ItemPriceDisplay';
import { Percent, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ExternalLink } from 'lucide-react';
import CategoryIconPicker from '../components/CategoryIconPicker';
import {
  resolveCategoryIcon,
  DEFAULT_CATEGORY_ICON,
} from '../utils/categoryIcons';

// --- SORTABLE CATEGORY ITEM COMPONENT ---
const SortableCategoryHeader = ({ category, onToggle, isExpanded, onUpdate, onDelete, onAddItem }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  const [isEditing, setIsEditing] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [catName, setCatName] = useState(category.name);
  const [catIcon, setCatIcon] = useState(category.icon || DEFAULT_CATEGORY_ICON);

  const CatIconComponent = resolveCategoryIcon(category.icon, category.name);

  useEffect(() => {
    setCatName(category.name);
    setCatIcon(category.icon || DEFAULT_CATEGORY_ICON);
  }, [category.name, category.icon]);

  const handleSaveEdit = (e) => {
    e?.stopPropagation?.();
    const name = catName.trim();
    if (!name) return;
    const icon = catIcon;
    if (name !== category.name || icon !== (category.icon || DEFAULT_CATEGORY_ICON)) {
      onUpdate(category.id, { name, icon });
    }
    setIsEditing(false);
    setShowIconPicker(false);
  };

  const handleIconSelect = (iconKey) => {
    setCatIcon(iconKey);
    onUpdate(category.id, { name: category.name, icon: iconKey });
    setShowIconPicker(false);
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`glass rounded-2xl border transition-all duration-200 ${
        isDragging 
          ? 'border-primary-500 bg-primary-950/20 shadow-xl' 
          : 'border-slate-800 bg-[#0e142a]/30 hover:border-slate-700/80'
      }`}
    >
      <div className="p-4 flex items-center justify-between gap-4">
        {/* Drag handle & Expand toggle */}
        <div className="flex items-center gap-3 min-w-0">
          <button 
            {...attributes} 
            {...listeners} 
            className="p-1 text-slate-500 hover:text-slate-300 cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
          >
            <Move className="h-4 w-4" />
          </button>
          
          <button
            type="button"
            onClick={onToggle}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-800/40 hover:text-slate-200 transition-colors"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowIconPicker((v) => !v);
              setIsEditing(false);
            }}
            className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-primary-400 hover:border-primary-500/40 hover:bg-primary-500/10 transition-colors shrink-0"
            title="تغيير الأيقونة"
          >
            <CatIconComponent className="h-4 w-4" />
          </button>

          {isEditing ? (
            <div className="flex items-center gap-2 min-w-0" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(e)}
                className="px-3 py-1 text-sm bg-slate-900 border border-slate-700 rounded-lg focus:outline-none text-slate-200 min-w-0"
                autoFocus
              />
              <button type="button" onClick={handleSaveEdit} className="p-1 text-emerald-400 hover:bg-slate-800 rounded-md">
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setCatName(category.name);
                }}
                className="p-1 text-slate-400 hover:bg-slate-800 rounded-md"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <h3
              onClick={onToggle}
              className="text-base font-bold text-slate-200 truncate cursor-pointer hover:text-white"
            >
              {category.name}
            </h3>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onAddItem(category.id)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary-500/10 hover:bg-primary-500/20 text-primary-400 text-xs font-bold transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">صنف</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsEditing(true);
              setShowIconPicker(false);
            }}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 transition-colors"
            title="تعديل الاسم"
          >
            <Edit3 className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDelete(category.id)}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
            title="Delete Category"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showIconPicker && (
        <div
          className="px-4 pb-4 border-t border-slate-800/60"
          onClick={(e) => e.stopPropagation()}
        >
          <CategoryIconPicker value={catIcon} onChange={handleIconSelect} compact />
        </div>
      )}
    </div>
  );
};

// --- SORTABLE MENU ITEM ROW COMPONENT ---
const SortableMenuItem = ({ item, onEdit, onDelete, onToggleAvailability, onToggleFeatured, currency }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
        isDragging 
          ? 'border-primary-500 bg-primary-950/20 shadow-xl' 
          : 'border-slate-800/60 bg-[#0e142a]/15 hover:border-slate-800'
      } ${!item.is_available ? 'opacity-60 bg-slate-900/10' : ''}`}
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Drag handle */}
        <button 
          {...attributes} 
          {...listeners} 
          className="p-1 text-slate-650 hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
        >
          <Move className="h-3.5 w-3.5" />
        </button>

        {/* Image Thumbnail */}
        {item.image_url ? (
          <img
            src={getMediaUrl(item.image_url)}
            alt={item.name}
            className="h-12 w-12 rounded-xl object-cover border border-slate-700 shrink-0"
          />
        ) : (
          <div className="h-12 w-12 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-center text-slate-600 shrink-0">
            <FileText className="h-5 w-5" />
          </div>
        )}

        {/* Item Metadata */}
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-200 truncate">{item.name}</h4>
          {item.description && (
            <p className="text-xs text-slate-500 truncate max-w-[340px] mt-0.5">{item.description}</p>
          )}
        </div>
      </div>

      {/* Pricing and Actions */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="flex flex-col items-end gap-1">
          <ItemPriceDisplay item={item} currency={currency} size="sm" />
          {item.has_discount && (
            <span className="text-[9px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-md">
              خصم
            </span>
          )}
          {item.is_featured && (
            <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md">
              مميز
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onToggleFeatured(item)}
            className={`p-2 rounded-xl transition-colors ${
              item.is_featured
                ? 'text-amber-400 hover:bg-amber-500/10'
                : 'text-slate-550 hover:bg-slate-800'
            }`}
            title={item.is_featured ? 'إزالة من المميز' : 'إضافة للمميز'}
          >
            <Star className={`h-4 w-4 ${item.is_featured ? 'fill-current' : ''}`} />
          </button>
          {/* Availability Toggle */}
          <button
            onClick={() => onToggleAvailability(item)}
            className={`p-2 rounded-xl transition-colors ${
              item.is_available 
                ? 'text-emerald-450 hover:bg-emerald-500/10' 
                : 'text-slate-550 hover:bg-slate-800'
            }`}
            title={item.is_available ? "Hide from public menu" : "Show on public menu"}
          >
            {item.is_available ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>

          <button
            onClick={() => onEdit(item)}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 transition-colors"
          >
            <Edit3 className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDelete(item.id, item.category_id)}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN MENU BUILDER COMPONENT ---
const MenuBuilder = () => {
  const { restaurant } = useAuth();
  const currency = 'SYP';
  const previewUrl = restaurant?.slug ? `/menu/${restaurant.slug}` : null;

  const [categories, setCategories] = useState([]);
  const [categoryItems, setCategoryItems] = useState({}); // catId -> items[]
  const [expandedCategories, setExpandedCategories] = useState({}); // catId -> bool
  const [loading, setLoading] = useState(true);

  // Category Add states
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState(DEFAULT_CATEGORY_ICON);
  const [showAddCatInput, setShowAddCatInput] = useState(false);

  // Item Drawer Modal states
  const [showItemModal, setShowItemModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [activeItemId, setActiveItemId] = useState(null);

  // Modal Item fields
  const [itemName, setItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDiscountEnabled, setItemDiscountEnabled] = useState(false);
  const [itemDiscountType, setItemDiscountType] = useState('percent');
  const [itemDiscountValue, setItemDiscountValue] = useState('');
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemImageFile, setItemImageFile] = useState(null);
  const [itemImagePreview, setItemImagePreview] = useState(null);
  
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Item Details preview modal
  const [previewItem, setPreviewItem] = useState(null);

  // Drag and Drop Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Avoid premature drags on clicks
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.data);
        
        // Auto expand the first category if any
        if (res.data.data.length > 0) {
          const firstCatId = res.data.data[0].id;
          setExpandedCategories({ [firstCatId]: true });
          fetchItemsForCategory(firstCatId);
        }
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchItemsForCategory = async (catId) => {
    try {
      const res = await api.get(`/categories/${catId}/items`);
      if (res.data.success) {
        setCategoryItems(prev => ({
          ...prev,
          [catId]: res.data.data
        }));
      }
    } catch (err) {
      console.error(`Failed to load items for category ${catId}`, err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleToggleCategory = (catId) => {
    const nextState = !expandedCategories[catId];
    setExpandedCategories(prev => ({
      ...prev,
      [catId]: nextState
    }));

    if (nextState && !categoryItems[catId]) {
      fetchItemsForCategory(catId);
    }
  };

  // --- CATEGORY ACTIONS ---
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      const res = await api.post('/categories', {
        name: newCatName.trim(),
        icon: newCatIcon,
      });
      if (res.data.success) {
        setCategories(prev => [...prev, res.data.data]);
        setNewCatName('');
        setNewCatIcon(DEFAULT_CATEGORY_ICON);
        setShowAddCatInput(false);
        // Expand the newly created category
        setExpandedCategories(prev => ({ ...prev, [res.data.data.id]: true }));
        setCategoryItems(prev => ({ ...prev, [res.data.data.id]: [] }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCategory = async (catId, { name, icon }) => {
    try {
      const payload = {};
      if (name !== undefined) payload.name = name;
      if (icon !== undefined) payload.icon = icon;
      const res = await api.put(`/categories/${catId}`, payload);
      if (res.data.success) {
        setCategories((prev) => prev.map((c) => (c.id === catId ? res.data.data : c)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category? This will delete all its menu items too!")) return;
    try {
      const res = await api.delete(`/categories/${catId}`);
      if (res.data.success) {
        setCategories(prev => prev.filter(c => c.id !== catId));
        setCategoryItems(prev => {
          const next = { ...prev };
          delete next[catId];
          return next;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- ITEM DRAWER MODAL ACTIONS ---
  const openAddItemModal = (catId) => {
    setModalMode('add');
    setActiveCategoryId(catId);
    setItemName('');
    setItemDescription('');
    setItemPrice('');
    setItemDiscountEnabled(false);
    setItemDiscountType('percent');
    setItemDiscountValue('');
    setItemAvailable(true);
    setItemFeatured(false);
    setItemImageFile(null);
    setItemImagePreview(null);
    setModalError('');
    setShowItemModal(true);
  };

  const openEditItemModal = (item) => {
    setModalMode('edit');
    setActiveItemId(item.id);
    setActiveCategoryId(item.category_id);
    setItemName(item.name);
    setItemDescription(item.description || '');
    setItemPrice(item.price);
    setItemDiscountEnabled(!!item.has_discount);
    setItemDiscountType(item.discount_type || 'percent');
    setItemDiscountValue(item.discount_value != null ? String(item.discount_value) : '');
    setItemAvailable(item.is_available);
    setItemFeatured(!!item.is_featured);
    setItemImageFile(null);
    setItemImagePreview(item.image_url ? getMediaUrl(item.image_url) : null);
    setModalError('');
    setShowItemModal(true);
  };

  const handleItemFormSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    
    if (!itemName.trim() || !itemPrice) {
      setModalError('اسم الصنف والسعر الأصلي مطلوبان.');
      return;
    }

    if (itemDiscountEnabled) {
      if (!itemDiscountValue || parseFloat(itemDiscountValue) <= 0) {
        setModalError('أدخل قيمة خصم صحيحة.');
        return;
      }
      const { finalPrice, hasDiscount } = computeFinalPrice(
        itemPrice,
        itemDiscountType,
        itemDiscountValue
      );
      if (!hasDiscount) {
        setModalError('الخصم غير صالح — تأكد أنه أقل من السعر الأصلي.');
        return;
      }
      if (itemDiscountType === 'percent' && parseFloat(itemDiscountValue) > 100) {
        setModalError('نسبة الخصم لا تتجاوز 100%.');
        return;
      }
      if (itemDiscountType === 'fixed' && parseFloat(itemDiscountValue) >= parseFloat(itemPrice)) {
        setModalError('مبلغ الخصم يجب أن يكون أقل من السعر الأصلي.');
        return;
      }
      if (finalPrice <= 0) {
        setModalError('السعر بعد الخصم يجب أن يكون أكبر من صفر.');
        return;
      }
    }

    setModalLoading(true);

    const formData = new FormData();
    formData.append('name', itemName.trim());
    formData.append('description', itemDescription.trim());
    formData.append('price', itemPrice);
    formData.append('is_available', itemAvailable ? 'true' : 'false');
    formData.append('is_featured', itemFeatured ? 'true' : 'false');
    formData.append('discount_enabled', itemDiscountEnabled ? 'true' : 'false');
    if (itemDiscountEnabled) {
      formData.append('discount_type', itemDiscountType);
      formData.append('discount_value', itemDiscountValue);
    }
    if (itemImageFile) {
      formData.append('image', itemImageFile);
    }

    try {
      if (modalMode === 'add') {
        const res = await api.post(`/categories/${activeCategoryId}/items`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.success) {
          setCategoryItems(prev => ({
            ...prev,
            [activeCategoryId]: [...(prev[activeCategoryId] || []), res.data.data]
          }));
          setShowItemModal(false);
        }
      } else {
        const res = await api.put(`/items/${activeItemId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.success) {
          setCategoryItems(prev => ({
            ...prev,
            [activeCategoryId]: (prev[activeCategoryId] || []).map(item => 
              item.id === activeItemId ? res.data.data : item
            )
          }));
          setShowItemModal(false);
        }
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save menu item. Please check inputs.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteItem = async (itemId, catId) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await api.delete(`/items/${itemId}`);
      if (res.data.success) {
        setCategoryItems(prev => ({
          ...prev,
          [catId]: (prev[catId] || []).filter(item => item.id !== itemId)
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleItemAvailability = async (item) => {
    const nextAvailability = !item.is_available;
    try {
      const res = await api.put(`/items/${item.id}`, {
        is_available: nextAvailability
      });
      if (res.data.success) {
        setCategoryItems(prev => ({
          ...prev,
          [item.category_id]: (prev[item.category_id] || []).map(i => 
            i.id === item.id ? res.data.data : i
          )
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleItemFeatured = async (item) => {
    const nextFeatured = !item.is_featured;
    try {
      const res = await api.put(`/items/${item.id}`, {
        is_featured: nextFeatured
      });
      if (res.data.success) {
        setCategoryItems(prev => ({
          ...prev,
          [item.category_id]: (prev[item.category_id] || []).map(i =>
            i.id === item.id ? res.data.data : i
          )
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleModalImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setItemImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setItemImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- DRAG AND DROP REORDER HANDLERS ---
  const handleDragEndCategories = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = categories.findIndex(c => c.id === active.id);
    const newIndex = categories.findIndex(c => c.id === over.id);

    const reorderedCats = arrayMove(categories, oldIndex, newIndex);
    setCategories(reorderedCats);

    try {
      await api.put('/categories/reorder', {
        ordered_ids: reorderedCats.map(c => c.id)
      });
    } catch (err) {
      console.error('Failed to save category order', err);
      // Revert state if error
      fetchCategories();
    }
  };

  const handleDragEndItems = async (catId, event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const items = categoryItems[catId] || [];
    const oldIndex = items.findIndex(item => item.id === active.id);
    const newIndex = items.findIndex(item => item.id === over.id);

    const reorderedItems = arrayMove(items, oldIndex, newIndex);
    setCategoryItems(prev => ({
      ...prev,
      [catId]: reorderedItems
    }));

    try {
      await api.put('/items/reorder', {
        category_id: catId,
        ordered_ids: reorderedItems.map(i => i.id)
      });
    } catch (err) {
      console.error('Failed to save items order', err);
      // Revert state
      fetchItemsForCategory(catId);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            بناء المنيو
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            أضف الفئات والأصناف ورتّبها كما تظهر للزبائن
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-700 text-slate-200 font-bold text-sm hover:bg-slate-800/40 transition-all"
            >
              <ExternalLink className="h-4 w-4" />
              معاينة
            </a>
          )}
          <button
            onClick={() => setShowAddCatInput(!showAddCatInput)}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-sm shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all"
          >
            <FolderPlus className="h-4 w-4" />
            <span>فئة جديدة</span>
          </button>
        </div>
      </div>

      {/* Category Creation Overlay Box */}
      {showAddCatInput && (
        <form
          onSubmit={handleAddCategory}
          className="p-5 rounded-2xl glass bg-[#0e142a]/40 border border-slate-800/80 space-y-4 max-w-2xl"
        >
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">اسم الفئة</label>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="مثال: مقبلات، مشروبات، حلويات"
              className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm"
              autoFocus
              required
            />
          </div>
          <CategoryIconPicker value={newCatIcon} onChange={setNewCatIcon} />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs"
            >
              إضافة الفئة
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddCatInput(false);
                setNewCatName('');
                setNewCatIcon(DEFAULT_CATEGORY_ICON);
              }}
              className="px-5 py-3 rounded-xl border border-slate-800 text-slate-400 text-xs font-semibold"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Loader indicator for entire section */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500 mb-3" />
          <p className="text-xs font-semibold tracking-wider">جاري تحميل الفئات...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 rounded-3xl border border-dashed border-slate-800 bg-[#0e142a]/10 text-center">
          <Layers className="h-10 w-10 text-slate-700 mb-4" />
          <h3 className="text-sm font-bold text-slate-400">لا توجد فئات</h3>
          <p className="text-xs text-slate-600 max-w-[280px] mt-1.5 leading-relaxed">
            يحتاج المنيو إلى فئة واحدة على الأقل لإضافة الأصناف. أضف فئة للبدء!
          </p>
        </div>
      ) : (
        /* DND Context for Category Reordering */
        <DndContext 
          sensors={sensors} 
          collisionDetection={closestCenter} 
          onDragEnd={handleDragEndCategories}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={categories.map(c => c.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {categories.map((category) => {
                const isExpanded = expandedCategories[category.id];
                const items = categoryItems[category.id] || [];

                return (
                  <div key={category.id} className="space-y-2">
                    {/* Render sortable category header */}
                    <SortableCategoryHeader
                      category={category}
                      isExpanded={isExpanded}
                      onToggle={() => handleToggleCategory(category.id)}
                      onUpdate={handleUpdateCategory}
                      onDelete={handleDeleteCategory}
                      onAddItem={openAddItemModal}
                    />

                    {/* Collapsible item list inside category */}
                    {isExpanded && (
                      <div className="pl-6 pr-2 py-3 border-l-2 border-slate-800/40 ml-6 space-y-2.5 animate-slide-down">
                        {!categoryItems[category.id] ? (
                          <div className="flex items-center gap-2 text-xs text-slate-550 py-3">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>جلب الأصناف...</span>
                          </div>
                        ) : items.length === 0 ? (
                          <div className="py-8 text-center border border-dashed border-slate-800/40 rounded-2xl bg-[#0e142a]/5">
                            <p className="text-xs text-slate-500 font-semibold">لا توجد أصناف في هذه الفئة</p>
                            <button
                              onClick={() => openAddItemModal(category.id)}
                              className="mt-2 text-[10px] font-bold text-primary-400 hover:underline"
                            >
                              أضف أول صنف
                            </button>
                          </div>
                        ) : (
                          /* DND Context for Item Reordering inside this Category */
                          <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={(event) => handleDragEndItems(category.id, event)}
                            modifiers={[restrictToVerticalAxis]}
                          >
                            <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
                              <div className="space-y-2">
                                {items.map((item) => (
                                  <SortableMenuItem
                                    key={item.id}
                                    item={item}
                                    currency={currency}
                                    onEdit={openEditItemModal}
                                    onDelete={handleDeleteItem}
                                    onToggleAvailability={handleToggleItemAvailability}
                                    onToggleFeatured={handleToggleItemFeatured}
                                  />
                                ))}
                              </div>
                            </SortableContext>
                          </DndContext>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* --- ADD / EDIT MENU ITEM DRAWER MODAL --- */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg h-full bg-[#0c1020] border-l border-slate-800 p-6 flex flex-col justify-between overflow-y-auto animate-slide-left shadow-2xl">
            {/* Modal Header */}
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-800/60">
                <h3 className="text-lg font-bold text-slate-100 Outfit">
                  {modalMode === 'add' ? 'إضافة صنف جديد' : 'تعديل الصنف'}
                </h3>
                <button
                  onClick={() => setShowItemModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form Input fields */}
              <form onSubmit={handleItemFormSubmit} id="item-form" className="space-y-5 py-6">
                {modalError && (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-450 text-xs flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    <p className="font-semibold leading-normal">{modalError}</p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-450 mb-2">
                    اسم الصنف
                  </label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="مثال: فتوتشيني ألفريدو"
                    className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-850 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-455 mb-2">
                    الوصف
                  </label>
                  <textarea
                    value={itemDescription}
                    onChange={(e) => setItemDescription(e.target.value)}
                    placeholder="وصف مختصر للمكونات أو ملاحظات الحساسية..."
                    rows="3"
                    className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-855 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2">
                    السعر الأصلي ({CURRENCY_SYMBOL})
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <DollarSign className="h-4 w-4" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      placeholder="25.00"
                      className="block w-full pl-10 pr-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm"
                      required
                    />
                  </div>
                  <p className="text-[10px] text-slate-600 mt-1.5">السعر الأساسي لا يتغيّر — الخصم يُطبَّق عليه فقط</p>
                </div>

                {/* خصم */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-rose-400" />
                      <span className="text-sm font-bold text-slate-200">تفعيل خصم</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setItemDiscountEnabled(!itemDiscountEnabled)}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        itemDiscountEnabled ? 'bg-rose-500' : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 bg-white rounded-full absolute top-1 transition-transform shadow-md ${
                          itemDiscountEnabled ? 'left-1' : 'right-1'
                        }`}
                      />
                    </button>
                  </div>

                  {itemDiscountEnabled && (
                    <>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setItemDiscountType('percent')}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold border transition-colors ${
                            itemDiscountType === 'percent'
                              ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                              : 'border-slate-800 text-slate-500'
                          }`}
                        >
                          <Percent className="h-3.5 w-3.5" />
                          نسبة %
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemDiscountType('fixed')}
                          className={`flex-1 py-2.5 rounded-lg text-xs font-bold border transition-colors ${
                            itemDiscountType === 'fixed'
                              ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                              : 'border-slate-800 text-slate-500'
                          }`}
                        >
                          مبلغ ثابت
                        </button>
                      </div>
                      <input
                        type="number"
                        step={itemDiscountType === 'percent' ? '1' : '0.01'}
                        min="0.01"
                        max={itemDiscountType === 'percent' ? '100' : undefined}
                        value={itemDiscountValue}
                        onChange={(e) => setItemDiscountValue(e.target.value)}
                        placeholder={itemDiscountType === 'percent' ? '10' : '5.00'}
                        className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-700 text-slate-200 text-sm"
                        required={itemDiscountEnabled}
                      />
                      {itemPrice && itemDiscountValue && (
                        <p className="text-xs text-slate-400">
                          السعر للزبون:{' '}
                          <span className="font-bold text-emerald-400">
                            {formatPrice(
                              computeFinalPrice(itemPrice, itemDiscountType, itemDiscountValue).finalPrice,
                              currency
                            )}
                          </span>
                          {' '}
                          <span className="line-through text-slate-600">
                            {formatPrice(itemPrice, currency)}
                          </span>
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Available switches */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/40 border border-slate-850">
                  <div>
                    <span className="block text-sm font-bold text-slate-200">متاح</span>
                    <span className="text-[10px] text-slate-500 font-semibold">يظهر هذا الصنف للزبائن في القائمة العامة</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setItemAvailable(!itemAvailable)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 focus:outline-none ${
                      itemAvailable ? 'bg-primary-500' : 'bg-slate-800'
                    }`}
                  >
                    <span 
                      className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.5 transition-transform shadow-md ${
                        itemAvailable ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/40 border border-slate-850">
                  <div>
                    <span className="block text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      صنف مميز
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">يظهر في قسم «الأكثر طلباً» أعلى المنيو</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setItemFeatured(!itemFeatured)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 focus:outline-none ${
                      itemFeatured ? 'bg-amber-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.5 transition-transform shadow-md ${
                        itemFeatured ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Optional Photo upload fields */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-460 mb-2">
                    Food Image (Optional)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                    <div className="sm:col-span-3">
                      <div
                        onClick={() => document.getElementById('modal-file-input').click()}
                        className="border border-dashed border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-[#080c16]/25 hover:bg-[#0c1224]/35 hover:border-slate-700 transition-all text-center"
                      >
                        <input
                          id="modal-file-input"
                          type="file"
                          className="hidden"
                          onChange={handleModalImageChange}
                          accept="image/*"
                        />
                        <Upload className="h-4 w-4 text-slate-550 mb-1.5" />
                        <span className="text-xs font-semibold text-slate-300">Upload item photo</span>
                        <span className="text-[10px] text-slate-600 mt-0.5">PNG, JPG up to 5MB</span>
                      </div>
                    </div>

                    <div className="sm:col-span-1 flex justify-center">
                      {itemImagePreview ? (
                        <img
                          src={itemImagePreview}
                          alt="Food Preview"
                          className="h-16 w-16 rounded-xl object-cover border border-slate-750"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-center text-slate-700">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Modal Footer Controls */}
            <div className="pt-6 border-t border-slate-800/60 flex items-center gap-3">
              <button
                type="submit"
                form="item-form"
                disabled={modalLoading}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-sm shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
              >
                {modalLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <span>حفظ الصنف</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="px-5 py-3.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-900/40 text-sm font-semibold transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuBuilder;
