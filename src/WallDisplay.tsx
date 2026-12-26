import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { imageSource, imageSrcSet, photos, type Photo } from './photos'

const wallPhotoIds = [
  'DSC07252', 'DSC01003', 'IMG_3728', 'DSC06159', 'IMG_0004', 'DSC01691',
  'DSC06055', 'DSC05836', 'DSC01739', 'Mirror_Lake', 'IMG_2643', 'DSC05786',
]
const wallPhotos = wallPhotoIds.map(id => {
  const photo = photos.find(candidate => candidate.id === id)
  if (!photo) throw new Error(`Missing Wall Display photo: ${id}`)
  return photo
})

export function WallDisplay() {
  const [selected, setSelected] = useState<Photo | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (selected && dialog && !dialog.open) dialog.showModal()
  }, [selected])

  return (
    <section className="stills-section page-offset" aria-labelledby="wall-display-heading">
      <div className="stories-intro">
        <p className="section-kicker">Print Preview</p>
        <h1 className="section-title" id="wall-display-heading">Wall Display</h1>
        <p>Pick a favorite and see how it looks in a living room as a framed 36 × 24-inch print.</p>
      </div>

      <div className="wall-print-grid">
        {wallPhotos.map(photo => (
          <button
            key={photo.id}
            type="button"
            className="wall-print-card"
            aria-label={`Preview ${photo.title} on a wall`}
            aria-haspopup="dialog"
            onClick={event => {
              openerRef.current = event.currentTarget
              setSelected(photo)
            }}
          >
            <img
              src={imageSource(photo)}
              srcSet={imageSrcSet(photo)}
              sizes="(max-width: 600px) 90vw, (max-width: 860px) 44vw, 30vw"
              width={photo.width}
              height={photo.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span className="still-caption-title">{photo.title}</span>
          </button>
        ))}
      </div>

      <dialog
        className="wall-preview"
        ref={dialogRef}
        aria-labelledby="wall-preview-title"
        aria-describedby="wall-preview-size"
        onClose={() => {
          setSelected(null)
          openerRef.current?.focus({ preventScroll: true })
        }}
      >
        <div className="wall-preview-heading">
          <h2 id="wall-preview-title">{selected?.title}</h2>
          <button
            type="button"
            className="wall-preview-close"
            aria-label="Close wall preview"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {selected && (
          <>
            <div className="wall-scene">
              <div className="wall-print-frame">
                <div className="wall-print-area">
                  <img
                    src={imageSource(selected)}
                    srcSet={imageSrcSet(selected)}
                    sizes="(max-width: 780px) 30vw, 220px"
                    width={selected.width}
                    height={selected.height}
                    alt={selected.alt}
                  />
                </div>
              </div>
            </div>
            <p className="wall-preview-size" id="wall-preview-size">36 × 24 inches · Preview not to scale</p>
          </>
        )}
      </dialog>
    </section>
  )
}
