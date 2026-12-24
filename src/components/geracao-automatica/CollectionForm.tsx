import React, { useState } from 'react';
import { Sparkles, Upload, X, HelpCircle, Palette, Calendar, User, Heart, Image as ImageIcon, Zap, CheckCircle2 } from 'lucide-react';
import { CollectionFormData, StyleOption } from '../../types/geracaoAutomatica';

interface CollectionFormProps {
  onSubmit: (formData: CollectionFormData) => void;
  isGenerating: boolean;
}

const STYLE_OPTIONS: { id: StyleOption; name: string; desc: string; color: string }[] = [
  { id: 'Delicado', name: 'Delicado', desc: 'Tons suaves, rendas e linhas finas', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  { id: 'Luxo', name: 'Luxo', desc: 'Dourado, acrílico e apliques 3D', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { id: 'Aquarela', name: 'Aquarela', desc: 'Pintura suave com textura de papel', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
  { id: '3D', name: 'Render 3D', desc: 'Personagens tridimensionais fofos', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { id: 'Cute', name: 'Cute / Kawaii', desc: 'Traços redondos e bochechas coradas', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  { id: 'Minimalista', name: 'Minimalista', desc: 'Clean, pouca informação e elegante', color: 'bg-stone-500/20 text-stone-300 border-stone-500/30' },
  { id: 'Fofo', name: 'Fofo Infantil', desc: 'Aconchegante com tons pastéis', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { id: 'Premium', name: 'Premium / VIP', desc: 'Monogramas e acabamento nobre', color: 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30' },
  { id: 'Cartoon', name: 'Cartoon / HQ', desc: 'Cores vibrantes e contornos marcados', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  { id: 'Realista', name: 'Realista', desc: 'Texturas detalhadas e iluminação de estúdio', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
];

const PRESET_EXAMPLES = [
  {
    label: '🌺 Stitch Tropical (Júlia - 5 anos)',
    childName: 'Júlia',
    childAge: '5 anos',
    theme: 'Stitch Tropical',
    colors: 'Rosa Chiclete, Lilás Pastel e Dourado',
    style: 'Delicado' as StyleOption,
    description: 'Festa da Júlia, 5 anos, tema Stitch, rosa e lilás, estilo delicado, muitas flores e elementos tropicais aquarelados com brilhos dourados.'
  },
  {
    label: '🦁 Safari Baby (Lucas - 1 ano)',
    childName: 'Lucas',
    childAge: '1 ano',
    theme: 'Safari Baby',
    colors: 'Verde Sálvia, Bege e Dourado',
    style: 'Aquarela' as StyleOption,
    description: 'Aniversário de 1 aninho do Lucas! Tema Safari Baby aquarelado com leãozinho fofo, girafa e folhagens tropicais delicadas.'
  },
  {
    label: '🧜‍♀️ Sereia Encantada (Sofia - 7 anos)',
    childName: 'Sofia',
    childAge: '7 anos',
    theme: 'Sereia Encantada',
    colors: 'Lilás, Turquesa Pastel e Ouro Rosa',
    style: 'Luxo' as StyleOption,
    description: 'Festa da Sofia, 7 anos, Sereia Encantada com pérolas, conchas em relevo 3D e escamas brilhantes.'
  }
];

export const CollectionForm: React.FC<CollectionFormProps> = ({ onSubmit, isGenerating }) => {
  const [childName, setChildName] = useState('Júlia');
  const [childAge, setChildAge] = useState('5 anos');
  const [theme, setTheme] = useState('Stitch Tropical');
  const [partyDate, setPartyDate] = useState('15/10/2026');
  const [colors, setColors] = useState('Rosa Chiclete, Lilás e Dourado');
  const [sex, setSex] = useState('Feminino');
  const [style, setStyle] = useState<StyleOption>('Delicado');
  const [description, setDescription] = useState(
    'Festa da Júlia, 5 anos, tema Stitch, rosa e lilás, estilo delicado, muitas flores e elementos tropicais com detalhes dourados.'
  );
  const [includeEncadernacao, setIncludeEncadernacao] = useState(true);
  const [referenceImages, setReferenceImages] = useState<string[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setReferenceImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setReferenceImages((prev) => prev.filter((_, i) => i !== index));
  };

  const applyPreset = (preset: typeof PRESET_EXAMPLES[0]) => {
    setChildName(preset.childName);
    setChildAge(preset.childAge);
    setTheme(preset.theme);
    setColors(preset.colors);
    setStyle(preset.style);
    setDescription(preset.description);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      childName,
      childAge,
      theme,
      partyDate,
      colors,
      sex,
      style,
      description,
      includeEncadernacao,
      referenceImages,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8">
      {/* Form Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-800 pb-6 gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Designer IA Instantâneo • 50+ Moldes com Faca e Arte</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-100">
            Criar Coleção Completa de Festas
          </h2>
          <p className="text-stone-400 text-sm mt-1">
            Preencha os dados e a IA gerará toda a papelaria, topos, adesivos e moldes prontos para corte em 2 minutos.
          </p>
        </div>

        {/* Preset Quick Fill */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-400">Exemplos Prontos:</span>
          {PRESET_EXAMPLES.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(p)}
              className="text-xs px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-amber-500/20 hover:text-amber-300 border border-stone-700 hover:border-amber-500/40 text-stone-300 transition cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Main Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Child Name */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
            Nome da Criança <span className="text-amber-400">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Ex: Júlia, Lucas, Maria Clara"
              className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
            />
          </div>
        </div>

        {/* Child Age */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
            Idade <span className="text-amber-400">*</span>
          </label>
          <input
            type="text"
            required
            value={childAge}
            onChange={(e) => setChildAge(e.target.value)}
            placeholder="Ex: 5 anos, 1 aninho, 15 anos"
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
          />
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
            Tema da Festa <span className="text-amber-400">*</span>
          </label>
          <input
            type="text"
            required
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="Ex: Stitch, Safari, Sereia, Wandinha"
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
          />
        </div>

        {/* Predominant Colors */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
            Cores Predominantes <span className="text-amber-400">*</span>
          </label>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input
                type="text"
                required
                value={colors}
                onChange={(e) => setColors(e.target.value)}
                placeholder="Ex: Rosa, Lilás e Dourado"
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* Party Date (Optional) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-400">
            Data da Festa <span className="text-stone-600">(Opcional)</span>
          </label>
          <input
            type="text"
            value={partyDate}
            onChange={(e) => setPartyDate(e.target.value)}
            placeholder="Ex: 15/10/2026"
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
          />
        </div>

        {/* Sex (Optional) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-400">
            Gênero / Estilo <span className="text-stone-600">(Opcional)</span>
          </label>
          <select
            value={sex}
            onChange={(e) => setSex(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none transition"
          >
            <option value="Feminino">Feminino</option>
            <option value="Masculino">Masculino</option>
            <option value="Neutro">Unissex / Neutro</option>
          </select>
        </div>
      </div>

      {/* Art Style Selection Grid */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
          Estilo Artístico Desejado <span className="text-amber-400">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {STYLE_OPTIONS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStyle(st.id)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                style === st.id
                  ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50 shadow-md shadow-amber-500/10'
                  : 'bg-stone-950 border-stone-800 hover:border-stone-700 text-stone-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-100">{st.name}</span>
                {style === st.id && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
              </div>
              <p className="text-[10px] text-stone-400 mt-1 line-clamp-2">{st.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Free Description Field */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
          Descrição Detalhada dos Seus Desejos <span className="text-stone-500">(Livre)</span>
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Escreva livremente qualquer detalhe que a IA deva levar em conta (ex: muitas flores, fundo pastel, estampa com arabescos, frase personalizada para as avós, etc)..."
          className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-2xl p-4 text-stone-100 placeholder-stone-600 text-sm focus:outline-none transition"
        />
      </div>

      {/* Attach Reference Uploads */}
      <div className="space-y-3 border-t border-stone-800 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-300">
              Anexar Referências / Fotos do Aniversariante
            </label>
            <p className="text-xs text-stone-500 mt-0.5">
              Anexe foto da criança, inspiração de paleta, convite existente ou logo do tema.
            </p>
          </div>
          <label className="flex items-center space-x-2 px-4 py-2 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-bold rounded-xl cursor-pointer transition">
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Anexar Imagens</span>
            <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {referenceImages.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {referenceImages.map((img, index) => (
              <div key={index} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-stone-700 bg-stone-950">
                <img src={img} alt={`Referência ${index}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 p-1 bg-stone-900/80 hover:bg-red-600 text-white rounded-full transition"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkbox Options */}
      <div className="flex items-center space-x-3 bg-stone-950/80 border border-stone-800 p-4 rounded-2xl">
        <input
          type="checkbox"
          id="inc-enc"
          checked={includeEncadernacao}
          onChange={(e) => setIncludeEncadernacao(e.target.value === 'true' || e.target.checked)}
          className="w-4 h-4 rounded border-stone-700 text-amber-500 focus:ring-amber-400 bg-stone-900 cursor-pointer"
        />
        <label htmlFor="inc-enc" className="text-xs text-stone-300 cursor-pointer select-none">
          Incluir itens de <strong className="text-amber-300">Encadernação & Memórias</strong> (Caderno de Recados, Planner Infantil, Agenda e Livro de Colorir do Tema)
        </label>
      </div>

      {/* Main Submit Action */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isGenerating}
          className={`w-full py-5 px-8 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center space-x-3 shadow-xl transition-all cursor-pointer ${
            isGenerating
              ? 'bg-amber-500/50 text-stone-900 cursor-wait'
              : 'bg-gradient-to-r from-amber-500 via-amber-400 to-rose-400 hover:from-amber-400 hover:to-rose-300 text-stone-950 shadow-amber-500/20 hover:scale-[1.01]'
          }`}
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-6 h-6 animate-spin text-stone-950" />
              <span>Sintetizando Identidade Visual & Gerando 50+ Moldes...</span>
            </>
          ) : (
            <>
              <Zap className="w-6 h-6 fill-current text-stone-950" />
              <span>Gerar Coleção Completa por IA</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
