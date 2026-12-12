// views/import.js — 第一步 · 导入经验（资料桌）
// 自由输入入口为开发保留（state.importMode），不在 Demo 主路径暴露。
import { getScenario } from '../scenarios/index.js';
import { icon } from '../ui.js';

export function renderImport(state, analysis) {
  const sc = getScenario(state.scenarioId);
  const total = sc.mats.length;
  const count = state.selected.size;
  const canAnalyze = count > 0;
  const hint = count > 0 ? `已选择 ${count} / ${total} 份材料` : '至少保留一份材料才能开始分析';

  const renderMaterial = m => `
            <article role="button" tabindex="0" aria-pressed="${state.selected.has(m.id)}" class="material ${state.selected.has(m.id) ? 'sel' : ''}" data-action="toggle-material" data-id="${m.id}">
              <span class="m-check">${icon('check')}</span>
              <div class="m-body">
                <div class="m-meta">
                  <span class="m-type">${m.tag}${m.commercial ? ' · 可能含商业合作' : ''}</span>
                  <span class="m-time">${m.time}</span>
                </div>
                <h3 class="m-title">${m.title}</h3>
                <p class="m-summary">${m.summary}</p>
                <p class="m-traits">${m.traits.join(' · ')}</p>
              </div>
            </article>`;
  const pair = sc.id==='vacuum'?sc.mats.filter(m=>['v1','v5'].includes(m.id)):[];
  const rest = sc.mats.filter(m=>!pair.includes(m));
  const lost = sc.brief.disagreements.filter(d=>!analysis.disagreements.some(kept=>kept.text===d.text));
  const lostAgreement = sc.brief.consensus.filter(c=>!analysis.consensus.some(kept=>kept.text===c.text));
  const removed = sc.mats.filter(m=>!state.selected.has(m.id));
  const affected = sc.plans.filter(p=>[...p.evidence.supporting,...p.evidence.opposing].some(item=>removed.some(m=>item.refs?.includes(m.id))));
  return `
  <section class="view import">
    <div class="wrap">
      <div class="page-head">
        <p class="kicker">第一步 · 导入经验 · ${sc.shortName}</p>
        <h2>这次决策的全部材料</h2>
        <p class="page-sub">${total} 份演示用模拟资料 · 点击卡片可取消选择，取消后不参与分析</p>
      </div>
      <div class="import-layout">
        <div class="materials">
          <div class="materials-bar">
            <span class="materials-count">经验材料 <b>${count}</b> / ${total}</span>
            <span class="materials-tools">
              <button class="link-btn" data-action="select-all">全选</button><i>·</i>
              <button class="link-btn" data-action="select-none">清空</button>
            </span>
          </div>
          ${count === 0 ? `
          <div class="empty-state">
            ${icon('doc')}
            <p>已取消全部材料。<br>至少保留一份，才能开始分析。</p>
          </div>` : ''}
          <div class="material-list">
            ${pair.length?'<h3 class="pair-title">少清理滚刷，还是少花近千元？</h3>':''}
            ${pair.map(renderMaterial).join('')}
          </div>
          ${pair.length?'<details class="extra-sources"><summary>其余 '+rest.length+' 份经验 · 已选 '+rest.filter(m=>state.selected.has(m.id)).length+'</summary>':''}
          <div class="material-list">${rest.map(renderMaterial).join('')}</div>
          ${pair.length?'</details>':''}
        </div>

        <aside class="goal-panel">
          <div class="selection-impact" aria-live="polite">
            <strong>${analysis.consensus.length} 条共识 · ${analysis.disagreements.length} 处分歧</strong>
            ${removed.length?'<p>已排除 '+removed.length+' 份材料。'+(affected.length?'需复核的方案 · '+affected.map(p=>p.name).join(' / '):'')+'</p>':''}
            ${lost.length || lostAgreement.length?'<p>以下判断缺少原有支持，已从分析中移除</p><ul>'+[...lost,...lostAgreement].map(item=>'<li>'+item.text+'</li>').join('')+'</ul>':'<p>取消勾选一条经验，可查看哪些判断会失去依据。</p>'}
          </div>
          <div class="goal-card">
            <p class="panel-kicker">本次决策目标</p>
            <p class="goal-text">${sc.goalHtml}</p>
          </div>
          <button class="btn btn-primary btn-block" data-action="analyze" ${canAnalyze ? '' : 'disabled'}>开始分析</button>
          <p class="analyze-hint ${canAnalyze ? '' : 'warn'}" id="analyze-hint">${hint}</p>
          <button class="back-link" data-action="back">${icon('arrow', 'flip')} 返回首页</button>
        </aside>
      </div>
    </div>
  </section>`;
}
