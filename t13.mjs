const mk = (t) => ({ tag: t, children: [], set textContent(v) { this._t = String(v); }, get textContent() { return this._t ?? this.children.map(c => c.textContent).join(''); }, append(...c) { this.children.push(...c); }, setAttribute() {} });
globalThis.document = { createElement: mk };
const { createStudentView } = await import('./student/extension.mjs');
const v = createStudentView();
const ok = { status: 'ok', mode: 'connected', data: { user: { id: 'u1', label: '홍길동' }, device: { id: 'd1', label: 'PC-1', status: 'noncompliant' }, session: { id: 's1', status: 'revoked' } } };
console.log(v.renderIdentity({ me: ok, devices: { status: 'ok', data: [] }, sessions: { status: 'ok', data: [] } }).textContent);
console.log(v.renderIdentity({ me: { status: 'error', mode: 'disconnected', error: { message: '서버 응답 없음' } }, devices: ok, sessions: ok }).textContent);
console.log(v.renderIdentity({ me: { status: 'loading', mode: 'demo' }, devices: ok, sessions: ok }).textContent);
console.log(typeof v.renderDecision());
