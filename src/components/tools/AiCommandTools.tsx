import React, { useState } from 'react';
import { FileText, Film, Gamepad2, Globe, Layers, Microscope, Radar } from 'lucide-react';
import { DeepResearchTool } from './DeepResearchTool';
import { DocAnalyzerTool } from './DocAnalyzerTool';
import { EditableLayersTool } from './EditableLayersTool';
import { GenieWorldTool } from './GenieWorldTool';
import { SearchGroundTool } from './SearchGroundTool';
import { SemanticMatchTool } from './SemanticMatchTool';
import { VideoAnimateTool } from './VideoAnimateTool';

type ToolTabId = 'layers' | 'genie' | 'docs' | 'research' | 'search_match' | 'video' | 'google_search';

const TABS: Array<{ id: ToolTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'layers', label: 'EDITABLE LAYERS', icon: Layers },
  { id: 'genie', label: 'PLAYABLE WORLDS', icon: Gamepad2 },
  { id: 'docs', label: 'ANALYZE DOCS', icon: FileText },
  { id: 'research', label: 'DEEP RESEARCH', icon: Microscope },
  { id: 'search_match', label: 'SMART MATCH', icon: Radar },
  { id: 'video', label: 'IMAGE TO VIDEO', icon: Film },
  { id: 'google_search', label: 'GOOGLE SEARCH', icon: Globe },
];

export const AiCommandTools: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTabId>('layers');

  return (
    <div className="w-full h-full bg-[#090c10] text-[#d6e3eb] flex flex-col p-2 gap-2 min-h-0">
      <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto hud-scroll pb-1 border-b border-[#16202a]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1.5 text-[10px] font-mono-hud font-semibold tracking-wider border flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017]'
                  : 'bg-[#0b1016] border-[#1d2e3d] text-[#8aa4b8] hover:border-[#76d4eb] hover:text-[#d6e3eb]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0">
        {activeTab === 'layers' && <EditableLayersTool />}
        {activeTab === 'genie' && <GenieWorldTool />}
        {activeTab === 'docs' && <DocAnalyzerTool />}
        {activeTab === 'research' && <DeepResearchTool />}
        {activeTab === 'search_match' && <SemanticMatchTool />}
        {activeTab === 'video' && <VideoAnimateTool />}
        {activeTab === 'google_search' && <SearchGroundTool />}
      </div>
    </div>
  );
};
