class ControlsPanel extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .panel {
                    background: rgba(30, 41, 59, 0.5);
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(99, 102, 241, 0.1);
                }
                .key {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    min-width: 24px;
                    padding: 2px 6px;
                    background: rgba(71, 85, 105, 0.8);
                    border-radius: 4px;
                    font-family: 'JetBrains Mono', monospace;
                    font-size: 0.75rem;
                    color: #e2e8f0;
                    border: 1px solid rgba(148, 163, 184, 0.2);
                    box-shadow: 0 2px 0 rgba(0,0,0,0.2);
                }
                .control-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    border-bottom: 1px solid rgba(148, 163, 184, 0.1);
                }
                .control-row:last-child {
                    border-bottom: none;
                }
                .control-label {
                    color: #94a3b8;
                    font-size: 0.875rem;
                }
            </style>
            <div class="panel rounded-2xl p-5">
                <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary-400"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    Controls
                </h3>
                
                <div class="control-row">
                    <span class="control-label">Move</span>
                    <div class="flex gap-1">
                        <span class="key">←</span>
                        <span class="key">→</span>
                    </div>
                </div>
                
                <div class="control-row">
                    <span class="control-label">Rotate</span>
                    <span class="key">↑</span>
                </div>
                
                <div class="control-row">
                    <span class="control-label">Soft Drop</span>
                    <span class="key">↓</span>
                </div>
                
                <div class="control-row">
                    <span class="control-label">Hard Drop</span>
                    <span class="key">Space</span>
                </div>
                
                <div class="control-row">
                    <span class="control-label">Hold</span>
                    <span class="key">C</span>
                </div>
                
                <div class="control-row">
                    <span class="control-label">Pause</span>
                    <span class="key">P</span>
                </div>
            </div>
        `;
    }
}

customElements.define('controls-panel', ControlsPanel);