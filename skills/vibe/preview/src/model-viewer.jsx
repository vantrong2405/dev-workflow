import { useEffect, useId, useRef } from 'react';
import { Maximize2, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { bindModelViewer } from './fx/model-viewer.js';
import { Img } from './pic.jsx';
import './model-viewer.css';

export function ModelViewer({ viewer, placement }) {
  const root = useRef(null);
  const titleId = useId();
  const hintId = useId();
  useEffect(() => bindModelViewer(root.current), []);

  return <div ref={root} data-model-viewer={viewer.kind} data-placement={placement}>
    <button type="button" className="model-launch" data-model-open aria-haspopup="dialog">
      <span><Maximize2 aria-hidden="true" />Khám phá 3D</span>
    </button>
    <dialog className="model-dialog" aria-labelledby={titleId} aria-describedby={hintId}>
      <header className="model-header">
        <div><h2 id={titleId}>{viewer.title}</h2><p id={hintId}>Mô hình minh họa thiết kế</p></div>
        <form method="dialog"><button type="submit" aria-label="Đóng mô hình" autoFocus><X aria-hidden="true" /></button></form>
      </header>
      <div role="group" aria-label="Góc xem" className="model-views">
        {viewer.views.map((view, index) => <button type="button" key={view.id} data-model-view={view.id} aria-pressed={index === 0}>{view.label}</button>)}
      </div>
      <div className="model-stage">
        <div data-model-canvas tabIndex={0} role="region" aria-label="Mô hình 3D. Dùng phím mũi tên để xoay và phím cộng trừ để zoom." />
        {viewer.views.map(view => <Img key={view.id} image={view.image} alt={view.description} className="model-fallback" data-model-photo={view.id} hidden />)}
        <div className="model-tools" role="group" aria-label="Điều khiển mô hình">
          <button type="button" data-model-zoom="in" aria-label="Phóng to"><Plus aria-hidden="true" /></button>
          <button type="button" data-model-zoom="out" aria-label="Thu nhỏ"><Minus aria-hidden="true" /></button>
          <button type="button" data-model-reset aria-label="Về góc ban đầu"><RotateCcw aria-hidden="true" /></button>
        </div>
      </div>
      <footer className="model-footer">
        <div aria-live="polite">{viewer.views.map((view, index) => <p key={view.id} data-model-caption={view.id} hidden={index !== 0}>{view.description}</p>)}</div>
        <p className="model-help">Kéo để xoay · Cuộn hoặc chụm để zoom</p>
        <p className="model-fallback-help">Đang hiển thị ảnh minh họa.</p>
      </footer>
    </dialog>
  </div>;
}
