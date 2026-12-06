'use client';
import { useState } from 'react';
import BudgetSection from './BudgetSection';
import PlanPage from '@/features/plan/PlanPage';
import { CONFIG_KEY } from './todoConstants';
import { WizardModal } from './components/WizardModal';
import { TabBar, ConfigSummary } from './components/TodoWidgets';
import { TodoList } from './components/TodoList';
import { PackingList } from './components/PackingList';
import { SouvenirList } from './components/SouvenirList';
import { AIChatPopup } from './components/AIChatPopup';
import { ProposalScreen } from './components/ProposalScreen';
import { NoConfigState } from './components/NoConfigState';

export default function TodoPage() {
  const [activeTab, setActiveTab] = useState('todo');
  const [config, setConfig] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); }
    catch { return null; }
  });
  const [showWizard, setShowWizard] = useState(true);
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposals, setProposals] = useState(null);

  const handleWizardComplete = async (wizInputs) => {
    const cfg = {
      groupType:  wizInputs.groupType,
      groupSize:  wizInputs.groupSize,
      parks:      wizInputs.parks,
      region:     wizInputs.region,
      tripType:   wizInputs.tripType,
      visitDate:  wizInputs.visitDate,
      visitStart: wizInputs.visitStart,
      visitEnd:   wizInputs.visitEnd,
      purpose:    wizInputs.purpose,
      pace:       wizInputs.pace,
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    setConfig(cfg);
    setShowWizard(false);
    setProposals(null);
    setProposalLoading(true);
    try {
      const res = await fetch('/api/prep/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'plan', ...cfg }),
      });
      const data = await res.json();
      if (!data.error) setProposals(data);
    } catch {}
    finally { setProposalLoading(false); }
  };

  const handleEdit = () => { setShowWizard(true); setProposals(null); };

  const primaryPark = config?.parks?.[0] || null;

  return (
    <div style={{ width: '100%' }}>
      {showWizard && (
        <WizardModal
          onComplete={handleWizardComplete}
          onClose={() => setShowWizard(false)}
          existingConfig={config}
        />
      )}

      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text)' }}>
          🗂️ 事前準備
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.93rem', margin: 0 }}>
          ToDo・持ち物・お土産・予算をまとめて管理
        </p>
      </div>

      {!config ? (
        <NoConfigState onStart={() => setShowWizard(true)} />
      ) : proposalLoading ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>🤖</div>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>AIがプランを生成中...</div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>旅行情報を基に各タブの提案を作成しています</div>
        </div>
      ) : proposals ? (
        <ProposalScreen
          proposals={proposals}
          config={config}
          onFinish={() => setProposals(null)}
        />
      ) : (
        <>
          <TabBar active={activeTab} onChange={setActiveTab} />

          <div style={{ marginTop: '1.25rem' }}>
            {activeTab === 'todo' && (
              <TodoList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'packing' && (
              <PackingList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'souvenir' && (
              <SouvenirList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'budget' && (
              <>
                <ConfigSummary config={config} onEdit={handleEdit} />
                <BudgetSection park={primaryPark} groupSize={config.groupSize} />
              </>
            )}
            {activeTab === 'plan' && (
              <div style={{ margin: '0 -4px' }}>
                <PlanPage prepConfig={config} />
              </div>
            )}
          </div>
        </>
      )}

      <AIChatPopup config={config} />
    </div>
  );
}
