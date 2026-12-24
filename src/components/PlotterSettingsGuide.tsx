import React from 'react';
import { PLOTTER_SETTINGS } from '../data/dielineTemplates';
import { Scissors, FileText, CheckCircle2, AlertTriangle, Layers, Info, X } from 'lucide-react';

interface PlotterSettingsGuideProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const PlotterSettingsGuide: React.FC<PlotterSettingsGuideProps> = ({ isOpen, onClose }) => {
  if (isOpen === false) return null;

  const content = (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 max-h-[90vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Scissors size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Guia Prático de Recorte & Gramaturas de Papel</h2>
            <p className="text-xs text-slate-400">
              Tabela de configuração para plotters Silhouette (Cameo/Portrait) e Cricut por tipo de papel.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Plotter Settings Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
              <th className="p-3 font-bold">Papel & Gramatura</th>
              <th className="p-3 font-bold text-indigo-400">Silhouette (Lâmina / Força / Vel.)</th>
              <th className="p-3 font-bold text-emerald-400">Cricut (Lâmina & Pressão)</th>
              <th className="p-3 font-bold text-slate-300">Dica de Dobra & Montagem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {PLOTTER_SETTINGS.map((item, index) => (
              <tr key={index} className="hover:bg-slate-900/50 transition">
                <td className="p-3">
                  <div className="font-bold text-white">{item.paperType}</div>
                  <div className="text-[11px] text-emerald-400 font-mono">{item.grammage}</div>
                </td>

                <td className="p-3">
                  <div className="space-y-0.5">
                    <div>Lâmina: <span className="font-bold text-white">{item.silhouetteBlade}</span></div>
                    <div>Força: <span className="font-bold text-white">{item.silhouetteForce}</span> • Vel: <span className="font-bold text-white">{item.silhouetteSpeed}</span></div>
                    <div className="text-[10px] text-slate-500">{item.silhouettePasses} Passada(s)</div>
                  </div>
                </td>

                <td className="p-3">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-white">{item.cricutBlade}</div>
                    <div className="text-emerald-300 font-mono">{item.cricutPressure}</div>
                  </div>
                </td>

                <td className="p-3 text-slate-400 text-[11px] leading-relaxed max-w-xs">
                  {item.tips}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Technical Best Practices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <CheckCircle2 size={16} />
            Sangria Mínima (+3mm)
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Estenda a arte visual 3mm além de todas as linhas de corte contínuas (vermelhas). Isso garante que pequenas variações de tração da plotter não deixem filetes brancos no acabamento.
          </p>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <AlertTriangle size={16} />
            Margem de Segurança (-5mm)
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Mantenha nomes, idades, logos e textos vitais pelo menos 5mm afastados de vincos e linhas de corte para evitar que o texto fique escondido na dobra.
          </p>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-bold">
            <Layers size={16} />
            Aba de Cola sem Tinta
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            A aba de cola deve permanecer totalmente sem impressão de tinta (cor branca de papel puro). Tinta de jato ou laser dificulta a penetração da cola de silicone ou PVA.
          </p>
        </div>
      </div>
    </div>
  );

  if (isOpen) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
