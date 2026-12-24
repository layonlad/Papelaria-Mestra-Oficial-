import React, { useState } from 'react';
import { Edit2, RefreshCw, Trash2, Eye, FileText, Check, Scissors } from 'lucide-react';
import { CollectionItem, CollectionIdentity } from '../../types/geracaoAutomatica';

interface ItemCardProps {
  item: CollectionItem;
  identity: CollectionIdentity;
  childName: string;
  childAge: string;
  onEdit: (item: CollectionItem) => void;
  onRegenerate: (item: CollectionItem) => void;
  onDelete: (itemId: string) => void;
  onView3D: (item: CollectionItem) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  identity,
  childName,
  childAge,
  onEdit,
  onRegenerate,
  onDelete,
  onView3D,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const palette = item.customColors || identity.palette || ['#F472B6', '#C084FC', '#FDE047', '#A7F3D0', '#E0E7FF'];
  const bg = palette[0] || '#F472B6';
  const secondary = palette[1] || '#C084FC';
  const accent = palette[2] || '#FDE047';

  const phraseToShow = item.customText || item.customPhrase || identity.phrases.thanks;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-stone-900 border border-stone-800 hover:border-amber-500/50 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between shadow-lg relative group"
    >
      {/* Top Badge & Actions */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-stone-800 text-amber-300 border border-stone-700">
            {item.category}
          </span>
          <span className="text-[10px] text-stone-500">{item.dimensionsMm}</span>
        </div>

        {/* Quick Item Controls */}
        <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition">
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 hover:bg-stone-800 text-stone-400 hover:text-amber-300 rounded-lg transition"
            title="Editar texto, cores e frases"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onRegenerate(item)}
            className="p-1.5 hover:bg-stone-800 text-stone-400 hover:text-amber-300 rounded-lg transition"
            title="Regenerar arte deste item com IA"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onView3D(item)}
            className="p-1.5 hover:bg-stone-800 text-stone-400 hover:text-sky-300 rounded-lg transition"
            title="Ver simulação da faca/3D"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-1.5 hover:bg-red-500/20 text-stone-400 hover:text-red-400 rounded-lg transition"
            title="Remover da coleção"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Visual Canvas Mockup of Item */}
      <div className="relative w-full h-48 bg-stone-950 rounded-xl overflow-hidden border border-stone-800 flex items-center justify-center p-3 mb-3 select-none">
        {/* Registration Marks Indicator (Silhouette Tipo 1) */}
        <div className="absolute top-2 left-2 w-3 h-3 bg-stone-100 border border-stone-900" title="Marca de Registro Silhouette Tipo 1" />
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-stone-100" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-stone-100" />

        {/* Simulated 2D Dieline Pattern Canvas */}
        <svg viewBox="0 0 300 200" className="w-full h-full drop-shadow-md">
          <defs>
            <linearGradient id={`grad-${item.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={bg} stopOpacity="0.8" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0.8" />
            </linearGradient>
            <pattern id={`pat-${item.id}`} width="30" height="30" patternUnits="userSpaceOnUse">
              <circle cx="15" cy="15" r="3" fill="#FFFFFF" opacity="0.25" />
              <polygon points="5,5 8,10 2,10" fill={accent} opacity="0.3" />
            </pattern>
          </defs>

          {/* Background fill */}
          <rect x="20" y="20" width="260" height="160" rx="12" fill={`url(#grad-${item.id})`} stroke="#EF4444" strokeWidth="2" />
          <rect x="20" y="20" width="260" height="160" rx="12" fill={`url(#pat-${item.id})`} />

          {/* Crease fold lines (vincos em azul) */}
          <line x1="85" y1="20" x2="85" y2="180" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="150" y1="20" x2="150" y2="180" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="215" y1="20" x2="215" y2="180" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="20" y1="60" x2="280" y2="60" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="20" y1="140" x2="280" y2="140" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />

          {/* Center Decorative Emblem */}
          <circle cx="150" cy="100" r="36" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
          <circle cx="150" cy="100" r="32" fill="none" stroke={secondary} strokeWidth="1" strokeDasharray="3 2" />

          {/* Text rendering on mockup */}
          <text x="150" y="93" fill="#1C1917" fontFamily="serif" fontSize="13" fontWeight="bold" textAnchor="middle">
            {childName || 'Júlia'}
          </text>
          <text x="150" y="108" fill={secondary} fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle">
            {childAge || '5 anos'}
          </text>
        </svg>

        {/* Floating Paper Recommendation Tag */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-stone-900/90 border border-stone-800 rounded text-[9px] text-stone-300">
          ✂️ {item.recommendedPaper}
        </div>
      </div>

      {/* Item Title & Description */}
      <div>
        <h3 className="font-serif font-bold text-stone-100 text-sm leading-snug">{item.name}</h3>
        <p className="text-stone-400 text-xs mt-1 line-clamp-2">{item.description}</p>
        <div className="mt-2 pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px] text-amber-400">
          <span className="italic truncate max-w-[200px]">"{phraseToShow}"</span>
          <span className="text-[10px] text-stone-500 font-mono">Dieline Ready</span>
        </div>
      </div>
    </div>
  );
};
