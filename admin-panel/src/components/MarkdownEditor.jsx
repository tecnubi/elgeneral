import { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { renderMarkdownWithMedia } from '../lib/markdownRenderer.js';

const MarkdownEditor = forwardRef(function MarkdownEditor(
  { value, onChange, mediaList = [], placeholder = 'Escribe aquí tu contenido en Markdown...' },
  ref
) {
  const [viewMode, setViewMode] = useState('split'); // 'edit' | 'preview' | 'split'
  const textareaRef = useRef(null);

  // Permitir insertar texto externamente en la posición del cursor
  useImperativeHandle(ref, () => ({
    insertTextAtCursor: (textToInsert) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        onChange((prev) => (prev ? `${prev}\n\n${textToInsert}\n\n` : textToInsert));
        return;
      }

      const start = textarea.selectionStart ?? textarea.value.length;
      const end = textarea.selectionEnd ?? textarea.value.length;
      const original = textarea.value;

      const before = original.substring(0, start);
      const after = original.substring(end);

      // Asegurar saltos de línea limpios para marcadores o bloques
      const needsLeadingNewline = before.length > 0 && !before.endsWith('\n\n') ? '\n\n' : '';
      const needsTrailingNewline = after.length > 0 && !after.startsWith('\n\n') ? '\n\n' : '';

      const updated = before + needsLeadingNewline + textToInsert + needsTrailingNewline + after;
      onChange(updated);

      setTimeout(() => {
        textarea.focus();
        const nextPos = start + needsLeadingNewline.length + textToInsert.length;
        textarea.setSelectionRange(nextPos, nextPos);
      }, 50);
    },
    focus: () => {
      textareaRef.current?.focus();
    },
  }));

  // Helper para envolver selección con formato (negrita, cursiva, etc.)
  const applyWrapFormat = (prefix, suffix = prefix, defaultPlaceholder = 'texto') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);

    const replacement = selected.length > 0 ? `${prefix}${selected}${suffix}` : `${prefix}${defaultPlaceholder}${suffix}`;
    const nextVal = text.substring(0, start) + replacement + text.substring(end);
    onChange(nextVal);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 50);
  };

  // Helper para prefijar líneas (H2, H3, listas, citas)
  const applyLinePrefix = (prefix) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const lineEnd = text.indexOf('\n', end);
    const effectiveEnd = lineEnd === -1 ? text.length : lineEnd;

    const selectedLines = text.substring(lineStart, effectiveEnd);
    const prefixed = selectedLines
      .split('\n')
      .map((l) => (l.startsWith(prefix) ? l.substring(prefix.length) : `${prefix}${l}`))
      .join('\n');

    const nextVal = text.substring(0, lineStart) + prefixed + text.substring(effectiveEnd);
    onChange(nextVal);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + prefixed.length);
    }, 50);
  };

  const handleLink = () => {
    const url = window.prompt('Introduce la URL del enlace:', 'https://');
    if (!url) return;
    applyWrapFormat('[', `](${url})`, 'enlace');
  };

  const previewHtml = renderMarkdownWithMedia(value, mediaList);

  return (
    <div className="md-editor-wrapper">
      {/* Barra de herramientas */}
      <div className="md-editor-toolbar">
        <div className="md-editor-toolbar__group">
          <button
            type="button"
            className="md-tool-btn"
            title="Título nivel 2 (##)"
            onClick={() => applyLinePrefix('## ')}
          >
            H2
          </button>
          <button
            type="button"
            className="md-tool-btn"
            title="Título nivel 3 (###)"
            onClick={() => applyLinePrefix('### ')}
          >
            H3
          </button>
          <span className="md-tool-divider" />
          <button
            type="button"
            className="md-tool-btn font-bold"
            title="Negrita (**texto**)"
            onClick={() => applyWrapFormat('**', '**', 'negrita')}
          >
            B
          </button>
          <button
            type="button"
            className="md-tool-btn font-italic"
            title="Cursiva (*texto*)"
            onClick={() => applyWrapFormat('*', '*', 'cursiva')}
          >
            I
          </button>
          <span className="md-tool-divider" />
          <button
            type="button"
            className="md-tool-btn"
            title="Lista con viñetas (- elemento)"
            onClick={() => applyLinePrefix('- ')}
          >
            • Lista
          </button>
          <button
            type="button"
            className="md-tool-btn"
            title="Cita destacada (> cita)"
            onClick={() => applyLinePrefix('> ')}
          >
            ❝ Cita
          </button>
          <button
            type="button"
            className="md-tool-btn"
            title="Enlace web ([texto](url))"
            onClick={handleLink}
          >
            🔗 Enlace
          </button>
          <button
            type="button"
            className="md-tool-btn"
            title="Línea divisoria (---)"
            onClick={() => applyWrapFormat('\n\n---\n\n', '', '')}
          >
            ―
          </button>
        </div>

        {/* Selector de modo de vista */}
        <div className="md-editor-toolbar__modes">
          <button
            type="button"
            className={`md-mode-btn ${viewMode === 'edit' ? 'active' : ''}`}
            onClick={() => setViewMode('edit')}
          >
            ✏️ Solo Editor
          </button>
          <button
            type="button"
            className={`md-mode-btn ${viewMode === 'preview' ? 'active' : ''}`}
            onClick={() => setViewMode('preview')}
          >
            👁️ Solo Vista Previa
          </button>
          <button
            type="button"
            className={`md-mode-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => setViewMode('split')}
          >
            ⚡ Dividido
          </button>
        </div>
      </div>

      {/* Cuerpo del Editor */}
      <div className={`md-editor-container md-editor-container--${viewMode}`}>
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className="md-editor-pane md-editor-pane--textarea">
            <textarea
              ref={textareaRef}
              className="md-editor-textarea"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              rows={14}
            />
          </div>
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="md-editor-pane md-editor-pane--preview">
            <div className="md-preview-header">Vista Previa en Tiempo Real</div>
            <div
              className="md-preview-content art-article-body"
              dangerouslySetInnerHTML={{ __html: previewHtml || '<p class="md-preview-empty">Empieza a escribir o insertar medios para ver la vista previa aquí...</p>' }}
            />
          </div>
        )}
      </div>
    </div>
  );
});

export default MarkdownEditor;
