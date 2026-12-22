import { Info } from 'lucide-react';
import Dialog from './Dialog';
import { useFlood } from './useFlood';
import AboutPlatform from './AboutPlatform';

export default function PlatformInfo() {
  const { open, show, close, circle } = useFlood();
  return (
    <>
      <button
        className="platform-info-launcher"
        aria-label="Sobre a plataforma VivaPrevenção"
        title="Sobre a plataforma"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <Info size={25} aria-hidden="true" />
      </button>
      {circle}
      {open && (
        <Dialog
          title="Sobre o VivaPrevenção"
          onClose={close}
          wide
          className="platform-info-dialog flood-dialog"
        >
          <AboutPlatform audience="overview" />
          <button className="button primary about-return" onClick={close}>
            Voltar à plataforma
          </button>
        </Dialog>
      )}
    </>
  );
}
