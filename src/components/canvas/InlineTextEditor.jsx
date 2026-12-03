import { useRef, useEffect, useState } from 'react';
import { useCanvasStore } from '../../store/useCanvasStore';
import { Check, X } from 'lucide-react';

function InlineTextEditorInner({ editingText }) {
  const finishEditingText = useCanvasStore((state) => state.finishEditingText);
  const cancelEditingText = useCanvasStore((state) => state.cancelEditingText);
  const isDarkMode = useCanvasStore((state) => state.isDarkMode);
  const zoom = useCanvasStore((state) => state.zoom);
  const pan = useCanvasStore((state) => state.pan);
  const currentStyle = useCanvasStore((state) => state.currentStyle);

  const [text, setText] = useState(editingText.text || '');
  const textAreaRef = useRef(null);

  // Focus and select once on mount (only for this text editing session)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (textAreaRef.current) {
        textAreaRef.current.focus();
        if (editingText.text) {
          textAreaRef.current.select();
        }
      }
    }, 40);
    return () => clearTimeout(timer);
  }, [editingText.text]);

  const screenX = editingText.x * zoom + pan.x;
  const screenY = editingText.y * zoom + pan.y;

  const handleKeyDown = (e) => {
    // Stop propagation so global canvas hotkeys don't intercept editor keys
    e.stopPropagation();

    if (e.key === 'Enter') {
      if (editingText.type === 'sticky') {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          finishEditingText(text);
        }
      } else {
        if (!e.shiftKey) {
          e.preventDefault();
          finishEditingText(text);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditingText();
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${screenX}px`,
        top: `${screenY}px`,
        transform: `scale(${zoom})`,
        transformOrigin: 'top left',
        zIndex: 60,
      }}
      className="flex flex-col gap-1.5 select-auto"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <textarea
        ref={textAreaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={editingText.type === 'sticky' ? 'Write note here...' : 'Type text here...'}
        style={{
          fontSize: `${editingText.fontSize || currentStyle.fontSize || 24}px`,
          fontFamily: editingText.fontFamily || currentStyle.fontFamily,
          color: editingText.type === 'sticky' ? '#212529' : (isDarkMode ? '#ffffff' : '#1e1e1e'),
          backgroundColor:
            editingText.type === 'sticky'
              ? '#fff3bf'
              : isDarkMode
                ? '#1e1e24'
                : '#ffffff',
          minWidth: editingText.type === 'sticky' ? '180px' : '160px',
          minHeight: editingText.type === 'sticky' ? '140px' : '48px',
        }}
        className="p-2.5 border-2 border-accent rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 resize-both shadow-sm backdrop-blur-md leading-relaxed"
      />

      {/* Quick Action buttons below text input */}
      <div className={`flex items-center justify-between gap-3 px-2.5 py-1 rounded-lg border shadow-sm text-[11px] ${
        isDarkMode
          ? 'bg-surface-dark/95 border-white/10 text-neutral-300'
          : 'bg-white/95 border-neutral-200 text-neutral-700'
      }`}>
        <span className={isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}>
          {editingText.type === 'sticky'
            ? 'Ctrl+Enter to save • Esc to cancel'
            : 'Enter to save • Shift+Enter for newline • Esc to cancel'}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => cancelEditingText()}
            title="Cancel (Esc)"
            className={`p-1 rounded transition-colors ${
              isDarkMode
                ? 'hover:bg-white/10 text-neutral-400 hover:text-white'
                : 'hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <X size={13} />
          </button>
          <button
            onClick={() => finishEditingText(text)}
            title="Done (Enter)"
            className="p-1 bg-accent text-white rounded hover:bg-accent/90 flex items-center gap-1 font-semibold px-2"
          >
            <Check size={13} /> Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InlineTextEditor() {
  const editingText = useCanvasStore((state) => state.editingText);
  if (!editingText) return null;
  return <InlineTextEditorInner key={editingText.id} editingText={editingText} />;
}
