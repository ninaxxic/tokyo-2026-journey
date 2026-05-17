import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Camera, Trash2, Search, LogIn, LogOut, Loader2, Settings, Plus, X, MoreHorizontal, MapPin, Share2, Check } from 'lucide-react';
import { ShoppingItem, Category } from '../types';
import { SHOPPING_CATEGORIES } from '../constants';
import { collection, addDoc, onSnapshot, query, where, deleteDoc, doc, Timestamp, orderBy, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';

interface ShoppingListProps {
  shareUid?: string | null;
}

export function ShoppingList({ shareUid }: ShoppingListProps) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCopying, setIsCopying] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: SHOPPING_CATEGORIES[0] as Category,
    image: null as string | null,
    description: '',
    location: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isReadOnly = !!shareUid && shareUid !== user?.uid;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!shareUid) setLoading(false);
    });
    return () => unsubscribe();
  }, [shareUid]);

  useEffect(() => {
    const effectiveUid = shareUid || user?.uid;
    if (!effectiveUid) {
      if (!shareUid) setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'shoppingItems'),
      where('userId', '==', effectiveUid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ShoppingItem[];
      setItems(itemsData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, shareUid]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Login failed", err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem({ ...newItem, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddItem = async () => {
    if (!user || !newItem.name || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'shoppingItems'), {
        name: newItem.name,
        category: newItem.category,
        description: newItem.description,
        location: newItem.location,
        imageUrl: newItem.image,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      setNewItem({ name: '', category: SHOPPING_CATEGORIES[0] as Category, image: null, description: '', location: '' });
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding item:", error);
      alert("儲存失敗，請檢查網路連線或稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'shoppingItems', id));
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setShowActions(false);
  };

  const handleCopyToMyList = async () => {
    if (!user) {
      handleLogin();
      return;
    }

    if (items.length === 0 || isSaving) return;

    setIsSaving(true);
    try {
      // Copy each item to current user's list
      const promises = items.map(item => 
        addDoc(collection(db, 'shoppingItems'), {
          name: item.name,
          category: item.category,
          description: item.description || '',
          location: item.location || '',
          imageUrl: item.imageUrl || null,
          userId: user.uid,
          createdAt: serverTimestamp()
        })
      );
      
      await Promise.all(promises);
      alert("已成功將清單儲存到您的帳號！");
      // Optional: redirect to their own list
      const url = new URL(window.location.href);
      url.searchParams.delete('share');
      window.history.pushState({}, '', url);
      window.location.reload(); // Reload to show their own list
    } catch (error) {
      console.error("Error copying list:", error);
      alert("儲存失敗，請稍後再試。");
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = () => {
    if (!user) return;
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('view', 'shopping');
    url.searchParams.set('share', user.uid);
    
    navigator.clipboard.writeText(url.toString());
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  const filteredItems = activeCategory === 'All' 
    ? items 
    : items.filter(item => item.category === activeCategory);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-deep-space-blue mb-4" />
        <p className="font-sans text-xs uppercase tracking-widest text-midnight-ash/40">正在開啟清單...</p>
      </div>
    );
  }

  if (!user && !shareUid) {
    return (
      <div className="py-32 px-6 text-center max-w-lg mx-auto">
        <div className="bg-white p-12 border-2 border-deep-forest/10 mb-12 rotate-2 flex flex-col items-center rounded-[20px]">
          <ShoppingBag className="w-16 h-16 text-foudre-pink mb-6" />
          <h2 className="display-heading text-3xl mb-4">購物清單</h2>
          <button 
            onClick={handleLogin}
            className="btn-primary w-full flex gap-3 text-xs"
          >
            使用 Google 登入
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-12 max-w-7xl mx-auto min-h-screen">
      {/* Floating Action Menu (Bottom Right) */}
      {!isReadOnly && user && (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
          <AnimatePresence>
            {showActions && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="flex flex-col items-end gap-3 mb-3"
              >
                <button 
                  onClick={handleShare}
                  className="px-6 py-3 border-2 border-white bg-white/90 backdrop-blur-sm text-deep-forest/60 font-sans font-bold text-[10px] uppercase tracking-widest rounded-full shadow-lg hover:border-foudre-pink hover:text-foudre-pink transition-all flex items-center gap-2"
                >
                  {isCopying ? <Check className="w-3 h-3 text-green-500" /> : <Share2 className="w-3 h-3" />}
                  {isCopying ? "已複製連結" : "分享連結"}
                </button>
                <button 
                  onClick={handleLogout}
                  className="px-6 py-3 border-2 border-white bg-white/90 backdrop-blur-sm text-deep-forest/60 font-sans font-bold text-[10px] uppercase tracking-widest rounded-full shadow-lg hover:border-foudre-pink hover:text-foudre-pink transition-all flex items-center gap-2"
                >
                  <LogOut className="w-3 h-3" />
                  登出
                </button>
                <button 
                  onClick={() => {
                    setIsAdding(true);
                    setShowActions(false);
                  }}
                  className="px-6 py-4 bg-foudre-pink text-pale-canvas font-sans font-bold text-[10px] uppercase tracking-widest rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  新增項目
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          <button 
            onClick={() => setShowActions(!showActions)}
            className={cn(
              "w-14 h-14 flex items-center justify-center rounded-full shadow-2xl transition-all",
              showActions 
                ? "bg-deep-forest text-white rotate-90" 
                : "bg-foudre-pink text-white hover:scale-110"
            )}
          >
            {showActions ? <X className="w-5 h-5" /> : <MoreHorizontal className="w-5 h-5" />}
          </button>
        </div>
      )}

      <div className="bg-white border-2 border-deep-forest/5 p-6 md:p-10 mb-8 mt-12 relative overflow-hidden rounded-[20px]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-foudre-pink opacity-5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center justify-between gap-4 relative z-10 mb-8">
          <div className="flex flex-col">
            <span className="text-[8px] font-sans font-black tracking-[0.4em] uppercase text-foudre-pink mb-1">Collection</span>
            <h2 className="display-heading text-3xl md:text-4xl text-deep-forest">
              購物清單 {isReadOnly && "（分享）"}
            </h2>
            {isReadOnly && (
              <div className="flex flex-col gap-4 mt-2">
                <p className="text-[10px] text-deep-forest/40 uppercase tracking-widest">
                  正在查看由他人分享的清單
                </p>
                <button
                  onClick={handleCopyToMyList}
                  disabled={isSaving}
                  className="btn-primary px-6 py-2 text-[10px] self-start flex items-center gap-2 shadow-sm"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      正在儲存...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" />
                      儲存到我的清單
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <div className="border-t border-deep-forest/10 pt-6 flex flex-wrap gap-2 relative z-10">
          {['All', ...SHOPPING_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={cn(
                "px-6 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold transition-all border",
                activeCategory === cat 
                  ? "bg-foudre-pink border-foudre-pink text-pale-canvas shadow-lg" 
                  : "bg-white border-deep-forest/10 text-deep-forest/40 hover:border-deep-forest/20 hover:text-deep-forest"
              )}
            >
              {cat === 'All' ? '全部' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Adding Modal */}
      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center px-4 bg-deep-forest/90 backdrop-blur-sm"
          >
            <div className="bg-pale-canvas p-12 w-full max-w-xl relative overflow-y-auto max-h-[90vh] shadow-2xl rounded-[20px]">
              <button 
                onClick={() => setIsAdding(false)}
                className="absolute top-10 right-10 text-[10px] uppercase font-bold tracking-widest text-deep-forest/30 hover:text-deep-forest transition-all"
              >
                關閉
              </button>
              
              <h3 className="display-heading text-4xl mb-12 border-b border-deep-forest/10 pb-6">新筆記</h3>
              
              <div className="space-y-12">
                {/* Image Upload */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-video border-2 border-dashed border-deep-forest/10 bg-white/50 flex flex-col items-center justify-center cursor-pointer hover:bg-white transition-all group overflow-hidden rounded-[10px]"
                >
                  {newItem.image ? (
                    <img src={newItem.image} className="w-full h-full object-cover grayscale" />
                  ) : (
                    <div className="flex flex-col items-center">
                      <Camera className="w-8 h-8 text-deep-forest/10 mb-4" />
                      <span className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-deep-forest/20">上傳相片</span>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-deep-forest/40">名稱</label>
                  <input 
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    placeholder="輸入商品名稱..."
                    className="w-full p-4 border-b border-deep-forest/20 focus:border-foudre-pink font-sans text-sm focus:outline-none transition-colors bg-transparent placeholder:italic text-deep-forest"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-deep-forest/40">類別</label>
                  <select 
                    value={newItem.category}
                    onChange={(e) => setNewItem({...newItem, category: e.target.value as Category})}
                    className="w-full p-4 border-b border-deep-forest/20 focus:border-foudre-pink font-serif font-black uppercase tracking-tight text-sm focus:outline-none transition-colors bg-transparent appearance-none cursor-pointer text-deep-forest"
                  >
                    {SHOPPING_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-deep-forest/40">地點</label>
                  <input 
                    type="text"
                    value={newItem.location}
                    onChange={(e) => setNewItem({...newItem, location: e.target.value})}
                    placeholder="輸入購買地點..."
                    className="w-full p-4 border-b border-deep-forest/20 focus:border-foudre-pink font-sans text-sm focus:outline-none transition-colors bg-transparent placeholder:italic text-deep-forest"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-deep-forest/40">說明</label>
                  <textarea 
                    value={newItem.description}
                    onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                    placeholder="輸入商品說明或筆記..."
                    className="w-full p-4 border-b border-deep-forest/20 focus:border-foudre-pink font-sans text-sm focus:outline-none transition-colors bg-transparent placeholder:italic text-deep-forest min-h-[100px] resize-none"
                  />
                </div>

                <button 
                  onClick={handleAddItem}
                  disabled={isSubmitting || !newItem.name}
                  className={cn(
                    "btn-primary w-full py-5 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed",
                    isSubmitting && "flex items-center justify-center gap-2"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      正在新增...
                    </>
                  ) : "確認新增"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-12 md:gap-y-16">
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col group"
            >
              <div className="aspect-[4/5] bg-white border border-deep-forest/5 p-4 relative overflow-hidden rounded-[20px]">
                {!isReadOnly && (
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-full bg-white/80 border border-deep-forest/5 text-deep-forest/40 opacity-0 group-hover:opacity-100 transition-all shadow-sm z-10 hover:text-foudre-pink"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                
                <div className="w-full h-full bg-pale-canvas/50 overflow-hidden relative rounded-[10px]">
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 cursor-zoom-in" 
                      onClick={() => setSelectedImage(item.imageUrl!)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center opacity-10">
                       <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-deep-forest">No Visual</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col gap-4 py-6 px-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge-pink !bg-ash-whisper !text-foudre-pink">
                    {item.category}
                  </span>
                  {item.location && (
                    <span className="text-[10px] font-sans font-bold text-deep-forest/40 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {item.location}
                    </span>
                  )}
                </div>
                
                <h4 className="display-heading text-[18px] text-deep-forest">{item.name}</h4>
                
                {item.description && (
                  <p className="text-[13px] text-deep-forest/60 leading-relaxed italic">
                    {item.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-64 text-center">
          <Search className="w-12 h-12 text-deep-forest/5 mb-8" />
          <h3 className="display-heading text-4xl text-deep-forest/10 mb-2">清單尚無項目</h3>
          <p className="font-sans text-[10px] text-deep-forest/40 uppercase tracking-[0.4em]">開始記錄你的購物清單</p>
        </div>
      )}

      {/* Image Modal (Pop-up) */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[300] bg-deep-forest/80 backdrop-blur-md flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
          >
            <button
              className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-8 h-8" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage}
              alt="Full size view"
              className="max-w-full max-h-full object-contain shadow-2xl rounded-[10px]"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
