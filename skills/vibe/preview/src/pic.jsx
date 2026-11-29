// Real pictures. A block item carries `image: "<set>/<name>.webp"` (a file under public/photos/, or an http(s) URL).
// `<Pic>` draws it cover-fitted inside whatever box the caller styles; without `image` it falls back to the tinted tile with the
// emoji, so older data still renders. The exported kit rewrites /photos/ to assets/photos/ and refills `src` from the JSON.
export const photoSrc = image => (/^(https?:|data:|\/)/.test(image) ? image : `/photos/${image.replace(/^photos\//, '')}`);

export const Img = ({ image, alt = '', className = '', ...rest }) => (
  <img className={`pic-img ${className}`} data-photo={image} src={photoSrc(image)} alt={alt} loading="lazy" decoding="async" {...rest} />
);

export const Pic = ({ image, emoji, tone = 'accent', alt = '', className = '', children }) => (
  image
    ? <div className={`pic ${className}`}><Img image={image} alt={alt} />{children}</div>
    : <div data-image={tone} className={`pic pic-fallback ${className}`}>{emoji && <span aria-hidden="true">{emoji}</span>}{children}</div>
);
