import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import Avatar from './Avatar';

const SIDE = 320;

/** Crops the picture to a small square in the browser. Nothing is uploaded. */
async function readPhoto(file: File) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, SIDE, SIDE);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    SIDE,
    SIDE,
  );
  image.close();
  return canvas.toDataURL('image/jpeg', 0.86);
}

export default function PhotoField({
  name,
  value,
  onChange,
}: {
  name: string;
  value?: string;
  onChange: (photo?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    try {
      onChange(await readPhoto(file));
      setError(false);
    } catch {
      setError(true);
    }
  };
  return (
    <div className="photo-field">
      <Avatar name={name} photo={value} className="photo-preview" />
      <div>
        <div className="photo-actions">
          <button type="button" className="button secondary" onClick={() => input.current?.click()}>
            <Camera size={18} /> {value ? 'Trocar foto' : 'Escolher foto'}
          </button>
          {value && (
            <button type="button" className="text-button" onClick={() => onChange(undefined)}>
              <Trash2 size={16} /> Remover foto
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          aria-label="Escolher foto do perfil"
          onChange={(event) => {
            void pick(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        {error && (
          <p className="welcome-error" role="alert">
            Não conseguimos abrir esse arquivo. Escolha uma foto em JPG ou PNG.
          </p>
        )}
      </div>
    </div>
  );
}
