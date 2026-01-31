class StatsPanel extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .stat-card {
                    background: rgba(30, 41, 59, 0.5);
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(99, 102, 241, 0.1);
                    transition: all 0.3s ease;
                }
                .stat-card:hover {
                    border-color: rgba(99, 102, 241, 0.3);
                    transform: translateY(-2px);
                }
                .stat-value {
                    font-family: 'JetBrains Mono', monospace;
                    background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .label {
                    color: #64748b;
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
            </style>
            <div class="space-y-4">
                <div class="stat-card rounded-xl p-4">
                    <div class="label mb-1">Score</div>
                    <div id="scoreValue" class="stat-value text-2xl font-bold" data-value="0">0</div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="stat-card rounded-xl p-4">
                        <div class="label mb-1">Level</div>
                        <div id="levelValue" class="stat-value text-xl font-bold text-primary-400" data-value="1">1</div>
                    </div>
                    
                    <div class="stat-card rounded-xl p-4">
                        <div class="label mb-1">Lines</div>
                        <div id="linesValue" class="stat-value text-xl font-bold text-secondary-400" data-value="0">0</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    static get observedAttributes() {
        return ['score', 'level', 'lines'];
    }
    
    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            const el = this.shadowRoot.getElementById(name + 'Value');
            if (el) el.textContent = newValue;
        }
    }
}

customElements.define('stats-panel', StatsPanel);