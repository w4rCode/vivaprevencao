import { useEffect, useState } from 'react';
import { Accessibility, Minus, Plus } from 'lucide-react';
import Dialog from './Dialog';
import { useFlood } from './useFlood';
import '../styles/reading.css';

const sizes = [100, 115, 130, 150];
export default function ReadingControls() {
  const { open, show, close, circle } = useFlood();
  const [size, setSize] = useState(0);
  const [contrast, setContrast] = useState(false);
  const [simple, setSimple] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${(16 * sizes[size]) / 100}px`;
    root.dataset.readingContrast = String(contrast);
    root.dataset.readingSimple = String(simple);
    return () => {
      root.style.removeProperty('font-size');
      delete root.dataset.readingContrast;
      delete root.dataset.readingSimple;
    };
  }, [size, contrast, simple]);
  return (
    <>
      <button
        className="reading-launcher"
        onClick={show}
        aria-label="Abrir controles de leitura facilitada"
      >
        <Accessibility size={22} />
        <span>Leitura</span>
      </button>
      {circle}
      {open && (
        <Dialog title="Leitura facilitada" onClose={close} className="flood-dialog">
          <div className="reading-controls">
            <p>Ajuste a leitura sem perder as informações ou sair da página.</p>
            <fieldset>
              <legend>Tamanho do texto</legend>
              <div className="reading-size">
                <button
                  className="button secondary"
                  disabled={size === 0}
                  onClick={() => setSize(size - 1)}
                  aria-label="Diminuir tamanho do texto"
                >
                  <Minus size={20} />
                </button>
                <output aria-live="polite">{sizes[size]}%</output>
                <button
                  className="button secondary"
                  disabled={size === sizes.length - 1}
                  onClick={() => setSize(size + 1)}
                  aria-label="Aumentar tamanho do texto"
                >
                  <Plus size={20} />
                </button>
              </div>
            </fieldset>
            <label className="reading-choice">
              <input
                type="checkbox"
                checked={contrast}
                onChange={(event) => setContrast(event.target.checked)}
              />
              <span>
                <strong>Mais contraste</strong>
                <small>Texto escuro e fundos claros, com contornos mais visíveis.</small>
              </span>
            </label>
            <label className="reading-choice">
              <input
                type="checkbox"
                checked={simple}
                onChange={(event) => setSimple(event.target.checked)}
              />
              <span>
                <strong>Visualização simplificada</strong>
                <small>Retira efeitos decorativos e movimentos e amplia o espaço de leitura.</small>
              </span>
            </label>
            <button
              className="text-button"
              onClick={() => {
                setSize(0);
                setContrast(false);
                setSimple(false);
              }}
            >
              Restaurar aparência padrão
            </button>
            <button className="button primary" onClick={close}>
              Continuar leitura
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
